import { PartialType } from '@nestjs/mapped-types';
import { CreateSeatDto } from './createseat.dto.js';

export class UpdateSeatDto extends PartialType(CreateSeatDto, { skipNullProperties: false }) {}