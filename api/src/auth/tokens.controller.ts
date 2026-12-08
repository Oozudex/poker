import {
  Body,
  Controller,
  HttpCode,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import { Public, TokenService } from '@nestjs/authentication';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AccessTokenDto, SignInDto } from './auth.dto';
import { CredentialsService } from './credentials.service';

@ApiTags('Authentification')
@Public()
@Controller('auth/token')
export class TokensController {
  constructor(
    private readonly credentialsService: CredentialsService,
    private readonly tokenService: TokenService,
  ) {}

  @Post()
  @HttpCode(200)
  @ApiOperation({ summary: 'Se connecter et obtenir un jeton JWT' })
  @ApiResponse({ status: 200, type: AccessTokenDto })
  @ApiResponse({ status: 401, description: 'Identifiants incorrects' })
  async issue(@Body() body: SignInDto) {
    const user = await this.credentialsService.verify(
      body.username,
      body.password,
    );
    if (!user) {
      throw new UnauthorizedException('Identifiants incorrects');
    }
    return this.tokenService.issue(String(user.id), { method: 'password' });
  }
}
