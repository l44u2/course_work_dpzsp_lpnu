import {IsString, IsNotEmpty, IsInt, IsOptional, IsUrl, Min, MaxLength, ValidateIf} from 'class-validator';

export class CreateMovieDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title!: string;

  @IsString()
  @IsNotEmpty()
  description!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  genre!: string;

  @IsInt()
  @Min(1)
  durationMin!: number;

  @IsOptional()
  @IsUrl()
  posterUrl?: string | null;

  @ValidateIf((_, value) => value !== undefined)
  @IsInt()
  @Min(0)
  ageRestriction?: number;
}