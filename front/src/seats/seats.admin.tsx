import { useState, type ChangeEvent, type FormEvent } from 'react';
import { seatsService } from './seats.service.ts';
import type { Seat } from './entities/seat.entity.ts';
import type { SeatCategory } from './entities/seat-category.entity.ts';
import { hallsService } from '../halls/halls.service.ts';
import { useAction } from '../common/use-action.ts';
import { useLoad } from '../common/use-load.ts';
import { RequestState } from '../common/request-state.tsx';
import { formatMoney } from '../common/format.ts';

const emptyForm = { hallId: '', categoryId: '', rowNo: '', seatNo: '' };

export function SeatsAdmin() {
    const { data, error, loading, reload } = useLoad(
        () => Promise.all([seatsService.FindAllSeats(), seatsService.FindCategories(), hallsService.FindAllHalls()]),
    );
    const { pending, error: actionError, run } = useAction();
    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [hallFilter, setHallFilter] = useState('');

    function change(event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
        setForm({ ...form, [event.target.name]: event.target.value });
    }

    function edit(seat: Seat) {
        setEditingId(seat.id);
        setForm({
            hallId: String(seat.hallId),
            categoryId: String(seat.category.id),
            rowNo: String(seat.rowNo),
            seatNo: String(seat.seatNo),
        });
    }

    function reset() {
        setEditingId(null);
        setForm(emptyForm);
    }

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const dto = {
            hallId: Number(form.hallId),
            categoryId: Number(form.categoryId),
            rowNo: Number(form.rowNo),
            seatNo: Number(form.seatNo),
        };
        const saved = await run(async () => {
            if (editingId)
                await seatsService.updateSeat(editingId, dto);
            else
                await seatsService.createSeat(dto);
            await reload();
        });
        if (saved)
            reset();
    }

    async function remove(seat: Seat, hallName: string) {
        if (!window.confirm(`Delete seat Row ${seat.rowNo}, Seat ${seat.seatNo} in ${hallName}?`))
            return;
        await run(async () => {
            await seatsService.deleteSeat(seat.id);
            if (editingId === seat.id)
                reset();
            await reload();
        });
    }

    async function saveCategoryPrice(categoryId: number, price: number) {
        await run(async () => {
            await seatsService.updateCategory(categoryId, { price });
            await reload();
        });
    }

    if (!data)
        return <RequestState loading={loading} error={error} />;

    const [seats, categories, halls] = data;
    const hallNames = new Map(halls.map(hall => [hall.id, hall.name]));
    const filteredSeats = hallFilter ? seats.filter(seat => seat.hallId === Number(hallFilter)) : seats;
    const canSubmit = halls.length > 0 && categories.length > 0;

    return (
        <div className="stack">
            <div>
                <h2>Seat categories</h2>
                <p className="muted small">Enter prices in kopiykas (100 kopiykas = 1.00 UAH).</p>
                {categories.length === 0 ? (
                    <p className="empty">No seat categories found.</p>
                ) : (
                    <div className="table-wrap">
                        <table>
                            <thead>
                                <tr><th>Category</th><th>Current price</th><th>Price (kopiykas)</th><th></th></tr>
                            </thead>
                            <tbody>
                                {categories.map(category => (
                                    <CategoryPriceRow key={`${category.id}-${category.price}`} category={category} pending={pending} onSave={saveCategoryPrice} />
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            <div>
                <h2>{editingId ? `Edit seat #${editingId}` : 'Add seat'}</h2>
                {!canSubmit && <p className="notice">Add halls and categories before creating seats.</p>}
                <form className="form" onSubmit={submit}>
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
                        Category
                        <select name="categoryId" value={form.categoryId} onChange={change} required disabled={!canSubmit}>
                            <option value="">Select category</option>
                            {categories.map(category => (
                                <option key={category.id} value={category.id}>{category.name} ({formatMoney(category.price)})</option>
                            ))}
                        </select>
                    </label>
                    <label>
                        Row
                        <input name="rowNo" type="number" min={1} step={1} value={form.rowNo} onChange={change} required disabled={!canSubmit} />
                    </label>
                    <label>
                        Seat
                        <input name="seatNo" type="number" min={1} step={1} value={form.seatNo} onChange={change} required disabled={!canSubmit} />
                    </label>
                    <div className="form-actions">
                        <button type="submit" disabled={pending || !canSubmit}>{editingId ? 'Save changes' : 'Add seat'}</button>
                        {editingId && <button type="button" className="secondary" onClick={reset} disabled={pending}>Cancel</button>}
                    </div>
                </form>
                {actionError && <p className="error">{actionError}</p>}
                {error && <p className="error">{error}</p>}
                <div className="toolbar">
                    <h3>Seats ({filteredSeats.length})</h3>
                    <label>
                        Hall filter
                        <select value={hallFilter} onChange={event => setHallFilter(event.target.value)}>
                            <option value="">All halls</option>
                            {halls.map(hall => (
                                <option key={hall.id} value={hall.id}>{hall.name}</option>
                            ))}
                        </select>
                    </label>
                </div>
                {filteredSeats.length === 0 ? (
                    <p className="empty">No seats found.</p>
                ) : (
                    <div className="table-wrap">
                        <table>
                            <thead>
                                <tr><th>#</th><th>Hall</th><th>Row</th><th>Seat</th><th>Category</th><th>Price</th><th></th></tr>
                            </thead>
                            <tbody>
                                {filteredSeats.map(seat => {
                                    const hallName = hallNames.get(seat.hallId) ?? `Hall #${seat.hallId}`;
                                    return (
                                        <tr key={seat.id}>
                                            <td>{seat.id}</td>
                                            <td>{hallName}</td>
                                            <td>{seat.rowNo}</td>
                                            <td>{seat.seatNo}</td>
                                            <td className="capitalize">{seat.category.name}</td>
                                            <td>{formatMoney(seat.category.price)}</td>
                                            <td>
                                                <div className="actions">
                                                    <button type="button" className="small secondary" onClick={() => edit(seat)} disabled={pending}>Edit</button>
                                                    <button type="button" className="small secondary" onClick={() => remove(seat, hallName)} disabled={pending}>Delete</button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

function CategoryPriceRow({ category, pending, onSave }: { category: SeatCategory; pending: boolean; onSave(id: number, price: number): Promise<void> }) {
    const [price, setPrice] = useState(String(category.price));

    const parsed = Number(price);
    const valid = Number.isInteger(parsed) && parsed > 0;
    const unchanged = parsed === category.price;

    return (
        <tr>
            <td className="capitalize">{category.name}</td>
            <td>{formatMoney(category.price)}</td>
            <td>
                <div className="inline-field">
                    <input
                        type="number"
                        min={1}
                        step={1}
                        aria-label={`${category.name} price in kopiykas`}
                        value={price}
                        onChange={event => setPrice(event.target.value)}
                    />
                    {valid && <span className="muted small">{formatMoney(parsed)}</span>}
                </div>
            </td>
            <td>
                <button type="button" className="small" disabled={pending || !valid || unchanged} onClick={() => onSave(category.id, parsed)}>
                    Save
                </button>
            </td>
        </tr>
    );
}
