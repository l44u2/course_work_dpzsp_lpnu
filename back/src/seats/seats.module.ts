import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SeatCategory } from './entities/seat-category.entity.js';
import { Seat } from './entities/seat.entity.js';
import { SeatsService } from './seats.service.js';
import { SeatsController } from './seats.controller.js';
import { Hall } from '../halls/entities/hall.entity.js';

@Module({
    imports: [TypeOrmModule.forFeature([SeatCategory, Seat, Hall])],
  exports: [TypeOrmModule],
  providers: [SeatsService],
  controllers: [SeatsController],
})
export class SeatsModule {}
