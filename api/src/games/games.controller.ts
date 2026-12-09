import { Controller, Get } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Game } from './game.entity';
import { GamesService } from './games.service';

@ApiTags('Statistiques')
@ApiBearerAuth()
@ApiResponse({ status: 401, description: 'Jeton JWT absent ou invalide' })
@Controller('games')
export class GamesController {
  constructor(private gamesService: GamesService) {}

  @Get()
  @ApiOperation({ summary: 'Lister les parties jouées (gagnant et durée)' })
  @ApiResponse({ status: 200, type: [Game] })
  findAll() {
    return this.gamesService.findAll();
  }
}
