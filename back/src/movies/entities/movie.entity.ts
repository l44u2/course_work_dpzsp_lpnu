import {
  Check,
  Column,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { Screening } from '../../screenings/entities/screening.entity.js';

@Entity('movies')
@Check('duration_min > 0')
@Check('age_restriction >= 0')
export class Movie {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  title!: string;

  @Column({ type: 'text' })
  description!: string;

  @Column()
  genre!: string;

  @Column({ name: 'duration_min' })
  durationMin!: number;

  @Column({ name: 'poster_url', type: 'text', nullable: true })
  posterUrl!: string | null;

  @Column({ name: 'age_restriction', default: 0 })
  ageRestriction!: number;

  @OneToMany(() => Screening, (s) => s.movie)
  screenings!: Relation<Screening[]>;
}
