import {
  Check,
  Column,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { Seat } from './seat.entity.js';

export enum CategoryName {
  STANDARD = 'standard',
  VIP = 'vip',
  BALCONY = 'balcony',
}

@Entity('seat_categories')
@Check('price > 0')
export class SeatCategory {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'enum', enum: CategoryName, unique: true })
  name!: CategoryName;

  @Column()
  price!: number;

  @OneToMany(() => Seat, (s) => s.category)
  seats!: Relation<Seat[]>;
}
