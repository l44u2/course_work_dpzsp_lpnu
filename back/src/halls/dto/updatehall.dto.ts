import { PartialType } from '@nestjs/mapped-types';
import { CreateHallDto } from './createhall.dto.js';

export class UpdateHallDto extends PartialType(CreateHallDto, { skipNullProperties: false }) {}