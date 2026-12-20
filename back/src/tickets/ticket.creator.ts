import type { Ticket } from './entities/ticket.entity.js';

export abstract class TicketCreator {
    protected summary(ticket: Ticket) {
        const { screening, seat, finalPrice } = ticket.reservedSeat;
        return {
            id: ticket.id,
            movieTitle: screening.movie.title,
            startsAt: screening.startsAt,
            hall: screening.hall.name,
            rowNo: seat.rowNo,
            seatNo: seat.seatNo,
            category: seat.category.name,
            finalPrice,
            purchasedAt: ticket.purchasedAt,
        };
    }

    abstract createTicket(ticket: Ticket): ReturnType<TicketCreator['summary']>;
}

export class TicketSummaryCreator extends TicketCreator {
    createTicket(ticket: Ticket) {
        return this.summary(ticket);
    }
}

export class TicketDetailsCreator extends TicketCreator {
    createTicket(ticket: Ticket) {
        const { reservationId, screeningId, basePrice, discountPercent } = ticket.reservedSeat;
        return { ...this.summary(ticket), reservationId, screeningId, basePrice, discountPercent };
    }
}
