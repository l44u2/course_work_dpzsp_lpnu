import { http } from '../common/http.ts';
import type { Screening } from './entities/screening.entity.ts';
import type { ScreeningSeat } from './entities/screening-seat.entity.ts';
import type { CreateScreeningDto } from './dto/createscreening.dto.ts';
import type { UpdateScreeningDto } from './dto/updatescreening.dto.ts';

export const screeningsService = {
    FindAllScreenings() {
        return http.get<Screening[]>('/screenings');
    },

    findScreening(id: number) {
        return http.get<Screening>(`/screenings/${id}`);
    },

    getAvailableSeats(id: number) {
        return http.get<ScreeningSeat[]>(`/screenings/${id}/seats`);
    },

    createScreening(dto: CreateScreeningDto) {
        return http.post<Screening>('/screenings', dto);
    },

    updateScreening(id: number, dto: UpdateScreeningDto) {
        return http.patch<Screening>(`/screenings/${id}`, dto);
    },

    deleteScreening(id: number) {
        return http.delete(`/screenings/${id}`);
    },
};
