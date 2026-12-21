import type { Seat } from '../../seats/entities/seat.entity.ts';

export interface ReservedSeat {
    id: number;
    reservationId: number;
    screeningId: number;
    seatId: number;
    hallId: number;
    basePrice: number;
    discountPercent: number;
    finalPrice: number;
    releasedAt: string | null;
    seat: Seat;
}
