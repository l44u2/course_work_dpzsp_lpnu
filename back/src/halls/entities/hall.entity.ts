import {
  Column,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { Screening } from '../../screenings/entities/screening.entity.js';
import { Seat } from '../../seats/entities/seat.entity.js';

@Entity('halls')
export class Hall {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ unique: true })
  name!: string;

  @OneToMany(() => Seat, (s) => s.hall)
  seats!: Relation<Seat[]>;

  @OneToMany(() => Screening, (s) => s.hall)
  screenings!: Relation<Screening[]>;
}
