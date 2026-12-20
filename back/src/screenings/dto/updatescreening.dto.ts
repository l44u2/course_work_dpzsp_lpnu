import { PartialType } from '@nestjs/mapped-types';
import { CreateScreeningDto } from './createscreening.dto.js';

export class UpdateScreeningDto extends PartialType(CreateScreeningDto, { skipNullProperties: false }) {}
