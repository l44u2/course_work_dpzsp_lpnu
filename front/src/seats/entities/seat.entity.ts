import type { SeatCategory } from './seat-category.entity.ts';

export interface Seat {
    id: number;
    hallId: number;
    rowNo: number;
    seatNo: number;
    category: SeatCategory;
}
