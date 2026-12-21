import { useState, type ChangeEvent, type FormEvent } from 'react';
import { screeningsService } from './screenings.service.ts';
import type { Screening } from './entities/screening.entity.ts';
import { moviesService } from '../movies/movies.service.ts';
import { hallsService } from '../halls/halls.service.ts';
import { useAction } from '../common/use-action.ts';
import { useLoad } from '../common/use-load.ts';
import { RequestState } from '../common/request-state.tsx';
import { formatDateTime, fromKyivInput, toKyivInput } from '../common/format.ts';

const emptyForm = { movieId: '', hallId: '', startsAt: '', discountPercent: '0' };

export function ScreeningsAdmin() {
    const { data, error, loading, reload } = useLoad(
        () => Promise.all([screeningsService.FindAllScreenings(), moviesService.FindAllMovies(), hallsService.FindAllHalls()]),
    );
    const { pending, error: actionError, run } = useAction();
    const [form, setForm] = useState(emptyForm);
    const [editing, setEditing] = useState<Screening | null>(null);

    function change(event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
        setForm({ ...form, [event.target.name]: event.target.value });
    }

    function edit(screening: Screening) {
        setEditing(screening);
        setForm({
            movieId: String(screening.movie.id),
            hallId: String(screening.hallId),
            startsAt: toKyivInput(screening.startsAt),
            discountPercent: String(screening.discountPercent),
        });
    }

    function reset() {
        setEditing(null);
        setForm(emptyForm);
    }

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const startsAt = editing && form.startsAt === toKyivInput(editing.startsAt)
            ? editing.startsAt
            : fromKyivInput(form.startsAt);
        const dto = {
            movieId: Number(form.movieId),
            hallId: Number(form.hallId),
            startsAt,
            discountPercent: Number(form.discountPercent),
        };
        const saved = await run(async () => {
            if (editing)
                await screeningsService.updateScreening(editing.id, dto);
            else
                await screeningsService.createScreening(dto);
            await reload();
        });
        if (saved)
            reset();
    }

    async function remove(screening: Screening) {
        if (!window.confirm(`Delete screening #${screening.id} (${screening.movie.title} at ${formatDateTime(screening.startsAt)})?`))
            return;
        await run(async () => {
            await screeningsService.deleteScreening(screening.id);
            if (editing?.id === screening.id)
                reset();
            await reload();
        });
    }

    if (!data)
        return <RequestState loading={loading} error={error} />;

    const [screenings, movies, halls] = data;
    const canSubmit = movies.length > 0 && halls.length > 0;

    return (
        <div>
            <h2>{editing ? `Edit screening #${editing.id}` : 'Add screening'}</h2>
            {!canSubmit && <p className="notice">Add at least one movie and one hall before creating screenings.</p>}
            <form className="form" onSubmit={submit}>
                <label>
                    Movie
                    <select name="movieId" value={form.movieId} onChange={change} required disabled={!canSubmit}>
                        <option value="">Select movie</option>
                        {movies.map(movie => (
                            <option key={movie.id} value={movie.id}>{movie.title} ({movie.durationMin} min)</option>
                        ))}
                    </select>
                </label>
                <label>
                    Hall
                    <select name="hallId" value={form.hallId} onChange={change} required disabled={!canSubmit}>
                        <option value="">Select hall</option>
                        {halls.map(hall => (
                            <option key={hall.id} value={hall.id}>{hall.name}</option>
                        ))}
                    </select>
                </label>
                <label>
                    Starts at (Europe/Kyiv)
                    <input name="startsAt" type="datetime-local" value={form.startsAt} onChange={change} required disabled={!canSubmit} />
                </label>
                <label>
                    Discount (%)
                    <input name="discountPercent" type="number" min={0} max={100} step={1} value={form.discountPercent} onChange={change} required disabled={!canSubmit} />
                </label>
                <div className="form-actions">
                    <button type="submit" disabled={pending || !canSubmit}>{editing ? 'Save changes' : 'Add screening'}</button>
                    {editing && <button type="button" className="secondary" onClick={reset} disabled={pending}>Cancel</button>}
                </div>
            </form>
            {actionError && <p className="error">{actionError}</p>}
            {error && <p className="error">{error}</p>}
            {screenings.length === 0 ? (
                <p className="empty">No screenings yet.</p>
            ) : (
                <div className="table-wrap">
                    <table>
                        <thead>
                            <tr><th>#</th><th>Movie</th><th>Hall</th><th>Starts at (Kyiv)</th><th>Discount</th><th></th></tr>
                        </thead>
                        <tbody>
                            {screenings.map(screening => (
                                <tr key={screening.id}>
                                    <td>{screening.id}</td>
                                    <td>{screening.movie.title}</td>
                                    <td>{screening.hall.name}</td>
                                    <td>{formatDateTime(screening.startsAt)}</td>
                                    <td>{screening.discountPercent}%</td>
                                    <td>
                                        <div className="actions">
                                            <button type="button" className="small secondary" onClick={() => edit(screening)} disabled={pending}>Edit</button>
                                            <button type="button" className="small secondary" onClick={() => remove(screening)} disabled={pending}>Delete</button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
