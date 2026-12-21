import { http } from '../common/http.ts';
import type { Hall } from './entities/hall.entity.ts';
import type { CreateHallDto } from './dto/createhall.dto.ts';
import type { UpdateHallDto } from './dto/updatehall.dto.ts';

export const hallsService = {
    FindAllHalls() {
        return http.get<Hall[]>('/halls');
    },

    createHall(dto: CreateHallDto) {
        return http.post<Hall>('/halls', dto);
    },

    updateHall(id: number, dto: UpdateHallDto) {
        return http.patch<Hall>(`/halls/${id}`, dto);
    },

    deleteHall(id: number) {
        return http.delete(`/halls/${id}`);
    },
};
