import { STARTING_MONEY } from '../../users/user.entity';
import { AbstractPlayer } from './abstract-player';
import { ActionType, PlayerAction } from './action-type.enum';

/** IA très simple qui joue de manière aléatoire */
export class AIPlayer extends AbstractPlayer {
  constructor() {
    super('IA', STARTING_MONEY);
  }

  play(currentBet: number, minRaise: number): PlayerAction {
    const toCall = currentBet - this.bet;
    const random = Math.random();

    if (toCall === 0) {
      return random < 0.8 ? { action: ActionType.CHECK } : this.raise(minRaise);
    }
    if (toCall >= this.chips) {
      return { action: random < 0.5 ? ActionType.ALL_IN : ActionType.FOLD };
    }
    if (random < 0.15) {
      return { action: ActionType.FOLD };
    }
    return random < 0.9 ? { action: ActionType.CALL } : this.raise(minRaise);
  }

  private raise(minRaise: number): PlayerAction {
    if (minRaise - this.bet >= this.chips) {
      return { action: ActionType.ALL_IN };
    }
    return { action: ActionType.RAISE, amount: minRaise };
  }
}
