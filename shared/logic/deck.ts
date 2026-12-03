import type { Card, CardSuit } from "./card.types.js";

export const CARD_SUITS: readonly CardSuit[] = [
  "red",
  "blue",
  "orange",
  "purple",
];

export const MIN_CARD_VALUE = 1;
export const MAX_CARD_VALUE = 13;
export const SPECIAL_CARDS_PER_KIND = 4;

/**
 * Erstellt ein vollständiges Wizard-Deck mit 60 Karten:
 * - 4 Farben à 1–13 (52 Karten)
 * - 4 Narren ('jester')
 * - 4 Zauberer ('wizard')
 */
export function createDeck(): Card[] {
  const deck: Card[] = [];

  for (const suit of CARD_SUITS) {
    for (let value = MIN_CARD_VALUE; value <= MAX_CARD_VALUE; value++) {
      deck.push({
        id: `${suit}-${value}`,
        kind: "number",
        suit,
        value,
      });
    }
  }

  for (let i = 1; i <= SPECIAL_CARDS_PER_KIND; i++) {
    deck.push({
      id: `jester-${i}`,
      kind: "special",
      special: "jester",
    });
    deck.push({
      id: `wizard-${i}`,
      kind: "special",
      special: "wizard",
    });
  }

  return deck;
}

/**
 * Mischt ein Deck per Fisher-Yates, ohne das Original-Array zu verändern.
 */
export function shuffleDeck(cards: readonly Card[]): Card[] {
  const copy = [...cards];

  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy;
}

export interface DealResult {
  hands: Card[][];
  trumpCard: Card | null;
  remainingDeck: Card[];
}

/**
 * Teilt `cardsPerPlayer` Karten an jeden Spieler aus und zieht optional eine Trumpfkarte.
 * Wenn alle Karten verteilt wurden (z. B. letzte Runde), gibt es keine offene Trumpfkarte.
 */
export function dealCards(
  deck: readonly Card[],
  playerCount: number,
  cardsPerPlayer: number,
): DealResult {
  if (playerCount < 1) {
    throw new Error("Es wird mindestens ein Spieler benötigt.");
  }

  if (cardsPerPlayer < 0) {
    throw new Error("Karten pro Spieler dürfen nicht negativ sein.");
  }

  const totalNeeded = playerCount * cardsPerPlayer;
  if (totalNeeded > deck.length) {
    throw new Error(
      `Nicht genügend Karten im Deck (${deck.length}) für ${playerCount} Spieler à ${cardsPerPlayer} Karten.`,
    );
  }

  const hands: Card[][] = Array.from({ length: playerCount }, () => []);
  let cursor = 0;

  for (let cardIndex = 0; cardIndex < cardsPerPlayer; cardIndex++) {
    for (let playerIndex = 0; playerIndex < playerCount; playerIndex++) {
      hands[playerIndex].push(deck[cursor]);
      cursor++;
    }
  }

  const remainingDeck = deck.slice(cursor);
  const trumpCard = remainingDeck.length > 0 ? remainingDeck[0] : null;
  const deckAfterTrump = remainingDeck.length > 0 ? remainingDeck.slice(1) : [];

  return {
    hands,
    trumpCard,
    remainingDeck: deckAfterTrump,
  };
}
