import type { CategoryName } from '../../seats/entities/seat-category.entity.ts';

export interface TicketSummary {
    id: number;
    movieTitle: string;
    startsAt: string;
    hall: string;
    rowNo: number;
    seatNo: number;
    category: CategoryName;
    finalPrice: number;
    purchasedAt: string;
}

export interface TicketDetails extends TicketSummary {
    reservationId: number;
    screeningId: number;
    basePrice: number;
    discountPercent: number;
}
