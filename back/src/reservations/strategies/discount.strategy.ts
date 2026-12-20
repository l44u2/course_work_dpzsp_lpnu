import type { User } from '../../users/entities/user.entity.js';
import type { Screening } from '../../screenings/entities/screening.entity.js';

export interface DiscountStrategy {
    calculateDiscount(user: User, screening: Screening): number;
}
