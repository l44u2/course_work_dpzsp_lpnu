import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, IsNull, MoreThan, QueryFailedError, Repository } from 'typeorm';
import { Screening } from './entities/screening.entity.js';
import { Movie } from '../movies/entities/movie.entity.js';
import { Hall } from '../halls/entities/hall.entity.js';
import { Seat } from '../seats/entities/seat.entity.js';
import { ReservedSeat } from '../reservations/entities/reserved-seat.entity.js';
import { Reservation, ReservationStatus } from '../reservations/entities/reservation.entity.js';
import { CreateScreeningDto } from './dto/createscreening.dto.js';
import { UpdateScreeningDto } from './dto/updatescreening.dto.js';

@Injectable()
export class ScreeningsService {
    constructor(
        @InjectRepository(Screening) private readonly screeningsRepository: Repository<Screening>,
        @InjectRepository(Movie) private readonly moviesRepository: Repository<Movie>,
        @InjectRepository(Hall) private readonly hallsRepository: Repository<Hall>,
        @InjectRepository(Seat) private readonly seatsRepository: Repository<Seat>,
        @InjectRepository(ReservedSeat) private readonly reservedSeatsRepository: Repository<ReservedSeat>,
    ) {}

    FindAllScreenings(): Promise<Screening[]> {
        return this.screeningsRepository.find({relations: { movie: true, hall: true }, order: { startsAt: 'ASC', id: 'ASC' }});
    }

    async findScreening(id: number): Promise<Screening> {
        const screening = await this.screeningsRepository.findOne({where: { id }, relations: { movie: true, hall: true }});
        if (!screening)
            throw new NotFoundException('Screening not found');
        return screening;
    }

    createScreening(dto: CreateScreeningDto): Promise<Screening> {
        return this.screeningsRepository.manager.transaction(manager => this.saveScreening(manager, dto));
    }

    updateScreening(id: number, dto: UpdateScreeningDto): Promise<Screening> {
        return this.screeningsRepository.manager.transaction(async manager => {
            const screening = await manager.findOne(Screening, {where: { id }, relations: { movie: true }, lock: { mode: 'pessimistic_write', tables: ['screenings'] }});
            if (!screening)
                throw new NotFoundException('Screening not found');

            const movieId = dto.movieId ?? screening.movie.id;
            const hallId = dto.hallId ?? screening.hallId;
            const startsAt = dto.startsAt ?? screening.startsAt.toISOString();
            const scheduleChanged = movieId !== screening.movie.id || hallId !== screening.hallId
                || new Date(startsAt).getTime() !== screening.startsAt.getTime();

            if (scheduleChanged && await manager.existsBy(Reservation, { screeningId: id }))
                throw new ConflictException('Cannot reschedule a screening with reservations');

            return this.saveScreening(manager, {
                movieId, hallId, startsAt,
                discountPercent: dto.discountPercent ?? screening.discountPercent,
            }, screening);
        });
    }

    async deleteScreening(id: number): Promise<void> {
        try {
            const result = await this.screeningsRepository.delete(id);
            if (!result.affected)
                throw new NotFoundException('Screening not found');
        } catch (error) {
            if (error instanceof QueryFailedError && (error.driverError as { code?: string }).code === '23503')
                throw new ConflictException('Cannot delete a screening with reservations');
            throw error;
        }
    }

    async getAvailableSeats(id: number) {
        const screening = await this.findScreening(id);
        const seats = await this.seatsRepository.find({where: { hallId: screening.hallId }, relations: { category: true }, order: { rowNo: 'ASC', seatNo: 'ASC' }});

        const reservedSeats = await this.reservedSeatsRepository.find({select: { seatId: true }, where: { screeningId: id, releasedAt: IsNull(), reservation: [{ status: ReservationStatus.PAID }, { status: ReservationStatus.HELD, expiresAt: MoreThan(new Date()) }]}});
        const reservedIds = new Set(reservedSeats.map(seat => seat.seatId));

        return seats.map(seat => ({
            id: seat.id,
            rowNo: seat.rowNo,
            seatNo: seat.seatNo,
            category: { name: seat.category.name, price: seat.category.price },
            available: !reservedIds.has(seat.id),
        }));
    }

    private async saveScreening(manager: EntityManager, dto: CreateScreeningDto, screening?: Screening): Promise<Screening> {
        const movie = await manager.withRepository(this.moviesRepository).findOne({where: { id: dto.movieId }, lock: { mode: 'pessimistic_read' }});
        if (!movie)
            throw new NotFoundException('Movie not found');

        const hall = await manager.withRepository(this.hallsRepository).findOne({where: { id: dto.hallId }, lock: { mode: 'pessimistic_write' }});
        if (!hall)
            throw new NotFoundException('Hall not found');

        const startsAt = new Date(dto.startsAt);
        if (!Number.isFinite(startsAt.getTime()) || startsAt.getTime() <= Date.now())
            throw new BadRequestException('Screening must start in the future');

        const endsAt = new Date(startsAt.getTime() + movie.durationMin * 60000);
        const screenings = manager.getRepository(Screening);
        const overlap = screenings.createQueryBuilder('screening').innerJoin('screening.movie', 'movie').where('screening.hallId = :hallId', { hallId: hall.id }).andWhere('screening.startsAt < :endsAt', { endsAt }).andWhere("screening.startsAt + movie.durationMin * INTERVAL '1 minute' > :startsAt", { startsAt });

        if (screening)
            overlap.andWhere('screening.id != :id', { id: screening.id });
        if (await overlap.getExists())
            throw new ConflictException('Another screening overlaps in this hall');

        const data = { movie, hall, hallId: hall.id, startsAt, discountPercent: dto.discountPercent ?? 0 };
        return screenings.save(screening ? Object.assign(screening, data) : screenings.create(data));
    }
}
