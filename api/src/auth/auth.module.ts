import { Module } from '@nestjs/common';
import { UsersModule } from '../users/users.module';
import { AuthController } from './auth.controller';
import { CredentialsService } from './credentials.service';
import { JwtAuth } from './jwt-auth.provider';
import { TokensController } from './tokens.controller';

@Module({
  imports: [UsersModule],
  controllers: [AuthController, TokensController],
  providers: [JwtAuth, CredentialsService],
})
export class AuthModule {}
