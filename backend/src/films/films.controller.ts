import { Controller, Get, Param } from '@nestjs/common';
import { ListDto } from '../common/dto/list.dto';
import { FilmDto, SessionDto } from './dto/films.dto';
import { FilmsService } from './films.service';

@Controller('films')
export class FilmsController {
  constructor(private readonly filmsService: FilmsService) {}

  @Get()
  getFilms(): Promise<ListDto<FilmDto>> {
    return this.filmsService.getFilms();
  }

  @Get(':id/schedule')
  getSchedule(@Param('id') id: string): Promise<ListDto<SessionDto>> {
    return this.filmsService.getSchedule(id);
  }
}
