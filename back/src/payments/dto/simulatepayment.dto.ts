import { IsBoolean, ValidateIf } from 'class-validator';

export class SimulatePaymentDto {
    @ValidateIf((_, value) => value !== undefined)
    @IsBoolean()
    simulateFailure?: boolean;
}
