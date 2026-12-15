import {
  Check,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
  type Relation,
} from 'typeorm';
import { Hall } from '../../halls/entities/hall.entity.js';
import { SeatCategory } from './seat-category.entity.js';

@Entity('seats')
@Unique(['hallId', 'rowNo', 'seatNo'])
@Unique(['id', 'hallId'])
@Check('row_no > 0 AND seat_no > 0')
export class Seat {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'hall_id' })
  hallId!: number;

  @ManyToOne(() => Hall, (h) => h.seats, { nullable: false })
  @JoinColumn({ name: 'hall_id' })
  hall!: Relation<Hall>;

  @ManyToOne(() => SeatCategory, (c) => c.seats, { nullable: false })
  @JoinColumn({ name: 'category_id' })
  category!: Relation<SeatCategory>;

  @Column({ name: 'row_no' })
  rowNo!: number;

  @Column({ name: 'seat_no' })
  seatNo!: number;
}
