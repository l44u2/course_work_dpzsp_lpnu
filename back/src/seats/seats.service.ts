import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, QueryFailedError } from 'typeorm';
import { Seat } from './entities/seat.entity.js';
import { SeatCategory } from './entities/seat-category.entity.js';
import { Hall } from '../halls/entities/hall.entity.js';
import { CreateSeatDto } from './dto/createseat.dto.js';
import { UpdateSeatDto } from './dto/updateseat.dto.js';
import { UpdateSeatCategoryDto } from './dto/updateseatcategory.dto.js';

@Injectable()
export class SeatsService {
    constructor(
        @InjectRepository(Seat) private readonly seatsRepository: Repository<Seat>,
        @InjectRepository(SeatCategory) private readonly categoriesRepository: Repository<SeatCategory>,
        @InjectRepository(Hall) private readonly hallsRepository: Repository<Hall>,
    ) {}

    FindAllSeats(): Promise<Seat[]> {
        return this.seatsRepository.find({ relations: { category: true }, order: { hallId: 'ASC', rowNo: 'ASC', seatNo: 'ASC' } });
    }

    FindCategories(): Promise<SeatCategory[]> {
        return this.categoriesRepository.find();
    }

    async FindSeat(id: number): Promise<Seat> {
        const seat = await this.seatsRepository.findOne({ where: { id }, relations: { category: true } });
        if (!seat) 
            throw new NotFoundException('Seat not found');
        return seat;
    }

    async FindSeatsByHall(hallId: number): Promise<Seat[]> {
        await this.checkHall(hallId);
        return this.seatsRepository.find({ where: { hallId }, relations: { category: true }, order: { rowNo: 'ASC', seatNo: 'ASC' } });
    }

    async createSeat(dto: CreateSeatDto): Promise<Seat> {
        await this.checkHall(dto.hallId);
        const category = await this.findCategory(dto.categoryId);
        const seat = this.seatsRepository.create({ hallId: dto.hallId, rowNo: dto.rowNo, seatNo: dto.seatNo, category });
        return this.saveSeat(seat);
    }

    async updateSeat(id: number, dto: UpdateSeatDto): Promise<Seat> {
        const seat = await this.FindSeat(id);
        const { categoryId, ...fields } = dto;
        if (fields.hallId !== undefined) 
            await this.checkHall(fields.hallId);
        if (categoryId !== undefined) 
            seat.category = await this.findCategory(categoryId);
        Object.assign(seat, fields);
        return this.saveSeat(seat);
    }

    async updateCategory(id: number, dto: UpdateSeatCategoryDto): Promise<SeatCategory> {
        const category = await this.findCategory(id);
        category.price = dto.price;
        return this.categoriesRepository.save(category);
    }

    async deleteSeat(id: number): Promise<void> {
        const seat = await this.FindSeat(id);
        try {
            await this.seatsRepository.remove(seat);
        } catch (error) {
            if (error instanceof QueryFailedError && (error.driverError as { code?: string }).code === '23503') {
                throw new ConflictException('Cannot delete a referenced seat');
            }
            throw error;
        }
    }

    private async checkHall(id: number): Promise<void> {
        const hall = await this.hallsRepository.findOne({ where: { id } });
        if (!hall) 
            throw new NotFoundException('Hall not found');
    }

    private async findCategory(id: number): Promise<SeatCategory> {
        const category = await this.categoriesRepository.findOne({ where: { id } });
        if (!category) 
            throw new NotFoundException('Seat category not found');
        return category;
    }

    private async saveSeat(seat: Seat): Promise<Seat> {
        try {
            return await this.seatsRepository.save(seat);
        } catch (error) {
            if (error instanceof QueryFailedError && (error.driverError as { code?: string }).code === '23505') {
                throw new ConflictException('Seat already exists in this hall at that row and number');
            }
            throw error;
        }
    }
}