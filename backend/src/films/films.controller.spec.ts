import { Test, TestingModule } from '@nestjs/testing';
import { FilmsController } from './films.controller';
import { FilmsService } from './films.service';

describe('FilmsController', () => {
  let controller: FilmsController;
  const service = { getFilms: jest.fn(), getSchedule: jest.fn() };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [FilmsController],
      providers: [{ provide: FilmsService, useValue: service }],
    }).compile();

    controller = module.get<FilmsController>(FilmsController);
  });

  it('передаёт запрос списка фильмов в сервис', async () => {
    const list = { total: 0, items: [] };
    service.getFilms.mockResolvedValue(list);

    await expect(controller.getFilms()).resolves.toBe(list);
  });

  it('передаёт идентификатор фильма в сервис', async () => {
    const list = { total: 0, items: [] };
    service.getSchedule.mockResolvedValue(list);

    await expect(controller.getSchedule('film-1')).resolves.toBe(list);
    expect(service.getSchedule).toHaveBeenCalledWith('film-1');
  });
});
