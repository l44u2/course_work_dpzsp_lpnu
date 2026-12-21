import { useState, type FormEvent } from 'react';
import { hallsService } from './halls.service.ts';
import type { Hall } from './entities/hall.entity.ts';
import { useAction } from '../common/use-action.ts';
import { useLoad } from '../common/use-load.ts';
import { RequestState } from '../common/request-state.tsx';

export function HallsAdmin() {
    const { data: halls, error, loading, reload } = useLoad(() => hallsService.FindAllHalls());
    const { pending, error: actionError, run } = useAction();
    const [name, setName] = useState('');
    const [editingId, setEditingId] = useState<number | null>(null);

    function edit(hall: Hall) {
        setEditingId(hall.id);
        setName(hall.name);
    }

    function reset() {
        setEditingId(null);
        setName('');
    }

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const dto = { name: name.trim() };
        const saved = await run(async () => {
            if (editingId)
                await hallsService.updateHall(editingId, dto);
            else
                await hallsService.createHall(dto);
            await reload();
        });
        if (saved)
            reset();
    }

    async function remove(hall: Hall) {
        if (!window.confirm(`Delete "${hall.name}"? This cannot be undone.`))
            return;
        await run(async () => {
            await hallsService.deleteHall(hall.id);
            if (editingId === hall.id)
                reset();
            await reload();
        });
    }

    return (
        <div>
            <h2>{editingId ? `Edit hall #${editingId}` : 'Add hall'}</h2>
            <form className="form" onSubmit={submit}>
                <label>Name<input value={name} onChange={event => setName(event.target.value)} maxLength={255} pattern=".*\S.*" required /></label>
                <div className="form-actions">
                    <button type="submit" disabled={pending}>{editingId ? 'Save changes' : 'Add hall'}</button>
                    {editingId && <button type="button" className="secondary" onClick={reset} disabled={pending}>Cancel</button>}
                </div>
            </form>
            {actionError && <p className="error">{actionError}</p>}
            <RequestState loading={loading && !halls} error={error} />
            {halls && halls.length === 0 && <p className="empty">No halls yet.</p>}
            {halls && halls.length > 0 && (
                <div className="table-wrap">
                    <table>
                        <thead>
                            <tr><th>#</th><th>Name</th><th></th></tr>
                        </thead>
                        <tbody>
                            {halls.map(hall => (
                                <tr key={hall.id}>
                                    <td>{hall.id}</td>
                                    <td>{hall.name}</td>
                                    <td>
                                        <div className="actions">
                                            <button type="button" className="small secondary" onClick={() => edit(hall)} disabled={pending}>Edit</button>
                                            <button type="button" className="small secondary" onClick={() => remove(hall)} disabled={pending}>Delete</button>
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
