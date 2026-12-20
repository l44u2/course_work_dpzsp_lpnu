import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Screening } from './entities/screening.entity.js';
import { Movie } from '../movies/entities/movie.entity.js';
import { Hall } from '../halls/entities/hall.entity.js';
import { Seat } from '../seats/entities/seat.entity.js';
import { ReservedSeat } from '../reservations/entities/reserved-seat.entity.js';
import { ScreeningsService } from './screenings.service.js';
import { ScreeningsController } from './screenings.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([Screening, Movie, Hall, Seat, ReservedSeat])],
  exports: [TypeOrmModule],
  providers: [ScreeningsService],
  controllers: [ScreeningsController],
})
export class ScreeningsModule {}
