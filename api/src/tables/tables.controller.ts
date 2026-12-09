import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentUser } from '@nestjs/authentication';
import { ActionDto } from './dto/action.dto';
import { TableDto } from './dto/table.dto';
import { TablesService } from './tables.service';

@ApiTags('Tables')
@ApiBearerAuth()
@ApiResponse({ status: 401, description: 'Jeton JWT absent ou invalide' })
@Controller('tables')
export class TablesController {
  constructor(private tablesService: TablesService) {}

  @Get()
  @ApiOperation({ summary: 'Lister les tables' })
  @ApiResponse({ status: 200, type: [TableDto] })
  findAll(@CurrentUser('id') userId: number) {
    return this.tablesService.findAll(userId);
  }

  @Get(':id')
  @ApiOperation({
    summary: "Voir l'état d'une table (cartes adverses cachées)",
  })
  @ApiResponse({ status: 200, type: TableDto })
  @ApiResponse({ status: 404, description: 'Table introuvable' })
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser('id') userId: number,
  ) {
    return this.tablesService.findOne(id, userId);
  }

  @Post(':id/join')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: "Rejoindre une table (une IA rejoint si l'on est seul)",
  })
  @ApiResponse({ status: 200, type: TableDto })
  @ApiResponse({
    status: 400,
    description: 'Déjà assis à une table, table complète ou solde vide',
  })
  @ApiResponse({ status: 404, description: 'Table introuvable' })
  join(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser('id') userId: number,
  ) {
    return this.tablesService.join(id, userId);
  }

  @Post(':id/start')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Lancer une nouvelle main (distribution des cartes)',
  })
  @ApiResponse({ status: 200, type: TableDto })
  @ApiResponse({
    status: 400,
    description: 'Main déjà en cours, joueur absent de la table ou solde vide',
  })
  @ApiResponse({ status: 404, description: 'Table introuvable' })
  startHand(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser('id') userId: number,
  ) {
    return this.tablesService.startHand(id, userId);
  }

  @Post(':id/action')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Jouer : fold, check, call, raise (avec amount) ou allin',
  })
  @ApiResponse({ status: 200, type: TableDto })
  @ApiResponse({
    status: 400,
    description: "Action invalide, ce n'est pas votre tour ou mise incorrecte",
  })
  @ApiResponse({ status: 404, description: 'Table introuvable' })
  act(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser('id') userId: number,
    @Body() actionDto: ActionDto,
  ) {
    return this.tablesService.act(id, userId, actionDto);
  }

  @Post(':id/leave')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Quitter la table (hors main en cours)' })
  @ApiResponse({ status: 204, description: 'Table quittée' })
  @ApiResponse({
    status: 400,
    description: 'Main en cours ou joueur absent de la table',
  })
  @ApiResponse({ status: 404, description: 'Table introuvable' })
  leave(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser('id') userId: number,
  ) {
    this.tablesService.leave(id, userId);
  }
}
