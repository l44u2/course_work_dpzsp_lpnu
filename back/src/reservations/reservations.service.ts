import { Injectable, BadRequestException, NotFoundException, ConflictException, ForbiddenException } from '@nestjs/common';
import { DataSource, EntityManager, In, IsNull, LessThanOrEqual, QueryFailedError, type FindOptionsWhere } from 'typeorm';
import { Reservation, ReservationStatus } from './entities/reservation.entity.js';
import { ReservedSeat } from './entities/reserved-seat.entity.js';
import { Screening } from '../screenings/entities/screening.entity.js';
import { Seat } from '../seats/entities/seat.entity.js';
import { User, UserRole } from '../users/entities/user.entity.js';
import { CreateReservationDto } from './dto/createreservation.dto.js';
import { DiscountCalculator } from './strategies/discountcalculator.js';
import { ReservationLifecycle } from './states/reservation-lifecycle.js';

@Injectable()
export class ReservationsService {
    constructor(private readonly dataSource: DataSource, private readonly discountCalculator: DiscountCalculator) {}

    private readonly relations = {screening: { movie: true, hall: true }, reservedSeats: { seat: { category: true } }};

    async createReservation(user: User, dto: CreateReservationDto): Promise<Reservation> {
        try {
            return await this.dataSource.transaction(async manager => {
                const screening = await manager.findOne(Screening, {where: { id: dto.screeningId }, lock: { mode: 'pessimistic_write' }});
                if (!screening)
                    throw new NotFoundException('Screening not found');
                if (screening.startsAt <= new Date())
                    throw new BadRequestException('Screening has already started');

                await this.releaseExpiredReservations(manager, { screeningId: screening.id });

                const seats = await manager.find(Seat, {where: { id: In(dto.seatIds), hallId: screening.hallId }, relations: { category: true }, lock: { mode: 'pessimistic_read', tables: ['seats'] }});
                if (seats.length !== dto.seatIds.length)
                    throw new BadRequestException('Some seats do not exist or do not belong to the screening hall');

                const occupied = await manager.existsBy(ReservedSeat, {screeningId: screening.id, seatId: In(dto.seatIds), releasedAt: IsNull()});
                if (occupied)
                    throw new ConflictException('One or more seats are already reserved');

                const discountPercent = this.discountCalculator.calculateDiscount(user, screening);
                const reservation = manager.create(Reservation, {user: { id: user.id }, screeningId: screening.id});
                await manager.save(reservation);

                const reservedSeats = seats.map(seat => manager.create(ReservedSeat, {
                    reservationId: reservation.id,
                    screeningId: screening.id,
                    hallId: screening.hallId,
                    seatId: seat.id,
                    basePrice: seat.category.price,
                    discountPercent,
                    finalPrice: Math.round(seat.category.price * (100 - discountPercent) / 100),
                }));

                await manager.save(reservedSeats);
                return this.loadReservation(manager, reservation.id, user);
            });
        } catch (error) {
            if (error instanceof QueryFailedError) {
                const driverError = error.driverError as { code?: string, constraint?: string };
                if (driverError.code === '23505' && driverError.constraint === 'uq_active_screening_seat')
                    throw new ConflictException('One or more seats are already reserved');
            }
            throw error;
        }
    }

    async FindUserReservations(userId: number): Promise<Reservation[]> {
        return this.dataSource.transaction(async manager => {
            const where = { user: { id: userId } };
            await this.releaseExpiredReservations(manager, where);
            return manager.find(Reservation, {where, relations: this.relations, order: { createdAt: 'DESC', id: 'DESC' }});
        });
    }

    async FindReservation(id: number, user: User): Promise<Reservation> {
        return this.dataSource.transaction(async manager => {
            await this.releaseExpiredReservations(manager, { id });
            return this.loadReservation(manager, id, user);
        });
    }

    async cancelReservation(id: number, user: User): Promise<Reservation> {
        const result = await this.dataSource.transaction(async manager => {
            const reservation = await manager.findOne(Reservation, {where: { id }, relations: { user: true }, select: { user: { id: true } }, lock: { mode: 'pessimistic_write', tables: ['reservations'] }});
            this.checkAccess(reservation, user);

            const now = new Date();
            const expired = this.checkExpiration(reservation, now);
            if (!expired)
                new ReservationLifecycle(reservation).transition('cancel', now);

            await this.releaseSeats(manager, reservation, now);
            if (expired)
                return null;
            return this.loadReservation(manager, id, user);
        });

        if (!result)
            throw new ConflictException('Reservation has expired');
        return result;
    }

    private async loadReservation(manager: EntityManager, id: number, user: User): Promise<Reservation> {
        const reservation = await manager.findOne(Reservation, {where: { id }, relations: { ...this.relations, user: true }, select: { user: { id: true } }});
        this.checkAccess(reservation, user);
        return reservation;
    }

    private checkAccess(reservation: Reservation | null, user: User): asserts reservation is Reservation {
        if (!reservation)
            throw new NotFoundException('Reservation not found');
        if (reservation.user.id !== user.id && user.role !== UserRole.ADMIN)
            throw new ForbiddenException('Access denied');
    }

    private checkExpiration(reservation: Reservation, now: Date): boolean {
        if (reservation.status !== ReservationStatus.HELD || reservation.expiresAt > now)
            return false;
        new ReservationLifecycle(reservation).transition('expire', now);
        return true;
    }

    private async releaseExpiredReservations(manager: EntityManager, where: FindOptionsWhere<Reservation>): Promise<void> {
        const now = new Date();
        const expired = await manager.find(Reservation, {where: { ...where, status: ReservationStatus.HELD, expiresAt: LessThanOrEqual(now) }, order: { id: 'ASC' }, lock: { mode: 'pessimistic_write', tables: ['reservations'] }});
        for (const reservation of expired) {
            new ReservationLifecycle(reservation).transition('expire', now);
            await this.releaseSeats(manager, reservation, now);
        }
    }

    private async releaseSeats(manager: EntityManager, reservation: Reservation, now: Date): Promise<void> {
        await manager.update(Reservation, reservation.id, {status: reservation.status});
        await manager.update(ReservedSeat, {reservationId: reservation.id, releasedAt: IsNull()}, {releasedAt: now});
    }
}
