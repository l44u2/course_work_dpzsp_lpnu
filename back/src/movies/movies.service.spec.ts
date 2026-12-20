import { Test, TestingModule } from '@nestjs/testing';
import { MoviesService } from './movies.service.js';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Movie } from './entities/movie.entity.js';

describe('MoviesService', () => {
  let service: MoviesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [MoviesService, { provide: getRepositoryToken(Movie), useValue: {} }],
    }).compile();

    service = module.get<MoviesService>(MoviesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
