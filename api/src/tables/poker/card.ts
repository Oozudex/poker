export type Suit = 'hearts' | 'diamonds' | 'clubs' | 'spades';

export class Card {
  constructor(
    /** Rang affiché : 2 à 10, J, Q, K, A */
    public readonly rank: string,
    public readonly suit: Suit,
    /** Valeur numérique : 2 à 14 (l'as vaut 14) */
    public readonly value: number,
  ) {}
}
