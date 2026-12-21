import { Link, useParams } from 'react-router-dom';
import { ticketsService } from './tickets.service.ts';
import { useLoad } from '../common/use-load.ts';
import { RequestState } from '../common/request-state.tsx';
import { formatDateTime, formatMoney } from '../common/format.ts';

export function TicketPage() {
    const rawId = useParams().id ?? '';
    const ticketId = Number(rawId);
    const validId = Number.isInteger(ticketId) && ticketId > 0;
    const { data: ticket, error, loading } = useLoad(
        () => validId ? ticketsService.FindTicket(ticketId) : Promise.reject(new Error('Invalid ticket ID')),
        rawId,
    );

    if (!ticket)
        return <RequestState loading={loading} error={error} />;

    return (
        <section className="narrow ticket-page">
            <Link to="/tickets" className="back">← My tickets</Link>
            <div className="ticket">
                <div className="stub">Hypemoments <span>Ticket #{ticket.id}</span></div>
                <div className="ticket-main">
                    <h1>{ticket.movieTitle}</h1>
                    <p>{formatDateTime(ticket.startsAt)} · Kyiv time</p>
                    <div className="coordinates"><strong>{ticket.hall}</strong><strong>Row {ticket.rowNo}</strong><strong>Seat {ticket.seatNo}</strong></div>
                    <dl className="details">
                        <dt>Category</dt><dd className="capitalize">{ticket.category === 'vip' ? 'VIP' : ticket.category}</dd>
                        <dt>Base price</dt><dd>{formatMoney(ticket.basePrice)}</dd>
                        <dt>Discount</dt><dd>{ticket.discountPercent}%</dd>
                        <dt>Final price</dt><dd><strong>{formatMoney(ticket.finalPrice)}</strong></dd>
                        <dt>Purchased</dt><dd>{formatDateTime(ticket.purchasedAt)}</dd>
                        <dt>Booking</dt><dd><Link to={`/reservations/${ticket.reservationId}`}>#{ticket.reservationId}</Link></dd>
                    </dl>
                </div>
                <div className="tear">Admit one <button className="link" onClick={() => window.print()}>Print ticket</button></div>
            </div>
        </section>
    );
}
