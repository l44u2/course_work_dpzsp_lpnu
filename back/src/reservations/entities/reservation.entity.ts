import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  Unique,
  type Relation,
} from 'typeorm';
import { Payment } from '../../payments/entities/payment.entity.js';
import { ReservedSeat } from './reserved-seat.entity.js';
import { Screening } from '../../screenings/entities/screening.entity.js';
import { User } from '../../users/entities/user.entity.js';

export enum ReservationStatus {
  HELD = 'held',
  PAID = 'paid',
  CANCELLED = 'cancelled',
  EXPIRED = 'expired',
}

@Entity('reservations')
@Unique(['id', 'screeningId'])
@Check('expires_at > created_at')
@Index('idx_held_expiry', ['expiresAt'], { where: "status = 'held'" })
export class Reservation {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(() => User, (u) => u.reservations, { nullable: false })
  @JoinColumn({ name: 'user_id' })
  user!: Relation<User>;

  @Column({ name: 'screening_id' })
  screeningId!: number;

  @ManyToOne(() => Screening, (s) => s.reservations, { nullable: false })
  @JoinColumn({ name: 'screening_id' })
  screening!: Relation<Screening>;

  @Column({
    type: 'enum',
    enum: ReservationStatus,
    default: ReservationStatus.HELD,
  })
  status!: ReservationStatus;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @Column({
    name: 'expires_at',
    type: 'timestamptz',
    default: () => '(now() + make_interval(mins => 10))',
  })
  expiresAt!: Date;

  @OneToMany(() => ReservedSeat, (rs) => rs.reservation)
  reservedSeats!: Relation<ReservedSeat[]>;

  @OneToMany(() => Payment, (p) => p.reservation)
  payments!: Relation<Payment[]>;
}
