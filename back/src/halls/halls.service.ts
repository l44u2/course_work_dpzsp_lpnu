import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, QueryFailedError } from 'typeorm';
import { Hall } from './entities/hall.entity.js';
import { CreateHallDto } from './dto/createhall.dto.js';
import { UpdateHallDto } from './dto/updatehall.dto.js';
import { Seat } from '../seats/entities/seat.entity.js';

@Injectable()
export class HallsService {
    constructor(@InjectRepository(Hall) private readonly hallsRepository: Repository<Hall>, @InjectRepository(Seat) private readonly seatsRepository: Repository<Seat>) {}
    FindAllHalls(): Promise<Hall[]> {
        return this.hallsRepository.find();
    }
    async FindHall(id: number): Promise<Hall> {
        const hall = await this.hallsRepository.findOne({ where: { id } });
        if (!hall) 
            throw new NotFoundException('Hall not found');
        return hall;
    }

    async FindHallSeats(hallId: number): Promise<Seat[]> {
        await this.FindHall(hallId);
        return this.seatsRepository.find({ where: { hallId }, relations: { category: true }, order: { rowNo: 'ASC', seatNo: 'ASC'}});
    }
    async createHall(dto: CreateHallDto): Promise<Hall> {
        const hall = this.hallsRepository.create({ name: dto.name.trim() });
        return this.saveHall(hall);
    }

    async updateHall(id: number, dto: UpdateHallDto): Promise<Hall> {
        const hall = await this.FindHall(id);
        if (dto.name !== undefined) 
            hall.name = dto.name.trim();
        return this.saveHall(hall);
    }

    async deleteHall(id: number): Promise<void> {
        const hall = await this.FindHall(id);
        try {
            await this.hallsRepository.remove(hall);
        } catch (error) {
            if (error instanceof QueryFailedError && (error.driverError as { code?: string }).code === '23503') {
                throw new ConflictException('Cannot delete a hall with screenings or seats');
            }
            throw error;
        }
    }

    private async saveHall(hall: Hall): Promise<Hall> {
        try {
            return await this.hallsRepository.save(hall);
        } catch (error) {
            if (error instanceof QueryFailedError && (error.driverError as { code?: string }).code === '23505') {
                throw new ConflictException('Hall name already exists');
            }
            throw error;
        }
    }
}