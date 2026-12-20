import { ConflictException } from '@nestjs/common';
import type { ReservationState } from './reservation-state.interface.js';

export class ExpiredState implements ReservationState {
    transition(): never {
        throw new ConflictException('Reservation has expired');
    }
}
