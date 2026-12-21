import { useState } from 'react';
import { CalendarDays, ChevronDown, Clock3, Search } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { moviesService } from './movies.service.ts';
import { Poster } from './poster.tsx';
import type { Movie } from './entities/movie.entity.ts';
import { screeningsService } from '../screenings/screenings.service.ts';
import type { Screening } from '../screenings/entities/screening.entity.ts';
import { useLoad } from '../common/use-load.ts';
import { RequestState } from '../common/request-state.tsx';
import { addDays, formatDay, formatTime, toDateKey } from '../common/format.ts';

export function MoviesPage() {
    const { data, error, loading, loadedAt } = useLoad(() => Promise.all([moviesService.FindAllMovies(), screeningsService.FindAllScreenings()]));
    const [params, setParams] = useSearchParams();
    const [search, setSearch] = useState('');
    const date = params.get('date') ?? '';

    function chooseDay(day: string) {
        setParams(day ? { date: day } : {}, { replace: true });
    }

    if (!data)
        return <RequestState loading={loading} error={error} />;

    const [movies, screenings] = data;
    const today = toDateKey(new Date(loadedAt));
    const future = screenings.filter(screening => Date.parse(screening.startsAt) > loadedAt);
    const dates = [...new Set(future.map(screening => toDateKey(screening.startsAt)))].sort().slice(0, 6);
    const upcoming = future.filter(screening => !date || toDateKey(screening.startsAt) === date);
    const shown = movies.filter(movie => movie.title.toLowerCase().includes(search.trim().toLowerCase()) && (!date || upcoming.some(screening => screening.movie.id === movie.id)));
    const customDay = date && !dates.includes(date) && /^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(Date.parse(date));

    return (
        <section>
            <div className="catalogue-title">
                <h1>Now showing</h1>
                <label className="search">
                    <Search size={18} />
                    <input type="search" aria-label="Search movies" placeholder="Search movies" value={search} onChange={event => setSearch(event.target.value)} />
                </label>
            </div>
            <div className="schedule-bar">
                <div className="date-strip" role="group" aria-label="Screening date">
                    <button type="button" aria-pressed={!date} onClick={() => chooseDay('')}>All dates</button>
                    {dates.map(day => (
                        <button type="button" key={day} aria-pressed={date === day} onClick={() => chooseDay(day)}>
                            {day === today ? 'Today' : day === addDays(today, 1) ? 'Tomorrow' : formatDay(day)}
                        </button>
                    ))}
                </div>
                <label className={customDay ? 'picker active' : 'picker'}>
                    <CalendarDays size={17} /><span>{customDay ? formatDay(date) : 'Pick a date'}</span>
                    <input type="date" aria-label="Pick a screening date" value={date} onChange={event => chooseDay(event.target.value)} onClick={event => event.currentTarget.showPicker?.()} />
                </label>
                <span className="zone"><Clock3 size={15} /> Kyiv time</span>
            </div>
            {movies.length === 0 && <p className="empty">No movies have been added yet.</p>}
            {!date && movies.length > 0 && upcoming.length === 0 && <p className="notice">There are no upcoming screenings scheduled.</p>}
            {!shown.length && !!movies.length && <div className="empty">No matching movies. <button className="link" onClick={() => { setSearch(''); chooseDay(''); }}>Clear filters</button></div>}
            <div className="movie-list">
                {shown.map(movie => (
                    <MovieCard key={movie.id} movie={movie} screenings={upcoming.filter(screening => screening.movie.id === movie.id)} />
                ))}
            </div>
        </section>
    );
}

function MovieCard({ movie, screenings }: { movie: Movie; screenings: Screening[] }) {
    const days = groupByDay(screenings);
    const [expanded, setExpanded] = useState(false);

    return (
        <article className="movie">
            <Poster movie={movie} />
            <div className="movie-body">
                <div className="movie-info">
                    <h2>{movie.title}</h2>
                    <div className="meta"><span className="age">{movie.ageRestriction}+</span>{movie.genre}<span><Clock3 size={14} />{movie.durationMin} min</span></div>
                    <p className="synopsis">{movie.description}</p>
                </div>
                {days.length === 0 && <p className="muted small">No upcoming showtimes.</p>}
                <div className="showtimes">
                    {days.slice(0, expanded ? days.length : 1).map(([day, dayScreenings]) => (
                        <div key={day}>
                            <div className="day-heading">{formatDay(day)}</div>
                            <div className="showtime-day">
                                {dayScreenings.map(screening => (
                                    <Link key={screening.id} className="showtime" to={`/screenings/${screening.id}`} aria-label={`${movie.title}, ${formatDay(day)} at ${formatTime(screening.startsAt)}, ${screening.hall.name}, ${screening.discountPercent}% discount`}>
                                        <strong>{formatTime(screening.startsAt)}</strong>
                                        <span>{screening.hall.name}</span>
                                        {screening.discountPercent > 0 && <span className="badge">−{screening.discountPercent}%</span>}
                                    </Link>
                                ))}
                            </div>
                        </div>
                    ))}
                    {days.length > 1 && (
                        <button className="link more-times" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
                            {expanded ? 'Show less' : 'More showtimes'} <ChevronDown size={16} />
                        </button>
                    )}
                </div>
            </div>
        </article>
    );
}

function groupByDay(screenings: Screening[]): [string, Screening[]][] {
    const days = new Map<string, Screening[]>();
    for (const screening of screenings) {
        const day = toDateKey(screening.startsAt);
        days.set(day, [...(days.get(day) ?? []), screening]);
    }
    return [...days.entries()];
}
