import { Armchair, X } from 'lucide-react';
import { Poster } from '../movies/poster.tsx';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { screeningsService } from './screenings.service.ts';
import { SeatLegend, SeatMap } from './seat-map.tsx';
import type { Screening } from './entities/screening.entity.ts';
import type { ScreeningSeat } from './entities/screening-seat.entity.ts';
import { reservationsService } from '../reservations/reservations.service.ts';
import { calculateDiscount, calculateFinalPrice } from '../reservations/discountcalculator.ts';
import { useAuth } from '../auth/auth.context.ts';
import { AuthForm } from '../auth/auth-form.tsx';
import type { User } from '../auth/entities/user.entity.ts';
import { ApiError } from '../common/http.ts';
import { useAction } from '../common/use-action.ts';
import { useLoad } from '../common/use-load.ts';
import { RequestState } from '../common/request-state.tsx';
import { formatDateTime, formatMoney } from '../common/format.ts';

export function ScreeningPage() {
    const rawId = useParams().id ?? '';
    const screeningId = Number(rawId);
    const validId = Number.isInteger(screeningId) && screeningId > 0;
    const navigate = useNavigate();
    const { user, notice } = useAuth();
    const screening = useLoad(() => validId ? screeningsService.findScreening(screeningId) : Promise.reject(new Error('Invalid screening ID')), rawId);
    const seats = useLoad(() => validId ? screeningsService.getAvailableSeats(screeningId) : Promise.reject(new Error('Invalid screening ID')), rawId);
    const { pending, error, run } = useAction();
    const [selectedIds, setSelectedIds] = useState<number[]>([]);

    if (!screening.data || !seats.data)
        return <RequestState loading={screening.loading || seats.loading} error={screening.error || seats.error} />;

    const { movie, hall, startsAt } = screening.data;
    const started = new Date(startsAt).getTime() <= screening.loadedAt;
    const selected = seats.data.filter(seat => seat.available && selectedIds.includes(seat.id));
    const discountPercent = calculateDiscount(user, screening.data);

    function toggle(seatId: number) {
        setSelectedIds(ids => ids.includes(seatId) ? ids.filter(id => id !== seatId) : [...ids, seatId]);
    }

    async function reserve() {
        await run(async () => {
            try {
                const reservation = await reservationsService.createReservation({ screeningId, seatIds: selected.map(seat => seat.id) });
                navigate(`/reservations/${reservation.id}`);
            } catch (error) {
                if (!(error instanceof ApiError) || error.status !== 409)
                    throw error;
                const refreshed = await seats.reload();
                if (refreshed)
                    setSelectedIds(ids => ids.filter(id => refreshed.some(seat => seat.id === id && seat.available)));
                throw new Error('Some of the selected seats were just reserved by someone else. Availability has been refreshed, so please check your selection.', { cause: error });
            }
        });
    }

    return (
        <section>
            <Link to="/" className="back">← All movies</Link>
            <div className="film-heading">
                <Poster movie={movie} />
                <div>
                    <h1>{movie.title}</h1>
                    <p className="muted">
                        {formatDateTime(startsAt)} · {hall.name} · {movie.durationMin} min · {movie.ageRestriction}+
                        {screening.data.discountPercent > 0 && <> · <span className="badge">−{screening.data.discountPercent}%</span></>}
                    </p>
                </div>
            </div>
            {started && <p className="notice">This screening has already started, so reservations are closed.</p>}
            {seats.error && <p role="alert" className="error">{seats.error}</p>}
            <div className="split">
                <div className="panel auditorium">
                    <div className="toolbar"><h2>Choose seats</h2><span className="muted small">{seats.data.filter(seat => seat.available).length} available</span></div>
                    {seats.data.length === 0 ? (
                        <p className="empty">No seats are set up for this hall yet.</p>
                    ) : (
                        <>
                            <SeatMap seats={seats.data} selectedIds={selectedIds} disabled={started || pending} onToggle={toggle} />
                            <SeatLegend seats={seats.data} />
                        </>
                    )}
                </div>
                <aside className="panel summary">
                    <div className="toolbar"><h2><Armchair size={19} /> Your selection ({selected.length})</h2>
                        {!!selected.length && <button className="link small" disabled={pending} onClick={() => setSelectedIds([])}>Clear</button>}
                    </div>
                    <SelectionSummary seats={selected} discountPercent={discountPercent} disabled={pending} onRemove={toggle} />
                    <p className="muted small">{discountNote(user, screening.data, discountPercent)}</p>
                    {error && <p role="alert" className="error">{error}</p>}
                    {user ? (
                        <button type="button" onClick={reserve} disabled={pending || started || selected.length === 0}>
                            {pending ? 'Reserving…' : selected.length ? `Reserve ${selected.length} ${selected.length === 1 ? 'seat' : 'seats'}` : 'Reserve seats'}
                        </button>
                    ) : (
                        <div className="narrow">
                            <h3>Sign in to reserve</h3>
                            {notice && <p className="notice">{notice}</p>}
                            <p className="muted small">Your seat selection stays on this page while you sign in.</p>
                            <AuthForm />
                        </div>
                    )}
                </aside>
            </div>
        </section>
    );
}

function SelectionSummary({ seats, discountPercent, disabled, onRemove }: { seats: ScreeningSeat[]; discountPercent: number; disabled: boolean; onRemove(id: number): void }) {
    const subtotal = seats.reduce((sum, seat) => sum + seat.category.price, 0);
    const total = seats.reduce((sum, seat) => sum + calculateFinalPrice(seat.category.price, discountPercent), 0);

    return (
        <div aria-live="polite">
            {!seats.length && <p className="empty small">Select a seat on the map to add it here.</p>}
            {seats.map(seat => (
                <div className="line-item" key={seat.id}>
                    <div>Row {seat.rowNo} · Seat {seat.seatNo}<small className="capitalize">{seat.category.name === 'vip' ? 'VIP' : seat.category.name}</small></div>
                    <span>{formatMoney(seat.category.price)}</span>
                    <button className="link" disabled={disabled} onClick={() => onRemove(seat.id)} aria-label={`Remove row ${seat.rowNo}, seat ${seat.seatNo}`}><X size={16} /></button>
                </div>
            ))}
            {subtotal > total && <p className="price saving">Discount ({discountPercent}%)<span>−{formatMoney(subtotal - total)}</span></p>}
            <p className="price total">Estimated total<strong>{formatMoney(total)}</strong></p>
        </div>
    );
}

function discountNote(user: User | null, screening: Screening, discountPercent: number): string {
    const studentNote = user ? '' : ' Students get 10% off after signing in.';
    if (discountPercent === 0)
        return user ? 'Prices include all applicable discounts.' : studentNote;
    if (user?.isStudent && discountPercent === 10 && screening.discountPercent < 10)
        return 'Student discount of 10% applied.';
    return `Screening discount of ${discountPercent}% applied.`;
}
