import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource, IsNull, QueryFailedError } from 'typeorm';
import { Payment, PaymentStatus } from './entities/payment.entity.js';
import { CheckoutFacade } from './checkout.facade.js';
import { PaymentEvents } from './payment.events.js';
import { Reservation, ReservationStatus } from '../reservations/entities/reservation.entity.js';
import { ReservedSeat } from '../reservations/entities/reserved-seat.entity.js';
import { ReservationLifecycle } from '../reservations/states/reservation-lifecycle.js';
import type { User } from '../users/entities/user.entity.js';

@Injectable()
export class PaymentsService {
    constructor(
        private readonly dataSource: DataSource,
        private readonly checkoutFacade: CheckoutFacade,
        private readonly events: PaymentEvents,
    ) {}

    async payReservation(reservationId: number, user: User, simulateFailure = false): Promise<Payment> {
        const payment = await this.dataSource.transaction(async manager => {
            const reservation = await manager.findOne(Reservation, {where: { id: reservationId }, relations: { user: true }, select: { user: { id: true } }, lock: { mode: 'pessimistic_write', tables: ['reservations'] }});
            if (!reservation)
                throw new NotFoundException('Reservation not found');
            if (reservation.user.id !== user.id)
                throw new ForbiddenException('Only the reservation owner can pay');
            if (reservation.status !== ReservationStatus.HELD)
                throw new ConflictException('Reservation is no longer held');

            const now = new Date();
            if (reservation.expiresAt <= now) {
                new ReservationLifecycle(reservation).transition('expire', now);
                await manager.update(Reservation, reservationId, {status: reservation.status});
                await manager.update(ReservedSeat, {reservationId, releasedAt: IsNull()}, {releasedAt: now});
                return null;
            }

            const reservedSeats = await manager.find(ReservedSeat, {where: { reservationId }, lock: { mode: 'pessimistic_write' }});
            if (!reservedSeats.length || reservedSeats.some(seat => seat.releasedAt))
                throw new ConflictException('Reservation has no valid set of seats');

            return this.checkoutFacade.checkout(manager, reservation, reservedSeats, simulateFailure);
        }).catch(error => {
            if (error instanceof QueryFailedError && (error.driverError as { constraint?: string }).constraint === 'uq_successful_payment')
                throw new ConflictException('Reservation is already paid');
            throw error;
        });

        if (!payment)
            throw new ConflictException('Reservation has expired');
        if (payment.status === PaymentStatus.SUCCESS)
            this.events.emit('confirmed', payment);
        return payment;
    }

    async findUserPayments(userId: number): Promise<Payment[]> {
        return this.dataSource.manager.find(Payment, {where: { reservation: { user: { id: userId } } }, order: { createdAt: 'DESC', id: 'DESC' }});
    }
}
