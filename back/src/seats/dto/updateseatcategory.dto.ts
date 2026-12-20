import { IsInt, Max, Min } from 'class-validator';

export class UpdateSeatCategoryDto {
    @IsInt() 
    @Min(1) 
    @Max(2147483647)
    price!: number;
}