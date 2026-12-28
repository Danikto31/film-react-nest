import { Connection, createConnection } from 'mongoose';
import { AppConfig, CONFIG } from '../app.config.provider';
import { Film, filmSchema } from './film.schema';

export const DATABASE_CONNECTION = 'DATABASE_CONNECTION';
export const FILM_MODEL = 'FILM_MODEL';

export const databaseProviders = [
  {
    provide: DATABASE_CONNECTION,
    inject: [CONFIG],
    useFactory: ({ database }: AppConfig): Promise<Connection> => {
      if (database.driver !== 'mongodb') {
        throw new Error(`Неизвестный драйвер СУБД: ${database.driver}`);
      }
      return createConnection(database.url).asPromise();
    },
  },
  {
    provide: FILM_MODEL,
    inject: [DATABASE_CONNECTION],
    // Модели Film соответствует коллекция films
    useFactory: (connection: Connection) =>
      connection.model<Film>('Film', filmSchema),
  },
];
