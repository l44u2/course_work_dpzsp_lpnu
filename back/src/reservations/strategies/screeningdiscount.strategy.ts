import type { DiscountStrategy } from './discount.strategy.js';
import type { User } from '../../users/entities/user.entity.js';
import type { Screening } from '../../screenings/entities/screening.entity.js';

export class ScreeningDiscountStrategy implements DiscountStrategy {
    calculateDiscount(user: User, screening: Screening): number {
        return screening.discountPercent;
    }
}
