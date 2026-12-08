import { Deck } from './deck';

describe('Deck', () => {
  it('contient 52 cartes uniques', () => {
    const deck = new Deck();
    const codes = new Set<string>();
    while (deck.size > 0) {
      const card = deck.draw();
      codes.add(card.rank + card.suit);
    }
    expect(codes.size).toBe(52);
  });

  it('retire une carte quand on brûle', () => {
    const deck = new Deck();
    deck.burn();
    expect(deck.size).toBe(51);
  });

  it('lève une erreur quand le paquet est vide', () => {
    const deck = new Deck();
    for (let i = 0; i < 52; i++) {
      deck.draw();
    }
    expect(() => deck.draw()).toThrow('Le paquet est vide');
  });
});
