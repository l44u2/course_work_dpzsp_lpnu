import type { SeatCategory } from '../../seats/entities/seat-category.entity.ts';

export interface ScreeningSeat {
    id: number;
    rowNo: number;
    seatNo: number;
    available: boolean;
    category: Pick<SeatCategory, 'name' | 'price'>;
}
