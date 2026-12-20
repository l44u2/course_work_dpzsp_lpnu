import { ConflictException } from '@nestjs/common';
import { ReservationStatus } from '../entities/reservation.entity.js';
import type { ReservationAction, ReservationState } from './reservation-state.interface.js';

export class HeldState implements ReservationState {
    transition(action: ReservationAction, expiresAt: Date, now: Date): ReservationStatus {
        if (action === 'expire' && expiresAt <= now)
            return ReservationStatus.EXPIRED;
        if (expiresAt <= now)
            throw new ConflictException('Reservation has expired');
        if (action === 'expire')
            throw new ConflictException('Reservation is still active');
        return action === 'pay' ? ReservationStatus.PAID : ReservationStatus.CANCELLED;
    }
}
