import { Inject, Injectable, OnApplicationShutdown } from '@nestjs/common';
import { Model } from 'mongoose';
import { FilmDto, SessionDto } from '../films/dto/films.dto';
import { FILM_MODEL } from './database.providers';
import { toFilmDto, toSessionDto } from './film.mapper';
import { Film } from './film.schema';

@Injectable()
export class FilmsRepository implements OnApplicationShutdown {
  constructor(@Inject(FILM_MODEL) private readonly filmModel: Model<Film>) {}

  async onApplicationShutdown(): Promise<void> {
    await this.filmModel.db.close();
  }

  async findAll(): Promise<FilmDto[]> {
    const films = await this.filmModel.find({}, { schedule: 0 });
    return films.map(toFilmDto);
  }

  async findSchedule(filmId: string): Promise<SessionDto[] | null> {
    const film = await this.filmModel.findOne({ id: filmId }, { schedule: 1 });
    return film ? film.schedule.map(toSessionDto) : null;
  }

  /**
   * Занимает места, только если все они свободны. Проверка и запись идут одним
   * запросом, поэтому параллельные заказы не займут одно и то же место.
   */
  async takeSeats(
    filmId: string,
    sessionId: string,
    seats: string[],
  ): Promise<boolean> {
    const { modifiedCount } = await this.filmModel.updateOne(
      {
        id: filmId,
        schedule: { $elemMatch: { id: sessionId, taken: { $nin: seats } } },
      },
      { $push: { 'schedule.$.taken': { $each: seats } } },
    );
    return modifiedCount === 1;
  }

  async releaseSeats(
    filmId: string,
    sessionId: string,
    seats: string[],
  ): Promise<void> {
    await this.filmModel.updateOne(
      { id: filmId, 'schedule.id': sessionId },
      { $pull: { 'schedule.$.taken': { $in: seats } } },
    );
  }
}
