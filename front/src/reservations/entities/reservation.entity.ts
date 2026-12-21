import type { ReservedSeat } from './reserved-seat.entity.ts';
import type { Screening } from '../../screenings/entities/screening.entity.ts';

export type ReservationStatus = 'held' | 'paid' | 'cancelled' | 'expired';

export interface Reservation {
    id: number;
    screeningId: number;
    status: ReservationStatus;
    createdAt: string;
    expiresAt: string;
    screening: Screening;
    reservedSeats: ReservedSeat[];
}
