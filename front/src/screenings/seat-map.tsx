import type { ScreeningSeat } from './entities/screening-seat.entity.ts';
import { formatMoney } from '../common/format.ts';

interface SeatMapProps {
    seats: ScreeningSeat[];
    selectedIds: number[];
    disabled: boolean;
    onToggle(seatId: number): void;
}

export function SeatMap({ seats, selectedIds, disabled, onToggle }: SeatMapProps) {
    return (
        <div className="seat-map">
            <div className="screen">Screen</div>
            <div className="seat-rows" tabIndex={0} role="region" aria-label="Seats by row">
                {groupByRow(seats).map(([rowNo, rowSeats]) => (
                    <div className="seat-row" key={rowNo}>
                        <span className="row-label">R{rowNo}</span>
                        {rowSeats.map(seat => {
                            const selected = seat.available && selectedIds.includes(seat.id);
                            return (
                                <button
                                    key={seat.id}
                                    type="button"
                                    className={`seat seat-${seat.category.name}${!seat.available ? ' occupied' : ''}${selected ? ' selected' : ''}`}
                                    disabled={disabled || !seat.available}
                                    aria-pressed={selected}
                                    aria-label={`Row ${seat.rowNo}, seat ${seat.seatNo}, ${seat.category.name}, ${formatMoney(seat.category.price)}${seat.available ? '' : ', occupied'}`}
                                    title={`Row ${seat.rowNo}, seat ${seat.seatNo} · ${seat.category.name} · ${formatMoney(seat.category.price)}${seat.available ? '' : ' · occupied'}`}
                                    onClick={() => onToggle(seat.id)}
                                >
                                    {seat.seatNo}
                                </button>
                            );
                        })}
                        <span className="row-label">R{rowNo}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

export function SeatLegend({ seats }: { seats: ScreeningSeat[] }) {
    const categories = new Map(seats.map(seat => [seat.category.name, seat.category.price]));

    return (
        <div className="legend">
            {[...categories].map(([name, price]) => (
                <span key={name}><i className={`seat seat-${name}`} />{name === 'vip' ? 'VIP' : name} · {formatMoney(price)}</span>
            ))}
            <span><i className="seat selected" />Selected</span>
            <span><i className="seat occupied" />Occupied</span>
        </div>
    );
}

function groupByRow(seats: ScreeningSeat[]): [number, ScreeningSeat[]][] {
    const rows = new Map<number, ScreeningSeat[]>();
    for (const seat of seats)
        rows.set(seat.rowNo, [...(rows.get(seat.rowNo) ?? []), seat]);
    return [...rows.entries()]
        .sort(([a], [b]) => a - b)
        .map(([rowNo, rowSeats]) => [rowNo, rowSeats.sort((a, b) => a.seatNo - b.seatNo)]);
}
