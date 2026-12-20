import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Hall } from './entities/hall.entity.js';
import { HallsService } from './halls.service.js';
import { HallsController } from './halls.controller.js';
import { Seat } from '../seats/entities/seat.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([Hall, Seat])],
  exports: [TypeOrmModule],
  providers: [HallsService],
  controllers: [HallsController],
})
export class HallsModule {}
