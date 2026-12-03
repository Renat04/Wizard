import { LobbyState, Player } from "../../shared/types/socket.types.js";

const CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export class LobbyManager {
  private lobbies = new Map<string, LobbyState>();

  private generateUniqueCode(): string {
    let code = "";
    do {
      code = Array.from(
        { length: 4 },
        () => CHARS[Math.floor(Math.random() * CHARS.length)],
      ).join("");
    } while (this.lobbies.has(code));
    return code;
  }

  createLobby(hostId: string, hostName: string): LobbyState {
    const code = this.generateUniqueCode();
    const host: Player = { id: hostId, name: hostName, isHost: true };
    const lobby: LobbyState = {
      code,
      players: [host],
      status: "waiting",
    };
    this.lobbies.set(code, lobby);
    return lobby;
  }

  joinLobby(
    code: string,
    playerId: string,
    playerName: string,
  ): { lobby?: LobbyState; error?: string } {
    const normalizedCode = code.trim().toUpperCase();
    const lobby = this.lobbies.get(normalizedCode);

    if (!lobby) return { error: "Lobby nicht gefunden." };
    if (lobby.status !== "waiting") return { error: "Spiel läuft bereits." };
    if (lobby.players.length >= 6)
      return { error: "Lobby ist voll (max. 6 Spieler)." };

    lobby.players.push({ id: playerId, name: playerName, isHost: false });
    return { lobby };
  }

  removePlayer(socketId: string): { code: string; lobby: LobbyState } | null {
    for (const [code, lobby] of this.lobbies.entries()) {
      const index = lobby.players.findIndex((p) => p.id === socketId);
      if (index === -1) continue;

      const [removed] = lobby.players.splice(index, 1);

      if (lobby.players.length === 0) {
        this.lobbies.delete(code);
        return null;
      }

      if (removed.isHost) {
        lobby.players[0].isHost = true;
      }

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

    if (lobby.players.length < 2) {
      return { error: "Mindestens 2 Spieler werden benötigt." };
    }

    lobby.status = "playing";
    return { lobby };
  }
}
