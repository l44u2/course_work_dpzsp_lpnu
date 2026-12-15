import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SeatCategory } from './entities/seat-category.entity.js';
import { Seat } from './entities/seat.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([SeatCategory, Seat])],
  exports: [TypeOrmModule],
})
export class SeatsModule {}
