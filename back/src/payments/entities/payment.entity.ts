import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { Reservation } from '../../reservations/entities/reservation.entity.js';

export enum PaymentStatus {
  SUCCESS = 'success',
  FAILED = 'failed',
}

@Entity('payments')
@Check('amount >= 0')
@Index('uq_successful_payment', ['reservationId'], {
  unique: true,
  where: "status = 'success'",
})
export class Payment {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'reservation_id' })
  reservationId!: number;

  @ManyToOne(() => Reservation, (r) => r.payments, { nullable: false })
  @JoinColumn({ name: 'reservation_id' })
  reservation!: Relation<Reservation>;

  @Column()
  amount!: number;

  @Column({ type: 'enum', enum: PaymentStatus })
  status!: PaymentStatus;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
