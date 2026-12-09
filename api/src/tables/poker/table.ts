import { BadRequestException } from '@nestjs/common';
import { AbstractPlayer } from './abstract-player';
import { ActionType } from './action-type.enum';
import { AIPlayer } from './ai-player';
import { Card } from './card';
import { Deck } from './deck';
import { compareHands, evaluateBestHand } from './hand-evaluator';

export enum Phase {
  WAITING = 'waiting',
  PREFLOP = 'preflop',
  FLOP = 'flop',
  TURN = 'turn',
  RIVER = 'river',
  FINISHED = 'finished',
}

export class Table {
  players: AbstractPlayer[] = [];
  communityCards: Card[] = [];
  /** Mises des tours d'enchères terminés */
  pot = 0;
  /** Mise la plus haute du tour d'enchères en cours */
  currentBet = 0;
  phase = Phase.WAITING;
  dealerIndex = -1;
  currentPlayerIndex = -1;
  winners: AbstractPlayer[] = [];
  result: string | null = null;
  isShowdown = false;
  startedAt = new Date();
  private deck = new Deck();

  constructor(
    public readonly id: number,
    public readonly name: string,
    public readonly smallBlind: number,
    public readonly bigBlind: number,
    public readonly maxPlayers = 6,
  ) {}

  get isHandInProgress() {
    return this.phase !== Phase.WAITING && this.phase !== Phase.FINISHED;
  }

  get currentPlayer(): AbstractPlayer | undefined {
    return this.players[this.currentPlayerIndex];
  }

  /** Relance minimum : le double de la mise la plus haute (au moins la grosse blind) */
  get minRaise() {
    return Math.max(this.currentBet * 2, this.bigBlind);
  }

  /** Pot total, en comptant les mises du tour en cours */
  get totalPot() {
    return this.players.reduce((total, player) => total + player.bet, this.pot);
  }

  addPlayer(player: AbstractPlayer) {
    this.players.push(player);
  }

  removePlayer(player: AbstractPlayer) {
    this.players = this.players.filter((p) => p !== player);
    if (this.players.every((p) => p instanceof AIPlayer)) {
      this.players = [];
      this.phase = Phase.WAITING;
      this.dealerIndex = -1;
    }
  }

  startHand() {
    if (this.isHandInProgress) {
      throw new BadRequestException('Une main est déjà en cours');
    }
    if (this.players.length < 2) {
      throw new BadRequestException('Il faut au moins 2 joueurs');
    }

    this.players.forEach((player) => player.resetForNewHand());
    this.dealerIndex = (this.dealerIndex + 1) % this.players.length;
    this.deck = new Deck();
    this.communityCards = [];
    this.pot = 0;
    this.winners = [];
    this.result = null;
    this.isShowdown = false;
    this.startedAt = new Date();

    // 2 cartes face cachée par joueur, distribuées une par une
    for (let i = 0; i < 2; i++) {
      this.players.forEach((player) => player.addToHand(this.deck.draw()));
    }

    // Les 2 joueurs à gauche du donneur posent les blinds
    const smallBlindIndex = this.nextIndex(this.dealerIndex);
    const bigBlindIndex = this.nextIndex(smallBlindIndex);
    this.players[smallBlindIndex].pay(this.smallBlind);
    this.players[bigBlindIndex].pay(this.bigBlind);
    this.currentBet = this.bigBlind;

    this.phase = Phase.PREFLOP;
    if (this.players.some((p) => p.canAct)) {
      this.currentPlayerIndex = this.nextActiveIndex(bigBlindIndex);
    } else {
      // Tous les joueurs sont à tapis à cause des blinds
      this.nextTurn();
    }
  }

  act(player: AbstractPlayer, action: ActionType, amount = 0) {
    if (!this.isHandInProgress) {
      throw new BadRequestException("Aucune main n'est en cours");
    }
    if (player !== this.currentPlayer) {
      throw new BadRequestException("Ce n'est pas votre tour");
    }

    const toCall = this.currentBet - player.bet;
    switch (action) {
      case ActionType.FOLD:
        player.folded = true;
        break;
      case ActionType.CHECK:
        if (toCall > 0) {
          throw new BadRequestException(
            `Impossible de checker, il faut suivre ${toCall}`,
          );
        }
        break;
      case ActionType.CALL:
        if (toCall === 0) {
          throw new BadRequestException('Aucune mise à suivre, utilisez check');
        }
        player.pay(toCall);
        break;
      case ActionType.RAISE:
        if (amount < this.minRaise) {
          throw new BadRequestException(
            `La relance minimum est de ${this.minRaise}`,
          );
        }
        if (amount - player.bet > player.chips) {
          throw new BadRequestException('Solde insuffisant, faites tapis');
        }
        player.pay(amount - player.bet);
        this.updateCurrentBet(player);
        break;
      case ActionType.ALL_IN:
        player.pay(player.chips);
        this.updateCurrentBet(player);
        break;
    }

    player.hasActed = true;
    this.nextTurn();
  }

