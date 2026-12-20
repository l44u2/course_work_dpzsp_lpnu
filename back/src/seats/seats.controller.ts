import { Controller, Param, ParseIntPipe, Patch } from '@nestjs/common';
import { Post, Get, Delete,  Body, Req, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { SeatsService } from './seats.service.js';
import { CreateSeatDto } from './dto/createseat.dto.js';
import { UpdateSeatDto } from './dto/updateseat.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { AdminGuard } from '../auth/guards/admin.guard.js';
import { UpdateSeatCategoryDto } from './dto/updateseatcategory.dto.js';

@Controller('seats')
export class SeatsController {
    constructor(private readonly seatsService: SeatsService) {}

    @Get()
    FindAllSeats() {
        return this.seatsService.FindAllSeats();
    }

    @Get('categories')
    FindCategories() {
        return this.seatsService.FindCategories();
    }

    @Patch('categories/:id')
    @UseGuards(JwtAuthGuard, AdminGuard)
    updateCategory(@Param('id', ParseIntPipe) id: number, @Body() updateSeatCategoryDto: UpdateSeatCategoryDto) {
        return this.seatsService.updateCategory(id, updateSeatCategoryDto);
    }

    @Get('hall/:hallId')
    FindSeatsByHall(@Param('hallId', ParseIntPipe) hallId: number) {
        return this.seatsService.FindSeatsByHall(hallId);
    }

    @Get(':id')
    FindSeat(@Param('id', ParseIntPipe) id: number) {
        return this.seatsService.FindSeat(id);
    }

    @Post()
    @UseGuards(JwtAuthGuard, AdminGuard)
    createSeat(@Body() createSeatDto: CreateSeatDto) {
        return this.seatsService.createSeat(createSeatDto);
    }

    @Patch(':id')
    @UseGuards(JwtAuthGuard, AdminGuard)
    updateSeat(@Param('id', ParseIntPipe) id: number, @Body() updateSeatDto: UpdateSeatDto) {
        return this.seatsService.updateSeat(id, updateSeatDto);
    }

    @Delete(':id')
    @UseGuards(JwtAuthGuard, AdminGuard)
    @HttpCode(HttpStatus.NO_CONTENT)
    deleteSeat(@Param('id', ParseIntPipe) id: number) {
      return this.seatsService.deleteSeat(id);
    }
}
