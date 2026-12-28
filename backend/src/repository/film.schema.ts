import { Schema } from 'mongoose';
import { FilmDto, SessionDto } from '../films/dto/films.dto';

// В базе номер зала хранится числом, а в API отдаётся строкой
export type Session = Omit<SessionDto, 'hall'> & { hall: number };

export type Film = FilmDto & { schedule: Session[] };

const sessionSchema = new Schema<Session>(
  {
    id: { type: String, required: true },
    daytime: { type: String, required: true },
    hall: { type: Number, required: true },
    rows: { type: Number, required: true },
    seats: { type: Number, required: true },
    price: { type: Number, required: true },
    taken: { type: [String], default: [] },
  },
  { _id: false },
);

export const filmSchema = new Schema<Film>({
  id: { type: String, required: true, unique: true },
  rating: { type: Number, required: true },
  director: { type: String, required: true },
  tags: { type: [String], default: [] },
  title: { type: String, required: true },
  about: { type: String, required: true },
  description: { type: String, required: true },
  image: { type: String, required: true },
  cover: { type: String, required: true },
  schedule: { type: [sessionSchema], default: [] },
});
