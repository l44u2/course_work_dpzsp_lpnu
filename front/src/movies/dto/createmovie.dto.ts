export interface CreateMovieDto {
    title: string;
    description: string;
    genre: string;
    durationMin: number;
    posterUrl?: string | null;
    ageRestriction?: number;
}
