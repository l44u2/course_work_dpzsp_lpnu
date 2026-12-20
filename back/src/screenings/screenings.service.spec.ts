import { Test, TestingModule } from '@nestjs/testing';
import { ScreeningsService } from './screenings.service.js';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Screening } from './entities/screening.entity.js';
import { Movie } from '../movies/entities/movie.entity.js';
import { Hall } from '../halls/entities/hall.entity.js';
import { Seat } from '../seats/entities/seat.entity.js';
import { ReservedSeat } from '../reservations/entities/reserved-seat.entity.js';

describe('ScreeningsService', () => {
  let service: ScreeningsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ScreeningsService,
        ...[Screening, Movie, Hall, Seat, ReservedSeat].map(entity => ({
          provide: getRepositoryToken(entity),
          useValue: {},
        })),
      ],
    }).compile();

    service = module.get<ScreeningsService>(ScreeningsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
