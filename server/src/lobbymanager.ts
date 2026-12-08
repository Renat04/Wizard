import type { CardSuit } from "../../shared/logic/card.types.js";
import {
  advanceToNextRound,
  createGame,
  playCard,
  resolveTrick,
  setTrumpSuit,
  submitBid,
} from "../../shared/logic/game.js";
import type { GameState } from "../../shared/logic/game.types.js";
import type { LobbyState, Player } from "../../shared/types/socket.types.js";

const MAX_PLAYERS = 6;
const MIN_PLAYERS_TO_START = 2;
const LOBBY_CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const LOBBY_CODE_LENGTH = 4;

export class LobbyManager {
  private lobbies = new Map<string, LobbyState>();
  private games = new Map<string, GameState>();

  private generateCode(): string {
    let code = "";
    do {
      code = Array.from({ length: LOBBY_CODE_LENGTH }, () => {
        const idx = Math.floor(Math.random() * LOBBY_CODE_CHARS.length);
        return LOBBY_CODE_CHARS[idx];
      }).join("");
    } while (this.lobbies.has(code));

    return code;
  }

  getLobby(code: string): LobbyState | undefined {
    return this.lobbies.get(code.trim().toUpperCase());
  }

  getGame(code: string): GameState | undefined {
    return this.games.get(code.trim().toUpperCase());
  }

  createLobby(socketId: string, playerName: string): LobbyState {
    const trimmedName = playerName.trim() || "Spieler 1";
    const code = this.generateCode();

    const host: Player = {
      id: socketId,
      name: trimmedName,
      isHost: true,
    };

    const lobby: LobbyState = {
      code,
      players: [host],
      status: "waiting",
    };

    this.lobbies.set(code, lobby);
    return lobby;
  }

  joinLobby(
    socketId: string,
    code: string,
    playerName: string,
  ): { lobby?: LobbyState; error?: string } {
    const normalizedCode = code.trim().toUpperCase();
    const lobby = this.lobbies.get(normalizedCode);

    if (!lobby) {
      return { error: "Lobby nicht gefunden." };
    }

    if (lobby.status !== "waiting") {
      return { error: "Das Spiel in dieser Lobby läuft bereits." };
    }

    if (lobby.players.length >= MAX_PLAYERS) {
      return { error: "Die Lobby ist bereits voll (max. 6 Spieler)." };
    }

    const alreadyInLobby = lobby.players.some((p) => p.id === socketId);
    if (alreadyInLobby) {
      return { lobby };
    }

    const trimmedName =
      playerName.trim() || `Spieler ${lobby.players.length + 1}`;

    const newPlayer: Player = {
      id: socketId,
      name: trimmedName,
      isHost: false,
    };

    lobby.players = [...lobby.players, newPlayer];
    return { lobby };
  }

  removePlayer(
    socketId: string,
  ): { code: string; lobby: LobbyState | null } | null {
    for (const [code, lobby] of this.lobbies.entries()) {
      const exists = lobby.players.some((p) => p.id === socketId);
      if (!exists) continue;

      const wasHost =
        lobby.players.find((p) => p.id === socketId)?.isHost ?? false;
      const remaining = lobby.players.filter((p) => p.id !== socketId);

      if (remaining.length === 0) {
        this.lobbies.delete(code);
        this.games.delete(code);
        return { code, lobby: null };
      }

      if (wasHost) {
        remaining[0] = { ...remaining[0], isHost: true };
      }

      lobby.players = remaining;
      return { code, lobby };
    }

    return null;
  }

  startGame(
    code: string,
    requesterId: string,
  ): { lobby?: LobbyState; error?: string } {
    const normalizedCode = code.trim().toUpperCase();
    const lobby = this.lobbies.get(normalizedCode);

    if (!lobby) {
      return { error: "Lobby nicht gefunden." };
    }

    const requester = lobby.players.find((p) => p.id === requesterId);
    if (!requester || !requester.isHost) {
      return { error: "Nur der Host kann das Spiel starten." };
    }

    if (lobby.players.length < MIN_PLAYERS_TO_START) {
      return {
        error: `Mindestens ${MIN_PLAYERS_TO_START} Spieler werden benötigt.`,
      };
    }

    lobby.status = "playing";
    return { lobby };
  }

  startGameWithState(
    code: string,
    requesterId: string,
  ): { lobby?: LobbyState; gameState?: GameState; error?: string } {
    const res = this.startGame(code, requesterId);
    if (res.error || !res.lobby) {
      return res;
    }

    const normalizedCode = res.lobby.code;
    const gameState = createGame(normalizedCode, res.lobby.players);
    this.games.set(normalizedCode, gameState);

    return { lobby: res.lobby, gameState };
  }

  placeBid(
    code: string,
    playerId: string,
    bid: number,
  ): { gameState?: GameState; error?: string } {
    const normalizedCode = code.trim().toUpperCase();
    const current = this.games.get(normalizedCode);
    if (!current) {
      return { error: "Aktives Spiel nicht gefunden." };
    }

    try {
      const next = submitBid(current, playerId, bid);
      this.games.set(normalizedCode, next);
      return { gameState: next };
    } catch (err) {
      return {
        error: err instanceof Error ? err.message : "Ungültige Ansage.",
      };
    }
  }

  playGameCard(
    code: string,
    playerId: string,
    cardId: string,
  ): { gameState?: GameState; error?: string } {
    const normalizedCode = code.trim().toUpperCase();
    const current = this.games.get(normalizedCode);
    if (!current) {
      return { error: "Aktives Spiel nicht gefunden." };
    }

    try {
      const next = playCard(current, playerId, cardId);
      this.games.set(normalizedCode, next);
      return { gameState: next };
    } catch (err) {
      return {
        error: err instanceof Error ? err.message : "Ungültiger Spielzug.",
      };
    }
  }

  finishTrick(code: string): { gameState?: GameState; error?: string } {
    const normalizedCode = code.trim().toUpperCase();
    const current = this.games.get(normalizedCode);
    if (!current) {
      return { error: "Aktives Spiel nicht gefunden." };
    }

    try {
      const next = resolveTrick(current);
      this.games.set(normalizedCode, next);
      return { gameState: next };
    } catch (err) {
      return {
        error:
          err instanceof Error
            ? err.message
            : "Stich konnte nicht beendet werden.",
      };
    }
  }

  chooseTrump(
    code: string,
    suit: CardSuit,
  ): { gameState?: GameState; error?: string } {
    const normalizedCode = code.trim().toUpperCase();
    const current = this.games.get(normalizedCode);
    if (!current) {
      return { error: "Aktives Spiel nicht gefunden." };
    }

    const next = setTrumpSuit(current, suit);
    this.games.set(normalizedCode, next);
    return { gameState: next };
  }

  nextRound(code: string): { gameState?: GameState; error?: string } {
    const normalizedCode = code.trim().toUpperCase();
    const current = this.games.get(normalizedCode);
    if (!current) {
      return { error: "Aktives Spiel nicht gefunden." };
    }

    const next = advanceToNextRound(current);
    this.games.set(normalizedCode, next);
    return { gameState: next };
  }
}
