import { ConflictException } from '@nestjs/common';
import type { ReservationState } from './reservation-state.interface.js';

export class PaidState implements ReservationState {
    transition(): never {
        throw new ConflictException('Reservation is already paid');
    }
}
