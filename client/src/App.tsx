import { useEffect, useState } from "react";
import type { LobbyState } from "../../shared/types/socket.types";
import { LandingPage } from "./features/lobby/LandingPage";
import { WaitingRoom } from "./features/lobby/WaitingRoom";
import { socket } from "./socket";

export function App() {
  const [lobby, setLobby] = useState<LobbyState | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!socket.connected) {
      socket.connect();
    }

    const handleLobbyStateChange = (nextLobby: LobbyState) => {
      setError(null);
      setLobby({ ...nextLobby, players: [...nextLobby.players] });
    };

    const handleLobbyError = (message: string) => {
      setError(message);
    };

    socket.on("lobby_updated", handleLobbyStateChange);
    socket.on("game_started", handleLobbyStateChange);
    socket.on("lobby_error", handleLobbyError);

    return () => {
      socket.off("lobby_updated", handleLobbyStateChange);
      socket.off("game_started", handleLobbyStateChange);
      socket.off("lobby_error", handleLobbyError);
    };
  }, []);

  const handleCreateLobby = (playerName: string) => {
    setError(null);
    socket.emit("create_lobby", { playerName });
  };

  const handleJoinLobby = (playerName: string, code: string) => {
    setError(null);
    socket.emit("join_lobby", { playerName, code });
  };

  const handleLeaveLobby = () => {
    if (lobby) {
      socket.emit("leave_lobby", { code: lobby.code });
    }
    setLobby(null);
    setError(null);
  };

  const handleStartGame = () => {
    if (!lobby) return;
    setError(null);
    socket.emit("start_game", { code: lobby.code });
  };

  if (lobby?.status === "playing") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-linear-to-br from-slate-950 via-indigo-950 to-slate-900 px-4 text-slate-100">
        <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900/90 p-8 text-center shadow-2xl">
          <p className="text-xs font-semibold tracking-widest text-amber-400 uppercase">
            Lobby {lobby.code}
          </p>
          <h1 className="mt-2 text-2xl font-bold text-white">
            Spiel gestartet
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Spieler im Raum: {lobby.players.map((p) => p.name).join(", ")}
          </p>
          <button
            onClick={handleLeaveLobby}
            className="mt-6 w-full rounded-xl border border-slate-700 py-3 text-sm font-semibold text-slate-300 transition hover:bg-slate-800 cursor-pointer"
          >
            Lobby verlassen
          </button>
        </div>
      </div>
    );
  }

  if (lobby) {
    return (
      <WaitingRoom
        lobby={lobby}
        currentSocketId={socket.id}
        onLeaveLobby={handleLeaveLobby}
        onStartGame={handleStartGame}
      />
    );
  }

  return (
    <LandingPage
      onCreateLobby={handleCreateLobby}
      onJoinLobby={handleJoinLobby}
      error={error}
    />
  );
}

export default App;
