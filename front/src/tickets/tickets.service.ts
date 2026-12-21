import { http } from '../common/http.ts';
import type { TicketDetails, TicketSummary } from './entities/ticket.entity.ts';

export const ticketsService = {
    FindUserTickets() {
        return http.get<TicketSummary[]>('/tickets/me');
    },

    FindTicket(id: number) {
        return http.get<TicketDetails>(`/tickets/${id}`);
    },
};
