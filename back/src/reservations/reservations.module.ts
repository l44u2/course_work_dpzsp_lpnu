import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Reservation } from './entities/reservation.entity.js';
import { ReservedSeat } from './entities/reserved-seat.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([Reservation, ReservedSeat])],
  exports: [TypeOrmModule],
})
export class ReservationsModule {}
