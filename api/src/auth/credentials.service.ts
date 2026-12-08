import { ConflictException, Injectable } from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import { User } from '../users/user.entity';
import { UsersService } from '../users/users.service';

@Injectable()
export class CredentialsService {
  constructor(
    private readonly usersService: UsersService,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  async register(username: string, password: string): Promise<User> {
    if (await this.usersService.findByUsername(username)) {
      throw new ConflictException("Ce nom d'utilisateur est déjà pris");
    }
    return this.usersService.create(username, {
      passwordHash: await this.passwordHasher.hash(password),
    });
  }

  /** L'utilisateur, ou `null` si le nom ou le mot de passe est faux. */
  async verify(username: string, password: string): Promise<User | null> {
    const found = await this.usersService.findCredentials(username);
    // Sans compte, verify() compare à un hash factice : le temps de réponse
    // ne révèle pas quels noms d'utilisateur existent.
    const valid = await this.passwordHasher.verify(
      password,
      found?.passwordHash,
    );
    if (!valid || !found?.passwordHash) {
      return null;
    }
    // Les paramètres de hachage ont changé depuis : on met le hash à jour
    // tant qu'on a le mot de passe en clair.
    if (this.passwordHasher.needsRehash(found.passwordHash)) {
      await this.usersService.updatePasswordHash(
        found.user.id,
        await this.passwordHasher.hash(password),
      );
    }
    return found.user;
  }
}
