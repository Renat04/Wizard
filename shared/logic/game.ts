import type { CardSuit } from "./card.types.js";
import { createDeck, dealCards, shuffleDeck } from "./deck.js";
import type { GameState, PlayerGameState } from "./game.types.js";
import {
  calculateRoundScore,
  determineTrickWinner,
  getTrumpSuit,
  isCardPlayable,
  type PlayedCard,
} from "./round.js";

const TOTAL_DECK_CARDS = 60;

/**
 * Initialisiert ein neues Wizard-Spiel und startet Runde 1.
 */
export function createGame(
  lobbyCode: string,
  players: ReadonlyArray<{ id: string; name: string }>,
  startRoundNumber = 1,
): GameState {
  if (players.length < 2) {
    throw new Error("Für ein Spiel werden mindestens 2 Spieler benötigt.");
  }

  const maxRounds = Math.floor(TOTAL_DECK_CARDS / players.length);
  const initialPlayers: PlayerGameState[] = players.map((p) => ({
    playerId: p.id,
    name: p.name,
    hand: [],
    bid: null,
    tricksWon: 0,
    score: 0,
  }));

  const state: GameState = {
    lobbyCode,
    phase: "bidding",
    roundNumber: startRoundNumber,
    maxRounds,
    cardsPerPlayer: startRoundNumber,
    trumpCard: null,
    trumpSuit: "none",
    leadPlayerId: players[0].id,
    currentTurnPlayerId: players[0].id,
    trickCards: [],
    players: initialPlayers,
  };

  return startRound(state, startRoundNumber);
}

/**
 * Startet eine bestimmte Runde, teilt Karten aus und setzt Ansagen zurück.
 */
export function startRound(state: GameState, roundNumber: number): GameState {
  const cardsPerPlayer = roundNumber;
  const shuffled = shuffleDeck(createDeck());
  const dealt = dealCards(shuffled, state.players.length, cardsPerPlayer);

  const starterIndex = (roundNumber - 1) % state.players.length;
  const starterId = state.players[starterIndex].playerId;

  const updatedPlayers: PlayerGameState[] = state.players.map(
    (player, idx) => ({
      ...player,
      hand: dealt.hands[idx],
      bid: null,
      tricksWon: 0,
    }),
  );

  return {
    ...state,
    phase: "bidding",
    roundNumber,
    cardsPerPlayer,
    trumpCard: dealt.trumpCard,
    trumpSuit: getTrumpSuit(dealt.trumpCard),
    leadPlayerId: starterId,
    currentTurnPlayerId: starterId,
    trickCards: [],
    players: updatedPlayers,
  };
}

function getNextPlayerId(
  players: readonly PlayerGameState[],
  currentPlayerId: string,
): string {
  const idx = players.findIndex((p) => p.playerId === currentPlayerId);
  if (idx === -1) {
    throw new Error(`Spieler ${currentPlayerId} nicht gefunden.`);
  }
  return players[(idx + 1) % players.length].playerId;
}

/**
 * Setzt die Stichansage eines Spielers in der `bidding`-Phase.
 * Sobald alle gesagt haben, wechselt das Spiel in die `playing`-Phase.
 */
export function submitBid(
  state: GameState,
  playerId: string,
  bid: number,
): GameState {
  if (state.phase !== "bidding") {
    throw new Error("Ansagen sind nur in der Bidding-Phase erlaubt.");
  }
  if (state.currentTurnPlayerId !== playerId) {
    throw new Error("Dieser Spieler ist gerade nicht an der Reihe.");
  }
  if (!Number.isInteger(bid) || bid < 0 || bid > state.cardsPerPlayer) {
    throw new Error(
      `Ansage muss eine Ganzzahl zwischen 0 und ${state.cardsPerPlayer} sein.`,
    );
  }

  const updatedPlayers = state.players.map((p) =>
    p.playerId === playerId ? { ...p, bid } : p,
  );

  const allBidsSubmitted = updatedPlayers.every((p) => p.bid !== null);

  if (allBidsSubmitted) {
    return {
      ...state,
      phase: "playing",
      leadPlayerId: state.leadPlayerId,
      currentTurnPlayerId: state.leadPlayerId,
      trickCards: [],
      players: updatedPlayers,
    };
  }

  return {
    ...state,
    currentTurnPlayerId: getNextPlayerId(updatedPlayers, playerId),
    players: updatedPlayers,
  };
}

