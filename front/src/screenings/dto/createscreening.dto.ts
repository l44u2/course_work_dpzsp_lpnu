export interface CreateScreeningDto {
    movieId: number;
    hallId: number;
    startsAt: string;
    discountPercent?: number;
}
