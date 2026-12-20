import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { ScreeningsService } from './screenings.service.js';
import { CreateScreeningDto } from './dto/createscreening.dto.js';
import { UpdateScreeningDto } from './dto/updatescreening.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { AdminGuard } from '../auth/guards/admin.guard.js';

@Controller('screenings')
export class ScreeningsController {
    constructor(private readonly screeningsService: ScreeningsService) {}

    @Get()
    findAllScreenings() {
        return this.screeningsService.FindAllScreenings();
    }

    @Get(':id')
    findScreening(@Param('id', ParseIntPipe) id: number) {
        return this.screeningsService.findScreening(id);
    }

    @Get(':id/seats')
    getAvailableSeats(@Param('id', ParseIntPipe) id: number) {
        return this.screeningsService.getAvailableSeats(id);
    }

    @Post()
    @UseGuards(JwtAuthGuard, AdminGuard)
    createScreening(@Body() createScreeningDto: CreateScreeningDto) {
        return this.screeningsService.createScreening(createScreeningDto);
    }

    @Patch(':id')
    @UseGuards(JwtAuthGuard, AdminGuard)
    updateScreening(@Param('id', ParseIntPipe) id: number, @Body() updateScreeningDto: UpdateScreeningDto) {
        return this.screeningsService.updateScreening(id, updateScreeningDto);
    }

    @Delete(':id')
    @UseGuards(JwtAuthGuard, AdminGuard)
    @HttpCode(HttpStatus.NO_CONTENT)
    deleteScreening(@Param('id', ParseIntPipe) id: number) {
        return this.screeningsService.deleteScreening(id);
    }
}
