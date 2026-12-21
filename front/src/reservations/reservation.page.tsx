import { Timer } from 'lucide-react';
import { Poster } from '../movies/poster.tsx';
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { reservationsService } from './reservations.service.ts';
import { StatusBadge } from './status-badge.tsx';
import { useCountdown } from './use-countdown.ts';
import type { Reservation } from './entities/reservation.entity.ts';
import { screeningsService } from '../screenings/screenings.service.ts';
import type { ScreeningSeat } from '../screenings/entities/screening-seat.entity.ts';
import { paymentsService } from '../payments/payments.service.ts';
import { ticketsService } from '../tickets/tickets.service.ts';
import type { TicketSummary } from '../tickets/entities/ticket.entity.ts';
import { useAuth } from '../auth/auth.context.ts';
import { useAction } from '../common/use-action.ts';
import { useLoad } from '../common/use-load.ts';
import { RequestState } from '../common/request-state.tsx';
import { formatCountdown, formatDateTime, formatMoney } from '../common/format.ts';

interface ReservationDetails {
    reservation: Reservation;
    seats: ScreeningSeat[] | null;
    tickets: TicketSummary[];
}

export function ReservationPage() {
    const rawId = useParams().id ?? '';
    const reservationId = Number(rawId);
    const validId = Number.isInteger(reservationId) && reservationId > 0;
    const { refreshUser } = useAuth();
    const { data, error, loading, loadedAt, reload } = useLoad<ReservationDetails>(async () => {
        if (!validId)
            throw new Error('Invalid reservation ID');
        const reservation = await reservationsService.FindReservation(reservationId);
        const [seats, tickets] = await Promise.all([
            screeningsService.getAvailableSeats(reservation.screeningId).catch(() => null),
            reservation.status === 'paid' ? ticketsService.FindUserTickets().catch(() => []) : Promise.resolve([]),
        ]);
        return { reservation, seats, tickets };
    }, rawId);
    const { pending, error: actionError, run } = useAction();
    const [message, setMessage] = useState('');
    const reservation = data?.reservation ?? null;
    const held = reservation?.status === 'held';
    const secondsLeft = useCountdown(held ? reservation.expiresAt : null);
    const holdEnded = held && secondsLeft === 0;

    const refreshAccount = useCallback(async () => {
        await Promise.all([
            refreshUser().catch(() => undefined),
            reservationsService.FindUserReservations().catch(() => undefined),
            ticketsService.FindUserTickets().catch(() => undefined),
        ]);
    }, [refreshUser]);

    useEffect(() => {
        if (!holdEnded)
            return;
        const first = setTimeout(() => void reload(), 0);
        const timer = setInterval(() => void reload(), 3000);
        return () => {
            clearTimeout(first);
            clearInterval(timer);
        };
    }, [holdEnded, reload]);

    async function pay() {
        setMessage('');
        await run(async () => {
            try {
                const payment = await paymentsService.payReservation(reservationId);
                if (payment.status !== 'success')
                    throw new Error('Payment failed. You can try again while your seats are still held.');
                setMessage('Payment successful. Your tickets are ready.');
            } finally {
                await Promise.all([reload(), refreshAccount()]);
            }
        });
    }

    async function cancel() {
        if (!window.confirm('Cancel this reservation and release the seats?'))
            return;
        setMessage('');
        await run(async () => {
            try {
                await reservationsService.cancelReservation(reservationId);
                setMessage('Reservation cancelled. The seats are available again.');
            } finally {
                await Promise.all([reload(), refreshAccount()]);
            }
        });
    }

    if (!data || !reservation)
        return <RequestState loading={loading} error={error} />;

    const { seats, tickets } = data;
    const { screening } = reservation;
    const total = reservation.reservedSeats.reduce((sum, seat) => sum + seat.finalPrice, 0);
    const subtotal = reservation.reservedSeats.reduce((sum, seat) => sum + seat.basePrice, 0);
    const availableCount = seats ? seats.filter(seat => seat.available).length : null;
    const canRebook = ['cancelled', 'expired'].includes(reservation.status) && new Date(screening.startsAt).getTime() > loadedAt;
    const bookingTickets = reservation.status === 'paid'
        ? tickets.filter(ticket =>
            ticket.startsAt === screening.startsAt
            && ticket.hall === screening.hall.name
            && reservation.reservedSeats.some(rs => rs.seat.rowNo === ticket.rowNo && rs.seat.seatNo === ticket.seatNo))
        : [];

    return (
        <section>
            <Link to="/reservations" className="back">← My bookings</Link>
            <div className="toolbar">
                <h1>Booking #{reservation.id}</h1>
                <StatusBadge status={reservation.status} />
            </div>
            {message && <p role="status" className="success">{message}</p>}
            {actionError && <p role="alert" className="error">{actionError}</p>}
            {error && <p role="alert" className="error">{error}</p>}
            <div className="split">
                <div className="panel">
                    <div className="film-heading">
                        <Poster movie={screening.movie} />
                        <div>
                            <h2>{screening.movie.title}</h2>
                            <p>{formatDateTime(screening.startsAt)} · {screening.hall.name}</p>
                            {availableCount !== null && seats && <span className="muted small">{availableCount} of {seats.length} seats available</span>}
                        </div>
                    </div>
                    {reservation.reservedSeats.map(item => (
                        <div className="line-item" key={item.id}>
                            <div>Row {item.seat.rowNo} · Seat {item.seat.seatNo}<small className="capitalize">{item.seat.category.name === 'vip' ? 'VIP' : item.seat.category.name}</small></div>
                            {item.discountPercent > 0 && <div className="discount"><del>{formatMoney(item.basePrice)}</del> <span className="badge">−{item.discountPercent}%</span></div>}
                            <strong>{formatMoney(item.finalPrice)}</strong>
                        </div>
                    ))}
                </div>
                <aside className="panel summary">
                    {held && !holdEnded && (
                        <div className={secondsLeft <= 60 ? 'countdown urgent' : 'countdown'}>
                            <div className="price"><Timer size={18} /> Pay within <strong role="timer">{formatCountdown(secondsLeft)}</strong></div>
                            <progress max={600} value={secondsLeft} aria-label="Time remaining" />
                        </div>
                    )}
                    {holdEnded && <p role="status" className="notice">Your hold has expired. Refreshing availability…</p>}
                    <h2>Price breakdown</h2>
                    <p className="price">Seats ({reservation.reservedSeats.length})<span>{formatMoney(subtotal)}</span></p>
                    {subtotal > total && <p className="price saving">Discount<span>−{formatMoney(subtotal - total)}</span></p>}
                    <p className="price total">{reservation.status === 'paid' ? 'Paid' : 'Total'}<strong>{formatMoney(total)}</strong></p>
                    {held && (
                        <>
                            <div className="actions-row">
                                <button type="button" onClick={pay} disabled={pending || holdEnded}>{pending ? 'Please wait…' : `Pay ${formatMoney(total)}`}</button>
                                <button type="button" className="secondary" onClick={cancel} disabled={pending || holdEnded}>Cancel reservation</button>
                            </div>
                            <p className="muted small">This is a simulated payment. No card details are needed.</p>
                        </>
                    )}
                    {reservation.status === 'paid' && (
                        <div className="actions-row">
                            <Link to="/tickets" className="button">View all tickets</Link>
                            {bookingTickets.map(ticket => (
                                <Link key={ticket.id} to={`/tickets/${ticket.id}`} className="button secondary">
                                    Ticket #{ticket.id} (R{ticket.rowNo}-S{ticket.seatNo})
                                </Link>
                            ))}
                        </div>
                    )}
                    {canRebook && <div className="actions-row"><Link to={`/screenings/${screening.id}`} className="button secondary">Choose seats again</Link></div>}
                </aside>
            </div>
        </section>
    );
}
