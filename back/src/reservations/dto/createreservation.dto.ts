import { IsArray, ArrayNotEmpty, ArrayUnique, IsInt, Min, Max } from 'class-validator';

export class CreateReservationDto {
    @IsInt() @Min(1) @Max(2147483647)
    screeningId!: number;

    @IsArray()
    @ArrayNotEmpty()
    @ArrayUnique()
    @IsInt({ each: true })
    @Min(1, { each: true })
    @Max(2147483647, { each: true })
    seatIds!: number[];
}
