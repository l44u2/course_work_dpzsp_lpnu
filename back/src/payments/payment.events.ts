import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { EventEmitter } from 'node:events';
import type { Payment } from './entities/payment.entity.js';

@Injectable()
export class PaymentEvents extends EventEmitter<{ confirmed: [Payment] }> {}

@Injectable()
export class PaymentConfirmationLogger implements OnModuleInit, OnModuleDestroy {
    constructor(private readonly events: PaymentEvents) {}

    private readonly logger = new Logger(PaymentConfirmationLogger.name);

    private readonly confirm = (payment: Payment) => {
        this.logger.log(`Payment ${payment.id} confirmed for reservation ${payment.reservationId}`);
    };

    onModuleInit() {
        this.events.on('confirmed', this.confirm);
    }

    onModuleDestroy() {
        this.events.off('confirmed', this.confirm);
    }
}
