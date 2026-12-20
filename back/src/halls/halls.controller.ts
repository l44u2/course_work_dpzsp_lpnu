import { Controller, Param, ParseIntPipe, Patch } from '@nestjs/common';
import { Post, Get, Delete,  Body, Req, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { HallsService } from './halls.service.js';
import { CreateHallDto } from './dto/createhall.dto.js';
import { UpdateHallDto } from './dto/updatehall.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { AdminGuard } from '../auth/guards/admin.guard.js';

@Controller('halls')
export class HallsController {
    constructor(private readonly hallsService: HallsService) {}

    @Get()
    FindAllHalls() {
        return this.hallsService.FindAllHalls();
    }

    @Get(':id')
    FindHall(@Param('id', ParseIntPipe) id: number) {
        return this.hallsService.FindHall(id);
    }

    @Post()
    @UseGuards(JwtAuthGuard, AdminGuard)
    createHall(@Body() createHallDto: CreateHallDto) {
        return this.hallsService.createHall(createHallDto);
    }

    @Get(':id/seats')
    FindHallSeats(@Param('id', ParseIntPipe) id: number) {
        return this.hallsService.FindHallSeats(id);
    }

    @Patch(':id')
    @UseGuards(JwtAuthGuard, AdminGuard)
    updateHall(@Param('id', ParseIntPipe) id: number, @Body() updateHallDto: UpdateHallDto) {
        return this.hallsService.updateHall(id, updateHallDto);
    }

    @Delete(':id')
    @UseGuards(JwtAuthGuard, AdminGuard)
    @HttpCode(HttpStatus.NO_CONTENT)
    deleteHall(@Param('id', ParseIntPipe) id: number) {
      return this.hallsService.deleteHall(id);
    }
}
