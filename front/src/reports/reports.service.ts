import { http } from '../common/http.ts';
import type { HallOccupancy, ScreeningRevenue, TicketsSold } from './entities/report.entity.ts';

function range(from: string, to: string): string {
    return new URLSearchParams({ from, to }).toString();
}

export const reportsService = {
    FindTicketsSold(from: string, to: string) {
        return http.get<TicketsSold>(`/reports/tickets?${range(from, to)}`);
    },

    FindRevenue() {
        return http.get<ScreeningRevenue[]>('/reports/revenue');
    },

    FindOccupancy(from: string, to: string) {
        return http.get<HallOccupancy[]>(`/reports/occupancy?${range(from, to)}`);
    },
};
