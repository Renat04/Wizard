import type { CardSuit } from "../logic/card.types.js";
import type { GameState } from "../logic/game.types.js";

export interface Player {
  id: string;
  name: string;
  isHost: boolean;
}

export type LobbyStatus = "waiting" | "playing";

export interface LobbyState {
  code: string;
  players: Player[];
  status: LobbyStatus;
}

export interface ClientToServerEvents {
  create_lobby: (payload: { playerName: string }) => void;
  join_lobby: (payload: { code: string; playerName: string }) => void;
  leave_lobby: (payload: { code: string }) => void;
  start_game: (payload: { code: string }) => void;
  place_bid: (payload: { code: string; bid: number }) => void;
  play_card: (payload: { code: string; cardId: string }) => void;
  finish_trick: (payload: { code: string }) => void;
  next_round: (payload: { code: string }) => void;
  choose_trump: (payload: { code: string; suit: CardSuit }) => void;
}

export interface ServerToClientEvents {
  lobby_updated: (lobby: LobbyState) => void;
  lobby_error: (message: string) => void;
  game_started: (payload: { lobby: LobbyState; gameState: GameState }) => void;
  game_updated: (gameState: GameState) => void;
  game_error: (message: string) => void;
}
