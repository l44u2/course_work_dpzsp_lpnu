import type { ReservationStatus } from '../entities/reservation.entity.js';

export type ReservationAction = 'cancel' | 'pay' | 'expire';

export interface ReservationState {
    transition(action: ReservationAction, expiresAt: Date, now: Date): ReservationStatus;
}
