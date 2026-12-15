import {
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { ReservedSeat } from '../../reservations/entities/reserved-seat.entity.js';

@Entity('tickets')
@Index(['purchasedAt'])
export class Ticket {
  @PrimaryGeneratedColumn()
  id!: number;

  @OneToOne(() => ReservedSeat, (rs) => rs.ticket, { nullable: false })
  @JoinColumn({ name: 'reservation_seat_id' })
  reservedSeat!: Relation<ReservedSeat>;

  @CreateDateColumn({ name: 'purchased_at', type: 'timestamptz' })
  purchasedAt!: Date;
}
