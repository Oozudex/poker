import { Card, Suit } from './card';
import { compareHands, evaluateBestHand } from './hand-evaluator';

const SUITS: Record<string, Suit> = {
  h: 'hearts',
  d: 'diamonds',
  c: 'clubs',
  s: 'spades',
};
const VALUES: Record<string, number> = { J: 11, Q: 12, K: 13, A: 14 };

/** Crée des cartes à partir d'une chaîne, ex : "Ah Kd 10s" */
function cards(text: string) {
  return text.split(' ').map((code) => {
    const rank = code.slice(0, -1);
    return new Card(rank, SUITS[code.slice(-1)], VALUES[rank] ?? Number(rank));
  });
}

describe('HandEvaluator', () => {
  it.each([
    ['Ah Kh Qh Jh 10h 2c 3d', 'Quinte flush'],
    ['Ah As Ad Ac Kh 2c 3d', 'Carré'],
    ['Ah As Ad Kc Kh 2c 3d', 'Full'],
    ['Ah 9h 7h 4h 2h Kc Qd', 'Couleur'],
    ['9h 8s 7d 6c 5h 2c 2d', 'Quinte'],
    ['Ah 2s 3d 4c 5h Kc 9d', 'Quinte'],
    ['Ah As Ad Kc Qh 2c 3d', 'Brelan'],
    ['Ah As Kd Kc Qh 2c 3d', 'Double paire'],
    ['Ah As Kd Qc Jh 2c 3d', 'Paire'],
    ['Ah Ks Qd Jc 9h 2c 3d', 'Hauteur'],
  ])('reconnaît %s comme %s', (hand, expected) => {
    expect(evaluateBestHand(cards(hand)).name).toBe(expected);
  });

  it("utilise l'as comme carte basse dans la quinte A-2-3-4-5", () => {
    const wheel = evaluateBestHand(cards('Ah 2s 3d 4c 5h Kc 9d'));
    const sixHigh = evaluateBestHand(cards('2s 3d 4c 5h 6h Kc 9d'));
    expect(compareHands(sixHigh, wheel)).toBeGreaterThan(0);
  });

  it('une couleur bat une quinte', () => {
    const flush = evaluateBestHand(cards('Ah 9h 7h 4h 2h Kc Qd'));
    const straight = evaluateBestHand(cards('9h 8s 7d 6c 5h 2c 2d'));
    expect(compareHands(flush, straight)).toBeGreaterThan(0);
  });

  it('départage deux paires identiques grâce au kicker', () => {
    const aceKing = evaluateBestHand(cards('Ah As Kd 8c 6h 3c 2d'));
    const aceQueen = evaluateBestHand(cards('Ad Ac Qd 8s 6d 3h 2s'));
    expect(compareHands(aceKing, aceQueen)).toBeGreaterThan(0);
  });

  it('détecte une égalité', () => {
    const a = evaluateBestHand(cards('Ah Kd Qh Jh 9s 3c 2d'));
    const b = evaluateBestHand(cards('Ad Kc Qs Jd 9c 3h 2s'));
    expect(compareHands(a, b)).toBe(0);
  });
});
