import { Controller, Post, Get, Body, Param, ParseIntPipe, Patch, UseGuards, Req } from '@nestjs/common';
import { ReservationsService } from './reservations.service.js';
import { CreateReservationDto } from './dto/createreservation.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import type { User } from '../users/entities/user.entity.js';

@Controller('reservations')
@UseGuards(JwtAuthGuard)
export class ReservationsController {
    constructor(private readonly reservationsService: ReservationsService) {}

    @Post()
    createReservation(@Body() dto: CreateReservationDto, @Req() req: { user: User }) {
        return this.reservationsService.createReservation(req.user, dto);
    }

    @Get('me')
    FindUserReservations(@Req() req: { user: User }) {
        return this.reservationsService.FindUserReservations(req.user.id);
    }

    @Get(':id')
    FindReservation(@Param('id', ParseIntPipe) id: number, @Req() req: { user: User }) {
        return this.reservationsService.FindReservation(id, req.user);
    }

    @Patch(':id/cancel')
    cancelReservation(@Param('id', ParseIntPipe) id: number, @Req() req: { user: User }) {
        return this.reservationsService.cancelReservation(id, req.user);
    }
}
