import { useState, type ChangeEvent, type FormEvent } from 'react';
import { moviesService } from './movies.service.ts';
import type { Movie } from './entities/movie.entity.ts';
import type { CreateMovieDto } from './dto/createmovie.dto.ts';
import { useAction } from '../common/use-action.ts';
import { useLoad } from '../common/use-load.ts';
import { RequestState } from '../common/request-state.tsx';

const emptyForm = { title: '', genre: '', durationMin: '', ageRestriction: '0', posterUrl: '', description: '' };

type MovieForm = typeof emptyForm;

export function MoviesAdmin() {
    const { data: movies, error, loading, reload } = useLoad(() => moviesService.FindAllMovies());
    const { pending, error: actionError, run } = useAction();
    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState<number | null>(null);

    function change(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
        setForm({ ...form, [event.target.name]: event.target.value });
    }

    function edit(movie: Movie) {
        setEditingId(movie.id);
        setForm({
            title: movie.title,
            genre: movie.genre,
            durationMin: String(movie.durationMin),
            ageRestriction: String(movie.ageRestriction),
            posterUrl: movie.posterUrl ?? '',
            description: movie.description,
        });
    }

    function reset() {
        setEditingId(null);
        setForm(emptyForm);
    }

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const dto = toMovieDto(form);
        const saved = await run(async () => {
            if (editingId)
                await moviesService.updateMovie(editingId, dto);
            else
                await moviesService.createMovie(dto);
            await reload();
        });
        if (saved)
            reset();
    }

    async function remove(movie: Movie) {
        if (!window.confirm(`Delete "${movie.title}"? This cannot be undone.`))
            return;
        await run(async () => {
            await moviesService.deleteMovie(movie.id);
            if (editingId === movie.id)
                reset();
            await reload();
        });
    }

    return (
        <div>
            <h2>{editingId ? `Edit movie #${editingId}` : 'Add movie'}</h2>
            <form className="form" onSubmit={submit}>
                <label>Title<input name="title" value={form.title} onChange={change} maxLength={255} required /></label>
                <label>Genre<input name="genre" value={form.genre} onChange={change} maxLength={100} required /></label>
                <label>Duration (min)<input name="durationMin" type="number" min={1} step={1} value={form.durationMin} onChange={change} required /></label>
                <label>Age restriction<input name="ageRestriction" type="number" min={0} step={1} value={form.ageRestriction} onChange={change} required /></label>
                <label className="wide">Poster URL (optional)<input name="posterUrl" type="url" value={form.posterUrl} onChange={change} /></label>
                <label className="wide">Description<textarea name="description" value={form.description} onChange={change} required /></label>
                <div className="form-actions">
                    <button type="submit" disabled={pending}>{editingId ? 'Save changes' : 'Add movie'}</button>
                    {editingId && <button type="button" className="secondary" onClick={reset} disabled={pending}>Cancel</button>}
                </div>
            </form>
            {actionError && <p className="error">{actionError}</p>}
            <RequestState loading={loading && !movies} error={error} />
            {movies && movies.length === 0 && <p className="empty">No movies yet.</p>}
            {movies && movies.length > 0 && (
                <div className="table-wrap">
                    <table>
                        <thead>
                            <tr><th>#</th><th>Title</th><th>Genre</th><th>Duration</th><th>Age</th><th></th></tr>
                        </thead>
                        <tbody>
                            {movies.map(movie => (
                                <tr key={movie.id}>
                                    <td>{movie.id}</td>
                                    <td>{movie.title}</td>
                                    <td>{movie.genre}</td>
                                    <td>{movie.durationMin} min</td>
                                    <td>{movie.ageRestriction}+</td>
                                    <td>
                                        <div className="actions">
                                            <button type="button" className="small secondary" onClick={() => edit(movie)} disabled={pending}>Edit</button>
                                            <button type="button" className="small secondary" onClick={() => remove(movie)} disabled={pending}>Delete</button>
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

function toMovieDto(form: MovieForm): CreateMovieDto {
    return {
        title: form.title.trim(),
        genre: form.genre.trim(),
        description: form.description.trim(),
        durationMin: Number(form.durationMin),
        ageRestriction: Number(form.ageRestriction),
        posterUrl: form.posterUrl.trim() || null,
    };
}
