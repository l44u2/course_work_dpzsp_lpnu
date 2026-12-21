import type { Movie } from '../../movies/entities/movie.entity.ts';
import type { Hall } from '../../halls/entities/hall.entity.ts';

export interface Screening {
    id: number;
    hallId: number;
    startsAt: string;
    discountPercent: number;
    movie: Movie;
    hall: Hall;
}
