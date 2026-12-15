import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Screening } from './entities/screening.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([Screening])],
  exports: [TypeOrmModule],
})
export class ScreeningsModule {}
