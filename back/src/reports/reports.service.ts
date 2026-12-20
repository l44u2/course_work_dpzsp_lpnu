import { BadRequestException, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

interface ScreeningRevenue {
    screeningId: number;
    movie: string;
    hall: string;
    startsAt: Date;
    ticketsSold: number;
    revenue: string;
}

export interface HallOccupancy {
    date: string;
    hallId: number;
    hall: string;
    ticketsSold: number;
    capacity: number;
    occupancyPercent: number;
}

@Injectable()
export class ReportsService {
    constructor(private readonly dataSource: DataSource) {}

    async FindTicketsSold(from: string, to: string) {
        this.validateRange(from, to);
        const [result] = await this.dataSource.query<{ ticketsSold: number }[]>(`
            SELECT COUNT(*)::int AS "ticketsSold"
            FROM tickets
            WHERE purchased_at >= ($1::date::timestamp AT TIME ZONE 'Europe/Kyiv')
              AND purchased_at < (($2::date + 1)::timestamp AT TIME ZONE 'Europe/Kyiv')
        `, [from, to]);

        return { from, to, ticketsSold: result.ticketsSold };
    }

    async FindRevenue() {
        const rows = await this.dataSource.query<ScreeningRevenue[]>(`
            WITH sales AS (
                SELECT rs.screening_id, COUNT(*) AS sold, SUM(rs.final_price) AS revenue
                FROM tickets t
                JOIN reservation_seats rs ON rs.id = t.reservation_seat_id
                GROUP BY rs.screening_id
            )
            SELECT s.id AS "screeningId", m.title AS movie, h.name AS hall, s.starts_at AS "startsAt",
                   COALESCE(sales.sold, 0)::int AS "ticketsSold", COALESCE(sales.revenue, 0) AS revenue
            FROM screenings s
            JOIN movies m ON m.id = s.movie_id
            JOIN halls h ON h.id = s.hall_id
            LEFT JOIN sales ON sales.screening_id = s.id
            ORDER BY s.starts_at, s.id
        `);

        return rows.map(row => ({ ...row, revenue: Number(row.revenue) }));
    }

    async FindOccupancy(from: string, to: string): Promise<HallOccupancy[]> {
        this.validateRange(from, to);
        return this.dataSource.query<HallOccupancy[]>(`
            WITH schedule AS (
                SELECT id, hall_id, (starts_at AT TIME ZONE 'Europe/Kyiv')::date AS day
                FROM screenings
                WHERE starts_at >= ($1::date::timestamp AT TIME ZONE 'Europe/Kyiv')
                  AND starts_at < (($2::date + 1)::timestamp AT TIME ZONE 'Europe/Kyiv')
            ), hall_sizes AS (
                SELECT hall_id, COUNT(*) AS seats
                FROM seats
                GROUP BY hall_id
            ), sales AS (
                SELECT rs.screening_id, COUNT(*) AS sold
                FROM tickets t
                JOIN reservation_seats rs ON rs.id = t.reservation_seat_id
                JOIN schedule s ON s.id = rs.screening_id
                GROUP BY rs.screening_id
            ), daily AS (
                SELECT s.day, s.hall_id, SUM(COALESCE(sales.sold, 0)) AS sold,
                       SUM(COALESCE(hall_sizes.seats, 0)) AS capacity
                FROM schedule s
                LEFT JOIN hall_sizes ON hall_sizes.hall_id = s.hall_id
                LEFT JOIN sales ON sales.screening_id = s.id
                GROUP BY s.day, s.hall_id
            )
            SELECT to_char(d.day, 'YYYY-MM-DD') AS date, h.id AS "hallId", h.name AS hall,
                   d.sold::int AS "ticketsSold", d.capacity::int AS capacity,
                   COALESCE(ROUND(100 * d.sold / NULLIF(d.capacity, 0), 2), 0)::float8 AS "occupancyPercent"
            FROM daily d
            JOIN halls h ON h.id = d.hall_id
            ORDER BY d.day, h.id
        `, [from, to]);
    }

    private validateRange(from: string, to: string) {
        for (const value of [from, to]) {
            if (typeof value !== 'string' || !/^(?!0000)\d{4}-\d{2}-\d{2}$/.test(value))
                throw new BadRequestException('Provide from and to as YYYY-MM-DD');

            const date = new Date(value + 'T00:00:00Z');
            if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value)
                throw new BadRequestException('Invalid calendar date');
        }
        if (from > to)
            throw new BadRequestException('from cannot be later than to');
    }
}
