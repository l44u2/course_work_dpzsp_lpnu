export interface Movie {
    id: number;
    title: string;
    description: string;
    genre: string;
    durationMin: number;
    posterUrl: string | null;
    ageRestriction: number;
}
