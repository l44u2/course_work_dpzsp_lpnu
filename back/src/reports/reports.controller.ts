import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { AdminGuard } from '../auth/guards/admin.guard.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { ReportsService } from './reports.service.js';

@Controller('reports')
@UseGuards(JwtAuthGuard, AdminGuard)
export class ReportsController {
    constructor(private readonly reportsService: ReportsService) {}

    @Get('tickets')
    FindTicketsSold(@Query() range: { from: string, to: string }) {
        return this.reportsService.FindTicketsSold(range.from, range.to);
    }

    @Get('revenue')
    FindRevenue() {
        return this.reportsService.FindRevenue();
    }

    @Get('occupancy')
    FindOccupancy(@Query() range: { from: string, to: string }) {
        return this.reportsService.FindOccupancy(range.from, range.to);
    }
}