  /** Fait jouer les IA tant que c'est à leur tour */
  playAITurns() {
    while (this.currentPlayer instanceof AIPlayer) {
      const ai = this.currentPlayer;
      const { action, amount } = ai.play(this.currentBet, this.minRaise);
      this.act(ai, action, amount);
    }
  }

  /** Quand la mise augmente, les autres joueurs doivent parler à nouveau */
  private updateCurrentBet(player: AbstractPlayer) {
    if (player.bet > this.currentBet) {
      this.currentBet = player.bet;
      this.players
        .filter((p) => p !== player)
        .forEach((p) => (p.hasActed = false));
    }
  }

  private nextTurn() {
    const playersInHand = this.players.filter((p) => !p.folded);
    if (playersInHand.length === 1) {
      return this.endHand(playersInHand, 'car tous les autres se sont couchés');
    }

    const isRoundOver = this.players.every(
      (p) => !p.canAct || (p.hasActed && p.bet === this.currentBet),
    );
    if (!isRoundOver) {
      this.currentPlayerIndex = this.nextActiveIndex(this.currentPlayerIndex);
      return;
    }

    this.collectBets();

    // S'il reste moins de 2 joueurs pouvant miser (tapis), on dévoile tout
    if (this.players.filter((p) => p.canAct).length < 2) {
      while (this.phase !== Phase.RIVER) {
        this.dealNextStreet();
      }
    }
    if (this.phase === Phase.RIVER) {
      return this.showdown();
    }

    this.dealNextStreet();
    // Le 1er joueur après le donneur parle en premier
    this.currentPlayerIndex = this.nextActiveIndex(this.dealerIndex);
  }

  /** Rassemble les mises du tour dans le pot */
  private collectBets() {
    // La part d'une mise que personne n'a pu suivre est rendue au joueur
    const bets = this.players.map((p) => p.bet).sort((a, b) => b - a);
    const uncalled = bets[0] - bets[1];
    if (uncalled > 0) {
      const topBettor = this.players.find((p) => p.bet === bets[0])!;
      topBettor.bet -= uncalled;
      topBettor.chips += uncalled;
    }

    this.players.forEach((player) => {
      this.pot += player.bet;
      player.bet = 0;
      player.hasActed = false;
    });
    this.currentBet = 0;
  }

  private dealNextStreet() {
    this.deck.burn();
    if (this.phase === Phase.PREFLOP) {
      this.communityCards.push(
        this.deck.draw(),
        this.deck.draw(),
        this.deck.draw(),
      );
      this.phase = Phase.FLOP;
    } else if (this.phase === Phase.FLOP) {
      this.communityCards.push(this.deck.draw());
      this.phase = Phase.TURN;
    } else if (this.phase === Phase.TURN) {
      this.communityCards.push(this.deck.draw());
      this.phase = Phase.RIVER;
    }
  }

  private showdown() {
    this.isShowdown = true;
    const results = this.players
      .filter((p) => !p.folded)
      .map((player) => ({
        player,
        hand: evaluateBestHand([...player.hand, ...this.communityCards]),
      }));

    const best = results.reduce((a, b) =>
      compareHands(a.hand, b.hand) >= 0 ? a : b,
    ).hand;
    const winners = results.filter((r) => compareHands(r.hand, best) === 0);
    this.endHand(
      winners.map((w) => w.player),
      `avec ${best.name.toLowerCase()}`,
    );
  }

  private endHand(winners: AbstractPlayer[], reason: string) {
    this.collectBets();

    // Le pot est partagé en cas d'égalité, le reste va au premier gagnant
    const share = Math.floor(this.pot / winners.length);
    winners.forEach((winner) => (winner.chips += share));
    winners[0].chips += this.pot - share * winners.length;

    this.result = `${winners.map((w) => w.name).join(' et ')} remporte ${this.pot} € ${reason}`;
    this.winners = winners;
    this.pot = 0;
    this.phase = Phase.FINISHED;
    this.currentPlayerIndex = -1;
  }

  private nextIndex(index: number) {
    return (index + 1) % this.players.length;
  }

  /** Prochain joueur (après index) qui peut encore miser */
  private nextActiveIndex(index: number) {
    let next = this.nextIndex(index);
    while (!this.players[next].canAct) {
      next = this.nextIndex(next);
    }
    return next;
  }
}
