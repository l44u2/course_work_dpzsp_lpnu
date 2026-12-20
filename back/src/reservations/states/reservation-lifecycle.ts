import { Reservation, ReservationStatus } from '../entities/reservation.entity.js';
import type { ReservationAction, ReservationState } from './reservation-state.interface.js';
import { HeldState } from './held.state.js';
import { PaidState } from './paid.state.js';
import { CancelledState } from './cancelled.state.js';
import { ExpiredState } from './expired.state.js';

export class ReservationLifecycle {
    private static readonly states: Record<ReservationStatus, ReservationState> = {
        [ReservationStatus.HELD]: new HeldState(),
        [ReservationStatus.PAID]: new PaidState(),
        [ReservationStatus.CANCELLED]: new CancelledState(),
        [ReservationStatus.EXPIRED]: new ExpiredState(),
    };

    constructor(private readonly reservation: Reservation) {}

    transition(action: ReservationAction, now: Date) {
        const state = ReservationLifecycle.states[this.reservation.status];
        this.reservation.status = state.transition(action, this.reservation.expiresAt, now);
    }
}
