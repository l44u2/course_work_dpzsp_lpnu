import {
  Check,
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { Reservation } from './reservation.entity.js';
import { Screening } from '../../screenings/entities/screening.entity.js';
import { Seat } from '../../seats/entities/seat.entity.js';
import { Ticket } from '../../tickets/entities/ticket.entity.js';

@Entity('reservation_seats')
@Index('uq_active_screening_seat', ['screeningId', 'seatId'], {
  unique: true,
  where: 'released_at IS NULL',
})
@Check('base_price > 0 AND discount_pct BETWEEN 0 AND 100')
@Check('final_price BETWEEN 0 AND base_price')
export class ReservedSeat {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'reservation_id' })
  reservationId!: number;

  @Column({ name: 'screening_id' })
  screeningId!: number;

  @Column({ name: 'seat_id' })
  seatId!: number;

  @Column({ name: 'hall_id' })
  hallId!: number;

  // All three pairs must match, even if a request supplies unrelated IDs.
  @ManyToOne(() => Reservation, (r) => r.reservedSeats, { nullable: false })
  @JoinColumn([
    { name: 'reservation_id', referencedColumnName: 'id' },
    { name: 'screening_id', referencedColumnName: 'screeningId' },
  ])
  reservation!: Relation<Reservation>;

  @ManyToOne(() => Screening, { nullable: false })
  @JoinColumn([
    { name: 'screening_id', referencedColumnName: 'id' },
    { name: 'hall_id', referencedColumnName: 'hallId' },
  ])
  screening!: Relation<Screening>;

  @ManyToOne(() => Seat, { nullable: false })
  @JoinColumn([
    { name: 'seat_id', referencedColumnName: 'id' },
    { name: 'hall_id', referencedColumnName: 'hallId' },
  ])
  seat!: Relation<Seat>;

  @Column({ name: 'base_price' })
  basePrice!: number;

  @Column({ name: 'discount_pct' })
  discountPercent!: number;

  @Column({ name: 'final_price' })
  finalPrice!: number;

  @Column({ name: 'released_at', type: 'timestamptz', nullable: true })
  releasedAt!: Date | null;

  @OneToOne(() => Ticket, (t) => t.reservedSeat)
  ticket!: Relation<Ticket> | null;
}
