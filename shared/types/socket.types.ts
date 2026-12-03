export interface Player {
  id: string; // Socket-ID
  name: string;
  isHost: boolean;
}

export type LobbyStatus = "waiting" | "playing";

export interface LobbyState {
  code: string; // 4-stelliger Raumcode (z. B. "K7M2")
  players: Player[];
  status: LobbyStatus;
}

// Events, die der Client an den Server sendet
export interface ClientToServerEvents {
  create_lobby: (payload: { playerName: string }) => void;
  join_lobby: (payload: { code: string; playerName: string }) => void;
  leave_lobby: (payload: { code: string }) => void;
  start_game: (payload: { code: string }) => void;
}

// Events, die der Server an den Client sendet
export interface ServerToClientEvents {
  lobby_updated: (lobby: LobbyState) => void;
  lobby_error: (message: string) => void;
  game_started: (lobby: LobbyState) => void;
}
