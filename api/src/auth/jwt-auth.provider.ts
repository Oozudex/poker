import { Injectable } from '@nestjs/common';
import {
  AuthenticationRegistry,
  JwtBearerProvider,
  type JwtClaims,
} from '@nestjs/authentication';
import { User } from '../users/user.entity';
import { UsersService } from '../users/users.service';

@Injectable()
export class JwtAuth extends JwtBearerProvider<User> {
  constructor(
    private readonly usersService: UsersService,
    registry: AuthenticationRegistry,
  ) {
    // La clé, l'issuer et l'audience viennent des options `accessToken`.
    super({ realm: 'poker' });
    // Ajoute ce provider à la chaîne que le guard global exécute à chaque requête.
    registry.registerProvider(this);
  }

  // Appelé une fois la signature et les claims vérifiés.
  // Renvoyer null (utilisateur supprimé) rejette le jeton.
  validate({ sub }: JwtClaims) {
    return sub ? this.usersService.findById(Number(sub)) : null;
  }
}
