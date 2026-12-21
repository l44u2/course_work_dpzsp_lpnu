export type CategoryName = 'standard' | 'vip' | 'balcony';

export interface SeatCategory {
    id: number;
    name: CategoryName;
    price: number;
}
