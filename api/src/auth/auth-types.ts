import type { User } from '../users/user.entity';

// Indique au paquet notre type d'utilisateur : @CurrentUser('id') est alors typé.
declare module '@nestjs/authentication' {
  interface AuthenticationTypes {
    user: User;
    refreshTokens: false;
  }
}
