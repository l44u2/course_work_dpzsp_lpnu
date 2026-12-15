import {
  Check,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  Unique,
  type Relation,
} from 'typeorm';
import { Hall } from '../../halls/entities/hall.entity.js';
import { Movie } from '../../movies/entities/movie.entity.js';
import { Reservation } from '../../reservations/entities/reservation.entity.js';

@Entity('screenings')
@Unique(['id', 'hallId'])
@Unique(['hallId', 'startsAt'])
@Check('discount_pct BETWEEN 0 AND 100')
export class Screening {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(() => Movie, (m) => m.screenings, { nullable: false })
  @JoinColumn({ name: 'movie_id' })
  movie!: Relation<Movie>;

  @Column({ name: 'hall_id' })
  hallId!: number;

  @ManyToOne(() => Hall, (h) => h.screenings, { nullable: false })
  @JoinColumn({ name: 'hall_id' })
  hall!: Relation<Hall>;

  @Column({ name: 'starts_at', type: 'timestamptz' })
  startsAt!: Date;

  @Column({ name: 'discount_pct', default: 0 })
  discountPercent!: number;

  @OneToMany(() => Reservation, (r) => r.screening)
  reservations!: Relation<Reservation[]>;
}
