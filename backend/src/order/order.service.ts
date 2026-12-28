import { BadRequestException, Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { ListDto } from '../common/dto/list.dto';
import { SessionDto } from '../films/dto/films.dto';
import { FilmsRepository } from '../repository/films.repository';
import { CreateOrderDto, OrderedTicketDto, TicketDto } from './dto/order.dto';

interface Booking {
  film: string;
  session: SessionDto;
  seats: string[];
}

@Injectable()
export class OrderService {
  constructor(private readonly filmsRepository: FilmsRepository) {}

  async createOrder({
    tickets,
  }: CreateOrderDto): Promise<ListDto<OrderedTicketDto>> {
    const bookings = new Map<string, Booking>();
    const items: OrderedTicketDto[] = [];

    for (const ticket of tickets) {
      const booking = await this.getBooking(bookings, ticket);
      this.addSeat(booking, ticket);
      items.push({
        id: randomUUID(),
        film: ticket.film,
        session: ticket.session,
        // Время и цену берём из базы, а не из запроса клиента
        daytime: booking.session.daytime,
        row: ticket.row,
        seat: ticket.seat,
        price: booking.session.price,
      });
    }

    await this.saveBookings([...bookings.values()]);
    return new ListDto(items);
  }

  private async getBooking(
    bookings: Map<string, Booking>,
    { film, session: sessionId }: TicketDto,
  ): Promise<Booking> {
    const key = JSON.stringify([film, sessionId]);
    const existing = bookings.get(key);
    if (existing) {
      return existing;
    }

    const schedule = await this.filmsRepository.findSchedule(film);
    if (!schedule) {
      throw new BadRequestException(`Фильм ${film} не найден`);
    }
    const session = schedule.find(({ id }) => id === sessionId);
    if (!session) {
      throw new BadRequestException(`Сеанс ${sessionId} не найден`);
    }

    const booking: Booking = { film, session, seats: [] };
    bookings.set(key, booking);
    return booking;
  }

  private addSeat({ session, seats }: Booking, { row, seat }: TicketDto): void {
    const place = `${row}:${seat}`;
    if (row > session.rows || seat > session.seats) {
      throw new BadRequestException(`Места ${place} нет в зале`);
    }
    if (session.taken.includes(place)) {
      throw new BadRequestException(`Место ${place} уже занято`);
    }
    if (seats.includes(place)) {
      throw new BadRequestException(`Место ${place} указано в заказе дважды`);
    }
    seats.push(place);
  }

  /** Сохраняет заказ целиком: при неудаче освобождает уже занятые места */
  private async saveBookings(bookings: Booking[]): Promise<void> {
    const saved: Booking[] = [];
    try {
      for (const booking of bookings) {
        const { film, session, seats } = booking;
        if (!(await this.filmsRepository.takeSeats(film, session.id, seats))) {
          throw new BadRequestException(
            `Места ${seats.join(', ')} уже заняты другим заказом`,
          );
        }
        saved.push(booking);
      }
    } catch (error) {
      for (const { film, session, seats } of saved) {
        await this.filmsRepository.releaseSeats(film, session.id, seats);
      }
      throw error;
    }
  }
}
