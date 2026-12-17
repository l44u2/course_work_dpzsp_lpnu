import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  async create(name: string, email: string, passwordHash: string) {
    const user = this.usersRepository.create({
      name,
      email,
      passwordHash,
    });

    const savedUser = await this.usersRepository.save(user);

    return this.findById(savedUser.id);
  }

  findByEmail(email: string) {
    return this.usersRepository
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .where('user.email = :email', { email })
      .getOne();
  }

  findById(id: number) {
    return this.usersRepository.findOneBy({ id });
  }
}