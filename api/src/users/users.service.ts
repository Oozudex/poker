import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';

/**
 * Accès aux utilisateurs (le « UsersRepository » de la doc NestJS).
 * Les hash de mots de passe restent ici : seul findCredentials() les renvoie.
 */
@Injectable()
export class UsersService {
  constructor(@InjectRepository(User) private repo: Repository<User>) {}

  async create(
    username: string,
    { passwordHash }: { passwordHash: string },
  ): Promise<User> {
    const { id } = await this.repo.save(
      this.repo.create({ username, passwordHash }),
    );
    return this.repo.findOneByOrFail({ id });
  }

  findById(id: number): Promise<User | null> {
    return this.repo.findOneBy({ id });
  }

  findByUsername(username: string): Promise<User | null> {
    return this.repo.findOneBy({ username });
  }

  /** Pour la connexion par mot de passe uniquement. */
  async findCredentials(
    username: string,
  ): Promise<{ user: User; passwordHash: string } | null> {
    const row = await this.repo
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .where('user.username = :username', { username })
      .getOne();
    if (!row) {
      return null;
    }
    const { passwordHash, ...user } = row;
    return { user: user as User, passwordHash };
  }

  async updatePasswordHash(id: number, passwordHash: string): Promise<void> {
    await this.repo.update(id, { passwordHash });
  }

  updateMoney(id: number, money: number) {
    return this.repo.update(id, { money });
  }
}
