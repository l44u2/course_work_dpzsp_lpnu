import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Hall } from './entities/hall.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([Hall])],
  exports: [TypeOrmModule],
})
export class HallsModule {}
