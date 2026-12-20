import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Payment } from './entities/payment.entity.js';
import { PaymentsService } from './payments.service.js';
import { PaymentsController } from './payments.controller.js';
import { TicketsModule } from '../tickets/tickets.module.js';
import { CheckoutFacade } from './checkout.facade.js';
import { PaymentEvents, PaymentConfirmationLogger } from './payment.events.js';

@Module({
  imports: [TypeOrmModule.forFeature([Payment]), TicketsModule],
  exports: [TypeOrmModule],
  providers: [PaymentsService, CheckoutFacade, PaymentEvents, PaymentConfirmationLogger],
  controllers: [PaymentsController],
})
export class PaymentsModule {}
