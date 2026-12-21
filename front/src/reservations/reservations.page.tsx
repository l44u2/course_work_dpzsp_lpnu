import { Link } from 'react-router-dom';
import { reservationsService } from './reservations.service.ts';
import { StatusBadge } from './status-badge.tsx';
import type { Reservation } from './entities/reservation.entity.ts';
import { useLoad } from '../common/use-load.ts';
import { RequestState } from '../common/request-state.tsx';
import { formatDateTime, formatMoney, formatTime } from '../common/format.ts';

export function ReservationsPage() {
    const { data: reservations, error, loading } = useLoad(() => reservationsService.FindUserReservations());

    return (
        <section>
            <h1>My bookings</h1>
            <RequestState loading={loading && !reservations} error={error} />
            {reservations && reservations.length === 0 && (
                <p className="empty">You have no bookings yet. <Link to="/">Browse movies</Link></p>
            )}
            {reservations && reservations.length > 0 && (
                <div className="table-wrap bookings">
                    <table>
                        <thead>
                            <tr><th>#</th><th>Movie</th><th>Time</th><th>Hall</th><th>Seats</th><th>Total</th><th>Status</th><th></th></tr>
                        </thead>
                        <tbody>
                            {reservations.map(reservation => (
                                <tr key={reservation.id}>
                                    <td>{reservation.id}</td>
                                    <td><strong>{reservation.screening.movie.title}</strong></td>
                                    <td>{formatDateTime(reservation.screening.startsAt)}</td>
                                    <td>{reservation.screening.hall.name}</td>
                                    <td>{seatLabels(reservation)}</td>
                                    <td>{formatMoney(reservation.reservedSeats.reduce((sum, seat) => sum + seat.finalPrice, 0))}</td>
                                    <td>
                                        <StatusBadge status={reservation.status} />
                                        {reservation.status === 'held' && <span className="muted small"> until {formatTime(reservation.expiresAt)}</span>}
                                    </td>
                                    <td><Link className="button secondary" to={`/reservations/${reservation.id}`}>{reservation.status === 'held' ? 'Pay or cancel' : 'Details'}</Link></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    );
}

function seatLabels(reservation: Reservation): string {
    return reservation.reservedSeats.map(({ seat }) => `R${seat.rowNo}-S${seat.seatNo}`).join(', ');
}
