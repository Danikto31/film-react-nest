import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { FilmsRepository } from '../repository/films.repository';
import { FilmsService } from './films.service';

describe('FilmsService', () => {
  let service: FilmsService;
  const repository = { findAll: jest.fn(), findSchedule: jest.fn() };

  beforeEach(async () => {
    jest.resetAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FilmsService,
        { provide: FilmsRepository, useValue: repository },
      ],
    }).compile();

    service = module.get<FilmsService>(FilmsService);
  });

  it('возвращает фильмы вместе с их количеством', async () => {
    const films = [{ id: 'film-1' }, { id: 'film-2' }];
    repository.findAll.mockResolvedValue(films);

    await expect(service.getFilms()).resolves.toEqual({
      total: 2,
      items: films,
    });
  });

  it('возвращает расписание фильма', async () => {
    const schedule = [{ id: 'session-1' }];
    repository.findSchedule.mockResolvedValue(schedule);

    await expect(service.getSchedule('film-1')).resolves.toEqual({
      total: 1,
      items: schedule,
    });
    expect(repository.findSchedule).toHaveBeenCalledWith('film-1');
  });

  it('сообщает, что фильм не найден', async () => {
    repository.findSchedule.mockResolvedValue(null);

    await expect(service.getSchedule('unknown')).rejects.toThrow(
      NotFoundException,
    );
  });
});
