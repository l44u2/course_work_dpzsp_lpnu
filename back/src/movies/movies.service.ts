import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { Movie } from './entities/movie.entity.js';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateMovieDto } from './dto/createmovie.dto.js';
import { UpdateMovieDto } from './dto/updatemovie.dto.js';


@Injectable()
export class MoviesService {
  constructor(
    @InjectRepository(Movie)
    private readonly moviesRepository: Repository<Movie>,
  ) {}

    FindAllMovies(): Promise<Movie[]> {
        return this.moviesRepository.find();
    }

    async FindMovie(id: number): Promise<Movie> {
        const movie = await this.moviesRepository.findOne({ where: { id } });
        if (!movie) {
            throw new NotFoundException('Movie not found');
        }
        return movie;
    }

    async createMovie(dto: CreateMovieDto): Promise<Movie> {
        const movie = this.moviesRepository.create(dto);
        return this.moviesRepository.save(movie);
    }

    async updateMovie(id: number, dto: UpdateMovieDto): Promise<Movie>{
        const movie = await this.FindMovie(id);
        Object.assign(movie, dto);
        return this.moviesRepository.save(movie);
    }

    async deleteMovie(id: number): Promise<void> {
        const movie = await this.FindMovie(id);
        await this.moviesRepository.remove(movie);
    }
}
