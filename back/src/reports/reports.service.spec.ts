import { BadRequestException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { ReportsService } from './reports.service.js';

describe('Report ranges', () => {
    const query = vi.fn().mockResolvedValue([{ ticketsSold: 0 }]);
    const service = new ReportsService(Object.assign(new DataSource({ type: 'postgres' }), { query }));

    it.each([
        [undefined, '2024-01-01'],
        ['2024-01-01', undefined],
        ['2023-02-29', '2023-03-01'],
        ['2024-04-31', '2024-05-02'],
        ['2024-01-02', '2024-01-01'],
        ['2024-1-01', '2024-01-01'],
        ['2024-01-01T00:00:00Z', '2024-01-02'],
        ['0000-01-01', '2024-01-02'],
    ])('rejects %s through %s before querying', async (from, to) => {
        query.mockClear();
        await expect(service.FindTicketsSold(from!, to!)).rejects.toThrow(BadRequestException);
        await expect(service.FindOccupancy(from!, to!)).rejects.toThrow(BadRequestException);
        expect(query).not.toHaveBeenCalled();
    });

    it('accepts a single leap day with no sales', async () => {
        const from = '2024-02-29';
        expect(await service.FindTicketsSold(from, from)).toEqual({from, to: from, ticketsSold: 0});
    });
});
