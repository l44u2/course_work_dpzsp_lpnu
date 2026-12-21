import { Link } from 'react-router-dom';
import { ticketsService } from './tickets.service.ts';
import { useLoad } from '../common/use-load.ts';
import { RequestState } from '../common/request-state.tsx';
import { formatDateTime, formatMoney } from '../common/format.ts';

export function TicketsPage() {
    const { data: tickets, error, loading } = useLoad(() => ticketsService.FindUserTickets());

    return (
        <section>
            <h1>My tickets</h1>
            <RequestState loading={loading && !tickets} error={error} />
            {tickets && tickets.length === 0 && (
                <p className="empty">You have no tickets yet. Tickets appear here after you pay for a booking.</p>
            )}
            {tickets && tickets.length > 0 && (
                <div className="ticket-list">
                    {tickets.map(ticket => (
                        <Link className="ticket" key={ticket.id} to={`/tickets/${ticket.id}`}>
                            <div className="stub">Hypemoments <span>Ticket #{ticket.id}</span></div>
                            <div className="ticket-main">
                                <h2>{ticket.movieTitle}</h2>
                                <p>{formatDateTime(ticket.startsAt)}</p>
                                <div className="coordinates"><strong>{ticket.hall}</strong><strong>Row {ticket.rowNo}</strong><strong>Seat {ticket.seatNo}</strong></div>
                                <div className="price"><span className="capitalize">{ticket.category === 'vip' ? 'VIP' : ticket.category}</span>{formatMoney(ticket.finalPrice)}</div>
                            </div>
                            <div className="tear">View ticket <span>→</span></div>
                        </Link>
                    ))}
                </div>
            )}
        </section>
    );
}
