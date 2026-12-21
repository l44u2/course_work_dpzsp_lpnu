import { http } from '../common/http.ts';
import type { Payment } from './entities/payment.entity.ts';

export const paymentsService = {
    payReservation(reservationId: number) {
        return http.post<Payment>(`/payments/${reservationId}`, {});
    },
};
