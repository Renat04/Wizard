import type { Card, CardSuit, TrumpSuit } from "./card.types.js";

export interface PlayedCard {
  playerId: string;
  card: Card;
}

/**
 * Bestimmt die Trumpf-Situation anhand der aufgedeckten Trumpfkarte.
 * - Farbkarte -> ihre Farbe ist Trumpf
 * - Narr ('jester') -> kein Trumpf ('none')
 * - Zauberer ('wizard') -> standardmäßig kein automatischer Trumpf ('none'),
 *   bis der Geber eine Farbe bestimmt (optional über `chosenSuit` übersteuerbar)
 */
export function getTrumpSuit(
  trumpCard: Card | null,
  chosenWizardTrumpSuit?: CardSuit | "none",
): TrumpSuit {
  if (!trumpCard) {
    return "none";
  }

  if (trumpCard.kind === "number") {
    return trumpCard.suit;
  }

  if (trumpCard.special === "wizard") {
    return chosenWizardTrumpSuit ?? "none";
  }

  return "none";
}

/**
 * Ermittelt die angespielte Farbe eines laufenden Stichs.
 * Ein Narr zählt nicht als Farbvorgabe; der erste Zauberer legt eine Farbe fest,
 * sofern danach noch Farbzwang greifen soll (im klassischen Wizard gibt ein
 * ausgespielter Zauberer keine Pflichtfarbe vor, solange keine Farbkarte folgt).
 */
export function getLeadSuit(
  trickCards: readonly PlayedCard[],
): CardSuit | null {
  for (const entry of trickCards) {
    if (entry.card.kind === "number") {
      return entry.card.suit;
    }
  }
  return null;
}

/**
 * Filtert die Handkarten auf erlaubte Züge unter Beachtung der Bedienpflicht.
 * Zauberer und Narren dürfen in Wizard immer gespielt werden.
 */
export function getPlayableCards(
  hand: readonly Card[],
  trickCards: readonly PlayedCard[],
): Card[] {
  if (hand.length === 0) {
    return [];
  }

  const leadSuit = getLeadSuit(trickCards);
  if (!leadSuit) {
    return [...hand];
  }

  const hasLeadSuit = hand.some(
    (card) => card.kind === "number" && card.suit === leadSuit,
  );

  if (!hasLeadSuit) {
    return [...hand];
  }

  return hand.filter(
    (card) =>
      card.kind === "special" ||
      (card.kind === "number" && card.suit === leadSuit),
  );
}

/**
 * Prüft, ob eine bestimmte Karte auf der Hand aktuell spielbar ist.
 */
export function isCardPlayable(
  hand: readonly Card[],
  trickCards: readonly PlayedCard[],
  cardId: string,
): boolean {
  return getPlayableCards(hand, trickCards).some((c) => c.id === cardId);
}

/**
 * Ermittelt den Gewinner eines ausgespielten Stichs.
 */
export function determineTrickWinner(
  trickCards: readonly PlayedCard[],
  trumpSuit: TrumpSuit,
): PlayedCard | null {
  if (trickCards.length === 0) {
    return null;
  }

  // 1. Zauberer gewinnt immer (der erste Zauberer sticht)
  const firstWizard = trickCards.find(
    (entry) => entry.card.kind === "special" && entry.card.special === "wizard",
  );
  if (firstWizard) {
    return firstWizard;
  }

  // 2. Höchste Trumpfkarte gewinnt
  if (trumpSuit !== "none" && trumpSuit !== "all") {
    let bestTrump: PlayedCard | null = null;
    let highestTrumpValue = -1;

    for (const entry of trickCards) {
      if (entry.card.kind === "number" && entry.card.suit === trumpSuit) {
        if (entry.card.value > highestTrumpValue) {
          highestTrumpValue = entry.card.value;
          bestTrump = entry;
        }
      }
    }

    if (bestTrump) {
      return bestTrump;
    }
  }

  // 3. Höchste Karte in der angespielten Farbe gewinnt
  const leadSuit = getLeadSuit(trickCards);
  if (leadSuit) {
    let bestLead: PlayedCard | null = null;
    let highestLeadValue = -1;

    for (const entry of trickCards) {
      if (entry.card.kind === "number" && entry.card.suit === leadSuit) {
        if (entry.card.value > highestLeadValue) {
          highestLeadValue = entry.card.value;
          bestLead = entry;
        }
      }
    }

    if (bestLead) {
      return bestLead;
    }
  }

  // 4. Fallback (z. B. nur Narren im Stich): erster gespielter Narr gewinnt
  const firstJester = trickCards.find(
    (entry) => entry.card.kind === "special" && entry.card.special === "jester",
  );
  return firstJester ?? trickCards[0];
}

/**
 * Berechnet die Punkteänderung eines Spielers nach einer Runde.
 * - Exakte Ansage: +20 Punkte plus +10 Punkte pro gemachtem Stich
 * - Abweichung: -10 Punkte pro Stich Differenz
 */
export function calculateRoundScore(bid: number, tricksWon: number): number {
  const diff = Math.abs(bid - tricksWon);
  if (diff === 0) {
    return 20 + tricksWon * 10;
  }
  return -10 * diff;
}
