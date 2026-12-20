import type { DiscountStrategy } from './discount.strategy.js';
import type { User } from '../../users/entities/user.entity.js';

export class StudentDiscountStrategy implements DiscountStrategy {
    calculateDiscount(user: User): number {
        return user.isStudent ? 10 : 0;
    }
}
