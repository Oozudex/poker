import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { GamesService } from '../games/games.service';
import { STARTING_MONEY } from '../users/user.entity';
import { UsersService } from '../users/users.service';
import { ActionDto } from './dto/action.dto';
import { TableDto } from './dto/table.dto';
import { AIPlayer } from './poker/ai-player';
import { Player } from './poker/player';
import { Phase, Table } from './poker/table';

@Injectable()
export class TablesService {
  private tables = [
    new Table(1, 'Table débutant', 5, 10),
    new Table(2, 'Table classique', 10, 20),
    new Table(3, 'Table high roller', 50, 100),
  ];

  constructor(
    private usersService: UsersService,
    private gamesService: GamesService,
  ) {}

  findAll(userId: number) {
    return this.tables.map((table) => this.toDto(table, userId));
  }

  findOne(id: number, userId: number) {
    return this.toDto(this.getTable(id), userId);
  }

  async join(id: number, userId: number) {
    const table = this.getTable(id);
    const user = await this.usersService.findById(userId);
    if (!user) {
      throw new NotFoundException(`Utilisateur ${userId} introuvable`);
    }

    if (this.tables.some((t) => this.findPlayer(t, userId))) {
      throw new BadRequestException('Vous êtes déjà assis à une table');
    }
    if (user.money <= 0) {
      throw new BadRequestException("Vous n'avez plus d'argent");
    }
    if (table.players.length >= table.maxPlayers) {
      throw new BadRequestException('La table est complète');
    }

    table.addPlayer(new Player(user.id, user.username, user.money));
    // Un joueur seul est automatiquement rejoint par une IA
    if (table.players.length === 1) {
      table.addPlayer(new AIPlayer());
    }
    if (table.phase === Phase.WAITING) {
      await this.play(table, () => table.startHand());
    }
    return this.toDto(table, userId);
  }

  async startHand(id: number, userId: number) {
    const table = this.getTable(id);
    const player = this.getPlayer(table, userId);
    if (player.chips <= 0) {
      throw new BadRequestException("Vous n'avez plus d'argent");
    }

    // Les joueurs sans argent quittent la table, l'IA est renflouée
    table.players
      .filter((p) => p instanceof Player && p.chips <= 0)
      .forEach((p) => table.removePlayer(p));
    table.players
      .filter((p) => p instanceof AIPlayer && p.chips <= 0)
      .forEach((p) => (p.chips = STARTING_MONEY));

    await this.play(table, () => table.startHand());
    return this.toDto(table, userId);
  }

  async act(id: number, userId: number, { action, amount }: ActionDto) {
    const table = this.getTable(id);
    const player = this.getPlayer(table, userId);
    await this.play(table, () => table.act(player, action, amount));
    return this.toDto(table, userId);
  }

  leave(id: number, userId: number) {
    const table = this.getTable(id);
    const player = this.getPlayer(table, userId);
    if (table.isHandInProgress) {
      throw new BadRequestException(
        'Impossible de quitter la table pendant une main',
      );
    }
    table.removePlayer(player);
  }

  /**
   * Exécute l'action du joueur, fait jouer les IA puis enregistre
   * les soldes et les statistiques en base de données
   */
  private async play(table: Table, action: () => void) {
    action();
    table.playAITurns();

    for (const player of table.players) {
      if (player instanceof Player) {
        await this.usersService.updateMoney(player.userId, player.chips);
      }
    }

    if (table.phase === Phase.FINISHED) {
      const winner = table.winners[0];
      await this.gamesService.create({
        winnerId: winner instanceof Player ? winner.userId : null,
        winnerName: winner.name,
        tableName: table.name,
        duration: Math.round((Date.now() - table.startedAt.getTime()) / 1000),
      });
    }
  }

  private getTable(id: number) {
    const table = this.tables.find((t) => t.id === id);
    if (!table) {
      throw new NotFoundException(`Table ${id} introuvable`);
    }
    return table;
  }

  private findPlayer(table: Table, userId: number) {
    return table.players.find(
      (p): p is Player => p instanceof Player && p.userId === userId,
    );
  }

  private getPlayer(table: Table, userId: number) {
    const player = this.findPlayer(table, userId);
    if (!player) {
      throw new BadRequestException("Vous n'êtes pas assis à cette table");
    }
    return player;
  }

  /** Transforme la table pour l'API en cachant les cartes des adversaires */
  private toDto(table: Table, userId: number): TableDto {
    return {
      id: table.id,
      name: table.name,
      smallBlind: table.smallBlind,
      bigBlind: table.bigBlind,
      maxPlayers: table.maxPlayers,
      phase: table.phase,
      pot: table.totalPot,
      currentBet: table.currentBet,
      minRaise: table.minRaise,
      communityCards: table.communityCards,
      result: table.result,
      players: table.players.map((player, index) => {
        const isMe = player instanceof Player && player.userId === userId;
        const showCards = isMe || (table.isShowdown && !player.folded);
        return {
          name: player.name,
          isAI: player instanceof AIPlayer,
          isMe,
          chips: player.chips,
          bet: player.bet,
          folded: player.folded,
          isAllIn: player.isAllIn,
          isDealer: index === table.dealerIndex,
          isCurrent: index === table.currentPlayerIndex,
          hand: player.hand.map((card) => (showCards ? card : null)),
        };
      }),
    };
  }
}
