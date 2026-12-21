import type { User } from '../auth/entities/user.entity.ts';
import type { Screening } from '../screenings/entities/screening.entity.ts';

export function calculateDiscount(user: User | null, screening: Screening): number {
    return Math.max(user?.isStudent ? 10 : 0, screening.discountPercent);
}

export function calculateFinalPrice(basePrice: number, discountPercent: number): number {
    return Math.round(basePrice * (100 - discountPercent) / 100);
}
