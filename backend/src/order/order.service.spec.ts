import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { FilmsRepository } from '../repository/films.repository';
import { TicketDto } from './dto/order.dto';
import { OrderService } from './order.service';

describe('OrderService', () => {
  let service: OrderService;
  const repository = {
    findSchedule: jest.fn(),
    takeSeats: jest.fn(),
    releaseSeats: jest.fn(),
  };

  const session = {
    id: 'session-1',
    daytime: '2024-06-28T10:00:53+03:00',
    hall: '0',
    rows: 5,
    seats: 10,
    price: 350,
    taken: ['1:1'],
  };
  const ticket: TicketDto = {
    film: 'film-1',
    session: 'session-1',
    daytime: session.daytime,
    row: 2,
    seat: 3,
    price: 350,
  };
  const createOrder = (...tickets: TicketDto[]) =>
    service.createOrder({
      email: 'test@test.ru',
      phone: '+70000000000',
      tickets,
    });

  beforeEach(async () => {
    jest.resetAllMocks();
    repository.findSchedule.mockResolvedValue([
      session,
      { ...session, id: 'session-2' },
    ]);
    repository.takeSeats.mockResolvedValue(true);
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrderService,
        { provide: FilmsRepository, useValue: repository },
      ],
    }).compile();

    service = module.get<OrderService>(OrderService);
  });

  it('бронирует места одного сеанса одним запросом', async () => {
    const result = await createOrder(ticket, { ...ticket, seat: 4 });

    expect(result.total).toBe(2);
    expect(result.items[0]).toEqual({ ...ticket, id: expect.any(String) });
    expect(repository.takeSeats).toHaveBeenCalledTimes(1);
    expect(repository.takeSeats).toHaveBeenCalledWith('film-1', 'session-1', [
      '2:3',
      '2:4',
    ]);
  });

  it('берёт цену из базы, а не из запроса', async () => {
    const result = await createOrder({ ...ticket, price: 1 });

    expect(result.items[0].price).toBe(350);
  });

  it.each([
    ['место занято', [{ ...ticket, row: 1, seat: 1 }]],
    ['место указано дважды', [ticket, ticket]],
    ['ряда нет в зале', [{ ...ticket, row: 6 }]],
    ['кресла нет в зале', [{ ...ticket, seat: 11 }]],
    ['сеанс не найден', [{ ...ticket, session: 'unknown' }]],
  ])('отклоняет заказ, если %s', async (_, tickets) => {
    await expect(createOrder(...tickets)).rejects.toThrow(BadRequestException);
    expect(repository.takeSeats).not.toHaveBeenCalled();
  });

  it('отклоняет заказ, если фильм не найден', async () => {
    repository.findSchedule.mockResolvedValue(null);

    await expect(createOrder(ticket)).rejects.toThrow(BadRequestException);
  });

  it('освобождает места, если часть заказа не удалось сохранить', async () => {
    repository.takeSeats.mockResolvedValueOnce(true).mockResolvedValue(false);

    await expect(
      createOrder(ticket, { ...ticket, session: 'session-2' }),
    ).rejects.toThrow(BadRequestException);
    expect(repository.releaseSeats).toHaveBeenCalledTimes(1);
    expect(repository.releaseSeats).toHaveBeenCalledWith(
      'film-1',
      'session-1',
      ['2:3'],
    );
  });
});
