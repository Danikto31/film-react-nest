import { FilmDto, SessionDto } from '../films/dto/films.dto';
import { Film, Session } from './film.schema';

export const toFilmDto = (film: Film): FilmDto => ({
  id: film.id,
  rating: film.rating,
  director: film.director,
  tags: film.tags,
  title: film.title,
  about: film.about,
  description: film.description,
  image: film.image,
  cover: film.cover,
});

export const toSessionDto = (session: Session): SessionDto => ({
  id: session.id,
  daytime: session.daytime,
  hall: String(session.hall),
  rows: session.rows,
  seats: session.seats,
  price: session.price,
  taken: session.taken,
});
