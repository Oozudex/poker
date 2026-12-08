import { Body, Controller, Post } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { User } from '../users/user.entity';
import { SignUpDto } from './auth.dto';
import { CredentialsService } from './credentials.service';

@ApiTags('Authentification')
@Public()
@Controller('auth')
export class AuthController {
  constructor(private readonly credentialsService: CredentialsService) {}

  @Post('sign-up')
  @ApiOperation({ summary: 'Créer un compte (une cave de 1000 € est offerte)' })
  @ApiResponse({ status: 201, type: User })
  @ApiResponse({ status: 400, description: 'Données invalides' })
  @ApiResponse({ status: 409, description: "Nom d'utilisateur déjà pris" })
  signUp(@Body() body: SignUpDto) {
    return this.credentialsService.register(body.username, body.password);
  }
}
