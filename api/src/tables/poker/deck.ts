import { Card, Suit } from './card';

const SUITS: Suit[] = ['hearts', 'diamonds', 'clubs', 'spades'];
const RANKS = [
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '10',
  'J',
  'Q',
  'K',
  'A',
];

export class Deck {
  private cards: Card[] = [];

  constructor() {
    for (const suit of SUITS) {
      RANKS.forEach((rank, index) => {
        this.cards.push(new Card(rank, suit, index + 2));
      });
    }
    this.shuffle();
  }

  get size() {
    return this.cards.length;
  }

  /** Mélange de Fisher-Yates */
  shuffle() {
    for (let i = this.cards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.cards[i], this.cards[j]] = [this.cards[j], this.cards[i]];
    }
  }

  draw() {
    const card = this.cards.pop();
    if (!card) {
      throw new Error('Le paquet est vide');
    }
    return card;
  }

  /** Le croupier "brûle" une carte : elle est défaussée face cachée */
  burn() {
    this.draw();
  }
}
