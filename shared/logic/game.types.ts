import type { Card, CardSuit, TrumpSuit } from "./card.types.js";
import type { PlayedCard } from "./round.js";

export type GamePhase = "bidding" | "playing" | "round_end" | "game_over";

export interface PlayerGameState {
  playerId: string;
  name: string;
  hand: Card[];
  bid: number | null; // Angesagte Stiche in der aktuellen Runde
  tricksWon: number; // Gewonnene Stiche in der aktuellen Runde
  score: number; // Gesamtpunktestand
}

export interface GameState {
  lobbyCode: string;
  phase: GamePhase;
  roundNumber: number; // 1 bis maxRounds
  maxRounds: number; // z. B. floor(60 / playerCount)
  cardsPerPlayer: number;
  trumpCard: Card | null;
  trumpSuit: TrumpSuit;
  leadPlayerId: string; // Wer den aktuellen Stich eröffnet
  currentTurnPlayerId: string; // Wer gerade an der Reihe ist
  trickCards: PlayedCard[]; // Bisher gespielte Karten im aktuellen Stich
  players: PlayerGameState[];
}
