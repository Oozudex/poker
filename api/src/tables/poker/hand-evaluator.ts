import { Card } from './card';

export const HAND_NAMES = [
  'Hauteur',
  'Paire',
  'Double paire',
  'Brelan',
  'Quinte',
  'Couleur',
  'Full',
  'Carré',
  'Quinte flush',
];

export interface HandResult {
  /** Force de la combinaison : 0 (hauteur) à 8 (quinte flush) */
  rank: number;
  name: string;
  /** Valeurs utilisées pour départager deux mains de même rang */
  values: number[];
}

/** Retourne un nombre > 0 si a gagne, < 0 si b gagne, 0 en cas d'égalité */
export function compareHands(a: HandResult, b: HandResult) {
  if (a.rank !== b.rank) {
    return a.rank - b.rank;
  }
  for (let i = 0; i < a.values.length; i++) {
    if (a.values[i] !== b.values[i]) {
      return a.values[i] - b.values[i];
    }
  }
  return 0;
}

/** Meilleure main de 5 cartes parmi les 7 (2 personnelles + 5 communes) */
export function evaluateBestHand(cards: Card[]) {
  let best: HandResult | null = null;
  for (const fiveCards of combinations(cards, 5)) {
    const hand = evaluateFiveCards(fiveCards);
    if (!best || compareHands(hand, best) > 0) {
      best = hand;
    }
  }
  if (!best) {
    throw new Error('Il faut au moins 5 cartes');
  }
  return best;
}

export function evaluateFiveCards(cards: Card[]): HandResult {
  const values = cards.map((card) => card.value).sort((a, b) => b - a);
  const isFlush = cards.every((card) => card.suit === cards[0].suit);
  const straightHigh = getStraightHigh(values);

  // Regroupe les cartes par valeur, triées par nombre puis par valeur
  const counts = new Map<number, number>();
  values.forEach((value) => counts.set(value, (counts.get(value) ?? 0) + 1));
  const groups = [...counts.entries()].sort(
    (a, b) => b[1] - a[1] || b[0] - a[0],
  );
  const groupValues = groups.map(([value]) => value);
  const pattern = groups.map(([, count]) => count).join('');

  if (isFlush && straightHigh) return result(8, [straightHigh]);
  if (pattern === '41') return result(7, groupValues);
  if (pattern === '32') return result(6, groupValues);
  if (isFlush) return result(5, values);
  if (straightHigh) return result(4, [straightHigh]);
  if (pattern === '311') return result(3, groupValues);
  if (pattern === '221') return result(2, groupValues);
  if (pattern === '2111') return result(1, groupValues);
  return result(0, values);
}

/** Retourne la carte haute de la quinte, ou 0 s'il n'y en a pas */
function getStraightHigh(sortedValues: number[]) {
  const unique = [...new Set(sortedValues)];
  if (unique.length !== 5) {
    return 0;
  }
  if (unique[0] - unique[4] === 4) {
    return unique[0];
  }
  // L'as peut aussi être la plus petite carte : A-2-3-4-5
  if (unique.join() === '14,5,4,3,2') {
    return 5;
  }
  return 0;
}

function result(rank: number, values: number[]): HandResult {
  return { rank, name: HAND_NAMES[rank], values };
}

function combinations(cards: Card[], size: number): Card[][] {
  if (size === 0) {
    return [[]];
  }
  const list: Card[][] = [];
  cards.forEach((card, index) => {
    for (const rest of combinations(cards.slice(index + 1), size - 1)) {
      list.push([card, ...rest]);
    }
  });
  return list;
}
