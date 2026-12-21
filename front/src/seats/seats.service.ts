import { http } from '../common/http.ts';
import type { Seat } from './entities/seat.entity.ts';
import type { SeatCategory } from './entities/seat-category.entity.ts';
import type { CreateSeatDto } from './dto/createseat.dto.ts';
import type { UpdateSeatDto } from './dto/updateseat.dto.ts';
import type { UpdateSeatCategoryDto } from './dto/updateseatcategory.dto.ts';

export const seatsService = {
    FindAllSeats() {
        return http.get<Seat[]>('/seats');
    },

    FindCategories() {
        return http.get<SeatCategory[]>('/seats/categories');
    },

    createSeat(dto: CreateSeatDto) {
        return http.post<Seat>('/seats', dto);
    },

    updateSeat(id: number, dto: UpdateSeatDto) {
        return http.patch<Seat>(`/seats/${id}`, dto);
    },

    deleteSeat(id: number) {
        return http.delete(`/seats/${id}`);
    },

    updateCategory(id: number, dto: UpdateSeatCategoryDto) {
        return http.patch<SeatCategory>(`/seats/categories/${id}`, dto);
    },
};
