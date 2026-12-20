import { ConflictException, Injectable } from '@nestjs/common';
import { EntityManager } from 'typeorm';
import { Payment, PaymentStatus } from './entities/payment.entity.js';
import { Reservation } from '../reservations/entities/reservation.entity.js';
import { ReservedSeat } from '../reservations/entities/reserved-seat.entity.js';
import { ReservationLifecycle } from '../reservations/states/reservation-lifecycle.js';
import { TicketsService } from '../tickets/tickets.service.js';

@Injectable()
export class CheckoutFacade {
    constructor(private readonly ticketsService: TicketsService) {}

    async checkout(manager: EntityManager, reservation: Reservation, reservedSeats: ReservedSeat[], simulateFailure: boolean): Promise<Payment> {
        const amount = reservedSeats.reduce((total, seat) => total + seat.finalPrice, 0);
        if (amount > 2147483647)
            throw new ConflictException('Payment amount exceeds the supported limit');

        const status = simulateFailure ? PaymentStatus.FAILED : PaymentStatus.SUCCESS;
        const payment = await manager.save(manager.create(Payment, {reservationId: reservation.id, amount, status}));
        if (status === PaymentStatus.FAILED)
            return payment;

        new ReservationLifecycle(reservation).transition('pay', new Date());
        await manager.update(Reservation, reservation.id, {status: reservation.status});
        await this.ticketsService.generateTickets(manager, reservedSeats);
        return payment;
    }
}
