import { IsInt, Max, Min } from 'class-validator';

export class CreateSeatDto {
    @IsInt() 
    @Min(1) 
    @Max(2147483647)
    hallId: number;

    @IsInt() 
    @Min(1) 
    @Max(2147483647)
    categoryId: number;

    @IsInt() 
    @Min(1) 
    @Max(2147483647)
    rowNo: number;
    
    @IsInt() 
    @Min(1) 
    @Max(2147483647)
    seatNo: number;
}