import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { Ticket } from './entities/ticket.entity.js';
import { ReservedSeat } from '../reservations/entities/reserved-seat.entity.js';
import { User, UserRole } from '../users/entities/user.entity.js';

@Injectable()
export class TicketsService {
    constructor(@InjectRepository(Ticket) private readonly ticketsRepository: Repository<Ticket>) {}

    private readonly relations = {screening: { movie: true, hall: true }, seat: { category: true }};

    async generateTickets(manager: EntityManager, reservedSeats: ReservedSeat[]): Promise<Ticket[]> {
        const tickets = reservedSeats.map(reservedSeat => manager.create(Ticket, {reservedSeat: { id: reservedSeat.id }}));
        return manager.save(tickets);
    }

    async findUserTickets(userId: number): Promise<Ticket[]> {
        return this.ticketsRepository.find({where: { reservedSeat: { reservation: { user: { id: userId } } } }, relations: { reservedSeat: this.relations }, order: { purchasedAt: 'DESC', id: 'DESC' }});
    }

    async findTicket(id: number, user: User): Promise<Ticket> {
        const where = user.role === UserRole.ADMIN ? { id } : { id, reservedSeat: { reservation: { user: { id: user.id } } } };
        const ticket = await this.ticketsRepository.findOne({where, relations: { reservedSeat: this.relations }});
        if (ticket)
            return ticket;
        if (await this.ticketsRepository.existsBy({ id }))
            throw new ForbiddenException('Access denied');
        throw new NotFoundException('Ticket not found');
    }
}
