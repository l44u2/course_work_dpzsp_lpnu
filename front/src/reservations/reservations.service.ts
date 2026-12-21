import { http } from '../common/http.ts';
import type { Reservation } from './entities/reservation.entity.ts';
import type { CreateReservationDto } from './dto/createreservation.dto.ts';

export const reservationsService = {
    createReservation(dto: CreateReservationDto) {
        return http.post<Reservation>('/reservations', dto);
    },

    FindUserReservations() {
        return http.get<Reservation[]>('/reservations/me');
    },

    FindReservation(id: number) {
        return http.get<Reservation>(`/reservations/${id}`);
    },

    cancelReservation(id: number) {
        return http.patch<Reservation>(`/reservations/${id}/cancel`);
    },
};
