import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Reservation } from './entities/reservation.entity.js';
import { ReservedSeat } from './entities/reserved-seat.entity.js';
import { ReservationsService } from './reservations.service.js';
import { ReservationsController } from './reservations.controller.js';
import { DiscountCalculator } from './strategies/discountcalculator.js';

@Module({
  imports: [TypeOrmModule.forFeature([Reservation, ReservedSeat])],
  exports: [ReservationsService, TypeOrmModule],
  providers: [ReservationsService, DiscountCalculator],
  controllers: [ReservationsController],
})
export class ReservationsModule {}