/**
 * Spielt eine Handkarte aus. Wenn alle Karten eines Stichs liegen, bleiben sie
 * auf dem Tisch sichtbar, bis `resolveTrick` per Knopfdruck aufgerufen wird.
 */
export function playCard(
  state: GameState,
  playerId: string,
  cardId: string,
): GameState {
  if (state.phase !== "playing") {
    throw new Error(
      "Karten können nur in der Playing-Phase ausgespielt werden.",
    );
  }
  if (state.currentTurnPlayerId !== playerId) {
    throw new Error("Dieser Spieler ist gerade nicht an der Reihe.");
  }

  const actor = state.players.find((p) => p.playerId === playerId);
  if (!actor) {
    throw new Error(`Spieler ${playerId} nicht gefunden.`);
  }

  const cardToPlay = actor.hand.find((c) => c.id === cardId);
  if (!cardToPlay) {
    throw new Error("Karte befindet sich nicht auf der Hand.");
  }

  if (!isCardPlayable(actor.hand, state.trickCards, cardId)) {
    throw new Error("Zug verstößt gegen die Bedienpflicht.");
  }

  const nextTrickCards: PlayedCard[] = [
    ...state.trickCards,
    { playerId, card: cardToPlay },
  ];

  const playersAfterCard: PlayerGameState[] = state.players.map((p) =>
    p.playerId === playerId
      ? { ...p, hand: p.hand.filter((c) => c.id !== cardId) }
      : p,
  );

  // Stich noch nicht komplett
  if (nextTrickCards.length < state.players.length) {
    return {
      ...state,
      currentTurnPlayerId: getNextPlayerId(playersAfterCard, playerId),
      trickCards: nextTrickCards,
      players: playersAfterCard,
    };
  }

  // Stich ist komplett -> Karten bleiben liegen, bis `resolveTrick` aufgerufen wird
  return {
    ...state,
    currentTurnPlayerId: "",
    trickCards: nextTrickCards,
    players: playersAfterCard,
  };
}

/**
 * Wertet einen vollständig gelegten Stich aus, räumt den Tisch ab
 * und startet den nächsten Stich oder beendet die Runde.
 */
export function resolveTrick(state: GameState): GameState {
  if (state.phase !== "playing") {
    throw new Error("Stiche können nur in der Playing-Phase beendet werden.");
  }
  if (state.trickCards.length < state.players.length) {
    throw new Error("Es haben noch nicht alle Spieler eine Karte gelegt.");
  }

  const winner = determineTrickWinner(state.trickCards, state.trumpSuit);
  const winnerId = winner ? winner.playerId : state.leadPlayerId;

  const updatedPlayers = state.players.map((p) =>
    p.playerId === winnerId ? { ...p, tricksWon: p.tricksWon + 1 } : p,
  );

  const roundFinished = updatedPlayers.every((p) => p.hand.length === 0);

  if (!roundFinished) {
    return {
      ...state,
      leadPlayerId: winnerId,
      currentTurnPlayerId: winnerId,
      trickCards: [],
      players: updatedPlayers,
    };
  }

  // Runde beendet -> Punkte berechnen
  const scoredPlayers = updatedPlayers.map((p) => {
    const roundDelta = calculateRoundScore(p.bid ?? 0, p.tricksWon);
    return {
      ...p,
      score: p.score + roundDelta,
    };
  });

  const isGameOver = state.roundNumber >= state.maxRounds;

  return {
    ...state,
    phase: isGameOver ? "game_over" : "round_end",
    leadPlayerId: winnerId,
    currentTurnPlayerId: winnerId,
    trickCards: [],
    players: scoredPlayers,
  };
}

/**
 * Erlaubt das nachträgliche Festlegen der Trumpffarbe (z. B. wenn ein Zauberer
 * als Trumpfkarte aufgedeckt wurde).
 */
export function setTrumpSuit(state: GameState, trumpSuit: CardSuit): GameState {
  return {
    ...state,
    trumpSuit,
  };
}

/**
 * Startet die nächste Runde, sofern das Spiel noch nicht beendet ist.
 */
export function advanceToNextRound(state: GameState): GameState {
  if (state.phase === "game_over") {
    return state;
  }
  return startRound(state, state.roundNumber + 1);
}
