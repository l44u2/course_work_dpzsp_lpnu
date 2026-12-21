import { useState, type FormEvent } from 'react';
import { reportsService } from './reports.service.ts';
import { useLoad } from '../common/use-load.ts';
import { RequestState } from '../common/request-state.tsx';
import { addDays, formatDateTime, formatMoney, todayKey } from '../common/format.ts';

export function ReportsAdmin() {
    return (
        <div className="stack">
            <TicketsSoldReport />
            <OccupancyReport />
            <RevenueReport />
        </div>
    );
}

function TicketsSoldReport() {
    const [from, setFrom] = useState(() => addDays(todayKey(), -7));
    const [to, setTo] = useState(todayKey);
    const [query, setQuery] = useState({ from, to });
    const { data, error, loading, reload } = useLoad(() => reportsService.FindTicketsSold(query.from, query.to), `${query.from}:${query.to}`);

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (from === query.from && to === query.to)
            void reload();
        else
            setQuery({ from, to });
    }

    return (
        <div className="panel">
            <h2>Tickets sold by purchase date</h2>
            <p className="muted small">Kyiv time · Both dates included</p>
            <form className="toolbar" onSubmit={submit}>
                <label>From<input type="date" value={from} onChange={event => setFrom(event.target.value)} required /></label>
                <label>To<input type="date" min={from} value={to} onChange={event => setTo(event.target.value)} required /></label>
                <button type="submit" disabled={loading}>{loading ? 'Loading…' : 'Apply dates'}</button>
            </form>
            <RequestState loading={loading && !data} error={error} />
            {data && !error && (
                <p className="metric">
                    <strong>{data.ticketsSold}</strong> {data.ticketsSold === 1 ? 'ticket' : 'tickets'} sold from {data.from} to {data.to}
                </p>
            )}
        </div>
    );
}

function OccupancyReport() {
    const [from, setFrom] = useState(() => addDays(todayKey(), -3));
    const [to, setTo] = useState(() => addDays(todayKey(), 7));
    const [query, setQuery] = useState({ from, to });
    const { data, error, loading, reload } = useLoad(() => reportsService.FindOccupancy(query.from, query.to), `${query.from}:${query.to}`);
    const sold = data?.reduce((sum, row) => sum + row.ticketsSold, 0) ?? 0;
    const capacity = data?.reduce((sum, row) => sum + row.capacity, 0) ?? 0;

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (from === query.from && to === query.to)
            void reload();
        else
            setQuery({ from, to });
    }

    return (
        <div className="panel">
            <h2>Hall occupancy by screening date</h2>
            <p className="muted small">Kyiv time · Both dates included</p>
            <form className="toolbar" onSubmit={submit}>
                <label>From<input type="date" value={from} onChange={event => setFrom(event.target.value)} required /></label>
                <label>To<input type="date" min={from} value={to} onChange={event => setTo(event.target.value)} required /></label>
                <button type="submit" disabled={loading}>{loading ? 'Loading…' : 'Apply dates'}</button>
            </form>
            <RequestState loading={loading && !data} error={error} />
            {data && !error && data.length === 0 && <p className="empty">No screenings in this date range.</p>}
            {data && !error && data.length > 0 && (
                <div className="table-wrap">
                    <table>
                        <thead>
                            <tr><th>Date</th><th>Hall</th><th>Tickets sold</th><th>Capacity</th><th>Occupancy</th></tr>
                        </thead>
                        <tbody>
                            {data.map(row => (
                                <tr key={`${row.date}-${row.hallId}`}>
                                    <td>{row.date}</td>
                                    <td>{row.hall}</td>
                                    <td>{row.ticketsSold}</td>
                                    <td>{row.capacity}</td>
                                    <td><meter min={0} max={100} value={row.occupancyPercent} aria-label="Occupancy" /> {row.occupancyPercent}%</td>
                                </tr>
                            ))}
                        </tbody>
                        <tfoot>
                            <tr><td colSpan={2}>Total</td><td>{sold}</td><td>{capacity}</td><td>{capacity ? (100 * sold / capacity).toFixed(2) : 0}%</td></tr>
                        </tfoot>
                    </table>
                </div>
            )}
        </div>
    );
}

function RevenueReport() {
    const { data, error, loading, reload } = useLoad(() => reportsService.FindRevenue());

    const totalTickets = data ? data.reduce((sum, row) => sum + row.ticketsSold, 0) : 0;
    const totalRevenue = data ? data.reduce((sum, row) => sum + row.revenue, 0) : 0;

    return (
        <div className="panel">
            <div className="toolbar">
                <h2>Revenue per screening</h2>
                <button type="button" className="secondary" onClick={() => void reload()} disabled={loading}>
                    {loading ? 'Loading…' : 'Refresh'}
                </button>
            </div>
            <RequestState loading={loading && !data} error={error} />
            {data && !error && <p className="metric"><strong>{formatMoney(totalRevenue)}</strong> from {totalTickets} tickets · All screenings</p>}
            {data && !error && data.length === 0 && <p className="empty">No screenings found.</p>}
            {data && !error && data.length > 0 && (
                <div className="table-wrap">
                    <table>
                        <thead>
                            <tr><th>#</th><th>Movie</th><th>Hall</th><th>Starts at (Kyiv)</th><th>Tickets sold</th><th>Revenue</th></tr>
                        </thead>
                        <tbody>
                            {data.map(row => (
                                <tr key={row.screeningId}>
                                    <td>{row.screeningId}</td>
                                    <td>{row.movie}</td>
                                    <td>{row.hall}</td>
                                    <td>{formatDateTime(row.startsAt)}</td>
                                    <td>{row.ticketsSold}</td>
                                    <td>{formatMoney(row.revenue)}</td>
                                </tr>
                            ))}
                        </tbody>
                        <tfoot>
                            <tr>
                                <td colSpan={4}>Total</td>
                                <td>{totalTickets}</td>
                                <td>{formatMoney(totalRevenue)}</td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            )}
        </div>
    );
}
