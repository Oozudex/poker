import { Controller, Get } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { User } from './user.entity';

@ApiTags('Utilisateurs')
@ApiBearerAuth()
@ApiResponse({ status: 401, description: 'Jeton JWT absent ou invalide' })
@Controller('users')
export class UsersController {
  @Get('me')
  @ApiOperation({ summary: 'Récupérer son profil et son solde' })
  @ApiResponse({ status: 200, type: User })
  me(@CurrentUser() user: User) {
    return user;
  }
}
