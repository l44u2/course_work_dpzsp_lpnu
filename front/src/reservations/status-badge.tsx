import type { ReservationStatus } from './entities/reservation.entity.ts';

export function StatusBadge({ status }: { status: ReservationStatus }) {
    return <span className={`status status-${status}`}>{status}</span>;
}
