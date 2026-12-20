import { Body, Controller, Get, Param, ParseIntPipe, Post, Req, UseGuards } from '@nestjs/common';
import { PaymentsService } from './payments.service.js';
import { SimulatePaymentDto } from './dto/simulatepayment.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import type { User } from '../users/entities/user.entity.js';

@Controller('payments')
@UseGuards(JwtAuthGuard)
export class PaymentsController {
    constructor(private readonly paymentsService: PaymentsService) {}

    @Post(':reservationId')
    payReservation(@Param('reservationId', ParseIntPipe) reservationId: number, @Req() req: { user: User }, @Body() dto: SimulatePaymentDto) {
        return this.paymentsService.payReservation(reservationId, req.user, dto.simulateFailure);
    }

    @Get('me')
    FindUserPayments(@Req() req: { user: User }) {
        return this.paymentsService.findUserPayments(req.user.id);
    }
}
