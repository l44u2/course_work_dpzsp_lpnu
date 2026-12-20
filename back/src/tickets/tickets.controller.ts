import { Controller, Get, Param, ParseIntPipe, Req, UseGuards } from '@nestjs/common';
import { TicketsService } from './tickets.service.js';
import { TicketSummaryCreator, TicketDetailsCreator } from './ticket.creator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import type { User } from '../users/entities/user.entity.js';

@Controller('tickets')
@UseGuards(JwtAuthGuard)
export class TicketsController {
    constructor(private readonly ticketsService: TicketsService) {}

    private readonly summaryCreator = new TicketSummaryCreator();
    private readonly detailsCreator = new TicketDetailsCreator();

    @Get('me')
    async FindUserTickets(@Req() req: { user: User }) {
        const tickets = await this.ticketsService.findUserTickets(req.user.id);
        return tickets.map(ticket => this.summaryCreator.createTicket(ticket));
    }

    @Get(':id')
    async FindTicket(@Param('id', ParseIntPipe) id: number, @Req() req: { user: User }) {
        const ticket = await this.ticketsService.findTicket(id, req.user);
        return this.detailsCreator.createTicket(ticket);
    }
}
