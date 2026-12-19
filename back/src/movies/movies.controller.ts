import { Controller, Param, ParseIntPipe, Patch } from '@nestjs/common';
import { Post, Get, Delete,  Body, Req, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { MoviesService } from './movies.service.js';
import { CreateMovieDto } from './dto/createmovie.dto.js';
import { UpdateMovieDto } from './dto/updatemovie.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { AdminGuard } from '../auth/guards/admin.guard.js';

@Controller('movies')
export class MoviesController {
    constructor(private readonly moviesService: MoviesService) {}

    @Get()
    FindAllMovies() {
        return this.moviesService.FindAllMovies();
    }

    @Get(':id')
    FindMovie(@Param('id', ParseIntPipe) id: number) {
        return this.moviesService.FindMovie(id);
    }

    @Post()
    @UseGuards(JwtAuthGuard, AdminGuard)
    createMovie(@Body() createMovieDto: CreateMovieDto) {
        return this.moviesService.createMovie(createMovieDto);
    }

    @Patch(':id')
    @UseGuards(JwtAuthGuard, AdminGuard)
    updateMovie(@Param('id', ParseIntPipe) id: number, @Body() updateMovieDto: UpdateMovieDto) {
        return this.moviesService.updateMovie(id, updateMovieDto);
    }

    @Delete(':id')
    @UseGuards(JwtAuthGuard, AdminGuard)
    @HttpCode(HttpStatus.NO_CONTENT)
    deleteMovie(@Param('id', ParseIntPipe) id: number) {
      return this.moviesService.deleteMovie(id);
    }
}
