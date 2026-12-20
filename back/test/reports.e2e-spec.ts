import { randomUUID } from 'node:crypto';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { AuthModule } from '../src/auth/auth.module.js';
import { HallsModule } from '../src/halls/halls.module.js';
import { MoviesModule } from '../src/movies/movies.module.js';
import { PaymentsModule } from '../src/payments/payments.module.js';
import { ReportsModule } from '../src/reports/reports.module.js';
import { ReservationsModule } from '../src/reservations/reservations.module.js';
import { ScreeningsModule } from '../src/screenings/screenings.module.js';
import { SeatsModule } from '../src/seats/seats.module.js';

const url = process.env.REPORTS_TEST_DATABASE_URL;

describe.skipIf(!url)('Admin reports (PostgreSQL)', () => {
    const schema = 'reports_' + randomUUID().replaceAll('-', '');
    let app: INestApplication;
    let db: DataSource;
    let admin: string;
    let customer: string;
    const day = 'from=2024-03-31&to=2024-03-31';
    const report = (path: string) => request(app.getHttpServer()).get('/reports/' + path);
    const read = (path: string) => report(path).set('Authorization', admin);

    beforeAll(async () => {
        const module = await Test.createTestingModule({
            imports: [
                ConfigModule.forRoot({isGlobal: true, ignoreEnvFile: true, load: [() => ({ JWT_SECRET: randomUUID() })]}),
                TypeOrmModule.forRoot({
                    type: 'postgres', url, schema, autoLoadEntities: true, retryAttempts: 1,
                    extra: { options: '-c search_path=' + schema },
                }),
                AuthModule, HallsModule, MoviesModule, PaymentsModule, ReportsModule,
                ReservationsModule, ScreeningsModule, SeatsModule,
            ],
        }).compile();

        app = module.createNestApplication();
        app.useGlobalPipes(new ValidationPipe({whitelist: true, forbidNonWhitelisted: true, transform: true}));
        await app.init();
        db = app.get(DataSource);
        await db.query('CREATE SCHEMA ' + schema);
        await db.synchronize();
        await db.query(`
            INSERT INTO users(name, email, password_hash, role) VALUES
                ('Admin', 'admin@example.org', 'test', 'admin'), ('User', 'user@example.org', 'test', 'user');
            INSERT INTO movies(title, description, genre, duration_min) VALUES ('Film', 'Test', 'Drama', 90);
            INSERT INTO halls(name) VALUES ('Main'), ('Empty'), ('Small');
            INSERT INTO seat_categories(name, price) VALUES ('standard', 15000);
            INSERT INTO seats(hall_id, row_no, seat_no, category_id)
                SELECT 1, 1, n, 1 FROM generate_series(1,120) n;
            INSERT INTO seats(hall_id, row_no, seat_no, category_id)
                SELECT 3, 1, n, 1 FROM generate_series(1,3) n;
            INSERT INTO screenings(movie_id, hall_id, starts_at) VALUES
                (1,1,'2024-03-30 22:00:00Z'), (1,1,'2024-03-31 18:00:00Z'),
                (1,1,'2024-03-31 21:00:00Z'), (1,2,'2024-03-31 09:00:00Z'),
                (1,3,'2024-03-31 20:59:59.999999Z'), (1,3,'2024-03-30 21:59:59.999999Z');
            INSERT INTO reservations(user_id, screening_id, status) VALUES
                (2,1,'paid'), (2,2,'paid'), (2,5,'paid'), (2,1,'held'), (2,1,'cancelled');
            INSERT INTO reservation_seats(reservation_id, screening_id, seat_id, hall_id, base_price, discount_pct, final_price, released_at)
                VALUES (1,1,1,1,15000,10,13500,NULL), (3,5,121,3,15000,0,15000,NULL),
                       (4,1,2,1,15000,0,15000,NULL), (5,1,3,1,15000,0,15000,now());
            INSERT INTO reservation_seats(reservation_id, screening_id, seat_id, hall_id, base_price, discount_pct, final_price)
                SELECT 2,2,n,1,15000,0,15000 FROM generate_series(1,59) n;
            INSERT INTO tickets(reservation_seat_id, purchased_at)
                SELECT id, CASE
                    WHEN screening_id = 1 THEN '2024-03-30 22:00:00Z'::timestamptz
                    WHEN screening_id = 5 THEN '2024-03-31 21:00:00Z'::timestamptz
                    WHEN seat_id = 1 THEN '2024-03-31 20:59:59.999999Z'::timestamptz
                    ELSE '2024-03-30 21:59:59.999999Z'::timestamptz END
                FROM reservation_seats WHERE reservation_id IN (1,2,3);
        `);

        const jwt = app.get(JwtService);
        admin = 'Bearer ' + jwt.sign({sub: 1});
        customer = 'Bearer ' + jwt.sign({sub: 2});
    }, 20000);

    afterAll(async () => {
        try {
            if (db?.isInitialized)
                await db.query('DROP SCHEMA IF EXISTS ' + schema + ' CASCADE');
        } finally {
            await app?.close();
        }
    });

    it.each(['tickets?' + day, 'occupancy?' + day, 'revenue'])('protects %s', async path => {
        await report(path).expect(401);
        await report(path).set('Authorization', customer).expect(403);
        await read(path).expect(200);
    });

    it.each(['tickets', 'occupancy'])('validates both dates for %s', async path => {
        await read(path).expect(400);
        await read(path + '?from=2024-02-30&to=2024-03-01').expect(400);
        await read(path + '?from=2024-03-02&to=2024-03-01').expect(400);
    });

    it('uses the two Kyiv midnights around the 23-hour day for ticket purchases', async () => {
        await read('tickets?' + day).expect(200, {from: '2024-03-31', to: '2024-03-31', ticketsSold: 2});
        await read('tickets?from=2024-03-30&to=2024-04-01').expect(200, {from: '2024-03-30', to: '2024-04-01', ticketsSold: 61});
    });

    it('sums issued tickets at their stored price and includes unsold screenings', async () => {
        const { body } = await read('revenue').expect(200);
        expect(body).toHaveLength(6);
        expect(body).toContainEqual({screeningId: 1, movie: 'Film', hall: 'Main', startsAt: '2024-03-30T22:00:00.000Z', ticketsSold: 1, revenue: 13500});
        expect(body).toContainEqual(expect.objectContaining({screeningId: 2, ticketsSold: 59, revenue: 885000}));
        expect(body).toContainEqual(expect.objectContaining({screeningId: 3, ticketsSold: 0, revenue: 0}));
    });

    it('counts capacity once per screening and rounds non-integer percentages', async () => {
        await read('occupancy?' + day).expect(200, [
            {date: '2024-03-31', hallId: 1, hall: 'Main', ticketsSold: 60, capacity: 240, occupancyPercent: 25},
            {date: '2024-03-31', hallId: 2, hall: 'Empty', ticketsSold: 0, capacity: 0, occupancyPercent: 0},
            {date: '2024-03-31', hallId: 3, hall: 'Small', ticketsSold: 1, capacity: 3, occupancyPercent: 33.33},
        ]);
        await read('occupancy?from=2024-04-01&to=2024-04-01').expect(200, [
            {date: '2024-04-01', hallId: 1, hall: 'Main', ticketsSold: 0, capacity: 120, occupancyPercent: 0},
        ]);
    });
});
