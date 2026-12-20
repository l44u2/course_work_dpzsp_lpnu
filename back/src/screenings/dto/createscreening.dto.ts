import { IsInt, IsISO8601, Max, Min, ValidateIf } from 'class-validator';

export class CreateScreeningDto {
    @IsInt() 
    @Min(1) 
    @Max(2147483647)
    movieId!: number;

    @IsInt() 
    @Min(1) 
    @Max(2147483647)
    hallId!: number;

    @IsISO8601({ strict: true })
    startsAt!: string;

    @ValidateIf((_, value) => value !== undefined)
    @IsInt() @Min(0) @Max(100)
    discountPercent?: number;
}
