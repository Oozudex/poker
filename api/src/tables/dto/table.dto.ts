import { ApiProperty } from '@nestjs/swagger';
import { Phase } from '../poker/table';

export class CardDto {
  /** @example "A" */
  rank: string;
  /** @example "hearts" */
  suit: string;
  /** @example 14 */
  value: number;
}

export class TablePlayerDto {
  name: string;
  isAI: boolean;
  /** Indique s'il s'agit de l'utilisateur connecté */
  isMe: boolean;
  chips: number;
  /** Mise engagée pendant le tour d'enchères en cours */
  bet: number;
  folded: boolean;
  isAllIn: boolean;
  isDealer: boolean;
  /** C'est à ce joueur de parler */
  isCurrent: boolean;

  @ApiProperty({
    type: [CardDto],
    nullable: true,
    description: 'Cartes du joueur, null pour les cartes cachées',
  })
  hand: (CardDto | null)[];
}

export class TableDto {
  id: number;
  name: string;
  smallBlind: number;
  bigBlind: number;
  maxPlayers: number;
  phase: Phase;
  pot: number;
  currentBet: number;
  minRaise: number;
  communityCards: CardDto[];
  players: TablePlayerDto[];
  /** Résultat de la dernière main */
  result: string | null;
}
