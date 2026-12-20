import { Injectable } from '@nestjs/common';
import type { User } from '../../users/entities/user.entity.js';
import type { Screening } from '../../screenings/entities/screening.entity.js';
import type { DiscountStrategy } from './discount.strategy.js';
import { StudentDiscountStrategy } from './studentdiscount.strategy.js';
import { ScreeningDiscountStrategy } from './screeningdiscount.strategy.js';

@Injectable()
export class DiscountCalculator {
    private readonly strategies: DiscountStrategy[] = [new StudentDiscountStrategy(), new ScreeningDiscountStrategy()];

    calculateDiscount(user: User, screening: Screening): number {
        return Math.max(...this.strategies.map(strategy => strategy.calculateDiscount(user, screening)));
    }
}
