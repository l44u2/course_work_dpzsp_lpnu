import { http } from '../common/http.ts';
import type { Movie } from './entities/movie.entity.ts';
import type { CreateMovieDto } from './dto/createmovie.dto.ts';
import type { UpdateMovieDto } from './dto/updatemovie.dto.ts';

export const moviesService = {
    FindAllMovies() {
        return http.get<Movie[]>('/movies');
    },

    createMovie(dto: CreateMovieDto) {
        return http.post<Movie>('/movies', dto);
    },

    updateMovie(id: number, dto: UpdateMovieDto) {
        return http.patch<Movie>(`/movies/${id}`, dto);
    },

    deleteMovie(id: number) {
        return http.delete(`/movies/${id}`);
    },
};
