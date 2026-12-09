import { Card } from './card';

export abstract class AbstractPlayer {
  hand: Card[] = [];
  /** Mise engagée pendant le tour d'enchères en cours */
  bet = 0;
  folded = false;
  hasActed = false;

  constructor(
    public readonly name: string,
    public chips: number,
  ) {}

  get isAllIn() {
    return this.chips === 0 && this.hand.length > 0 && !this.folded;
  }

  /** Le joueur peut encore parler pendant cette main */
  get canAct() {
    return !this.folded && this.chips > 0;
  }

  addToHand(card: Card) {
    this.hand.push(card);
  }

  /** Mise un montant (limité au solde du joueur) */
  pay(amount: number) {
    const paid = Math.min(amount, this.chips);
    this.chips -= paid;
    this.bet += paid;
  }

  resetForNewHand() {
    this.hand = [];
    this.bet = 0;
    this.folded = false;
    this.hasActed = false;
  }
}
