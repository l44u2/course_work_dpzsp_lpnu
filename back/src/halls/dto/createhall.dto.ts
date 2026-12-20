import { IsString, IsNotEmpty, MaxLength, Matches } from 'class-validator';

export class CreateHallDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(255)
    @Matches(/\S/)
    name: string;
}