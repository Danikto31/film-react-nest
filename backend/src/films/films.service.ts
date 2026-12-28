import { Injectable, NotFoundException } from '@nestjs/common';
import { ListDto } from '../common/dto/list.dto';
import { FilmsRepository } from '../repository/films.repository';
import { FilmDto, SessionDto } from './dto/films.dto';

@Injectable()
export class FilmsService {
  constructor(private readonly filmsRepository: FilmsRepository) {}

  async getFilms(): Promise<ListDto<FilmDto>> {
    return new ListDto(await this.filmsRepository.findAll());
  }

  async getSchedule(filmId: string): Promise<ListDto<SessionDto>> {
    const schedule = await this.filmsRepository.findSchedule(filmId);
    if (!schedule) {
      throw new NotFoundException(`Фильм ${filmId} не найден`);
    }
    return new ListDto(schedule);
  }
}
