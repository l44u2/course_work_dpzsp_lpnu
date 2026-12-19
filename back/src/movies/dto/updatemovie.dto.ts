import { PartialType } from '@nestjs/mapped-types';
import { CreateMovieDto } from './createmovie.dto.js';

export class UpdateMovieDto extends PartialType(CreateMovieDto, {
  skipNullProperties: false,
}) {}