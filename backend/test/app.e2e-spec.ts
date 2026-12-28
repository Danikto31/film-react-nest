import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import * as request from 'supertest';
import { CONFIG } from './../src/app.config.provider';
import { AppModule } from './../src/app.module';
import {
  DATABASE_CONNECTION,
  FILM_MODEL,
} from './../src/repository/database.providers';
import { FilmsRepository } from './../src/repository/films.repository';

// База подменена заглушкой, чтобы тесты не меняли реальные данные
describe('Film API (e2e)', () => {
  let app: INestApplication;
  const repository = {
    findAll: jest.fn(),
    findSchedule: jest.fn(),
    takeSeats: jest.fn(),
  };
  const session = {
    id: 'f2e429b0-685d-41f8-a8cd-1d8cb63b99ce',
    daytime: '2024-06-28T10:00:53+03:00',
    hall: '0',
    rows: 5,
    seats: 10,
    price: 350,
    taken: [],
  };
  const ticket = {
    film: '0e33c7f6-27a7-4aa0-8e61-65d7e5effecf',
    session: session.id,
    daytime: session.daytime,
    row: 1,
    seat: 2,
    price: 350,
  };
  const contacts = { email: 'test@test.ru', phone: '+7 (000) 000-00-00' };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(CONFIG)
      .useValue({})
      .overrideProvider(DATABASE_CONNECTION)
      .useValue({})
      .overrideProvider(FILM_MODEL)
      .useValue({})
      .overrideProvider(FilmsRepository)
      .useValue(repository)
      .compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api/afisha');
    await app.init();
  });

  beforeEach(() => {
    jest.resetAllMocks();
    repository.findAll.mockResolvedValue([{ id: 'film-1' }]);
    repository.findSchedule.mockResolvedValue([session]);
    repository.takeSeats.mockResolvedValue(true);
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /films', () =>
    request(app.getHttpServer())
      .get('/api/afisha/films/')
      .expect(200, { total: 1, items: [{ id: 'film-1' }] }));

  it('GET /films/:id/schedule', () =>
    request(app.getHttpServer())
      .get('/api/afisha/films/film-1/schedule')
      .expect(200, { total: 1, items: [session] }));

  it('GET /films/:id/schedule для неизвестного фильма', () => {
    repository.findSchedule.mockResolvedValue(null);
    return request(app.getHttpServer())
      .get('/api/afisha/films/unknown/schedule')
      .expect(404);
  });

  it('POST /order', async () => {
    const { body } = await request(app.getHttpServer())
      .post('/api/afisha/order')
      .send({ ...contacts, tickets: [ticket] })
      .expect(200);

    expect(body).toEqual({
      total: 1,
      items: [{ ...ticket, id: expect.any(String) }],
    });
  });

  it('POST /order без daytime и price', async () => {
    const { film, session: sessionId, row, seat } = ticket;
    const { body } = await request(app.getHttpServer())
      .post('/api/afisha/order')
      .send({ ...contacts, tickets: [{ film, session: sessionId, row, seat }] })
      .expect(200);

    expect(body.items).toEqual([{ ...ticket, id: expect.any(String) }]);
  });

  it.each([
    ['без билетов', contacts],
    ['с пустым списком билетов', { ...contacts, tickets: [] }],
    ['с билетом null', { ...contacts, tickets: [null] }],
    ['с нулевым рядом', { ...contacts, tickets: [{ ...ticket, row: 0 }] }],
    [
      'с film не UUID',
      { ...contacts, tickets: [{ ...ticket, film: 'film-1' }] },
    ],
    [
      'с session не UUID',
      { ...contacts, tickets: [{ ...ticket, session: 'session-1' }] },
    ],
    ['с неверным email', { ...contacts, email: 'test', tickets: [ticket] }],
  ])('POST /order %s отклоняется', async (_, order) => {
    await request(app.getHttpServer())
      .post('/api/afisha/order')
      .send(order)
      .expect(400);
    expect(repository.takeSeats).not.toHaveBeenCalled();
  });
});
