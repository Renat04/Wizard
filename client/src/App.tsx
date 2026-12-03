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

    const handleLobbyUpdated = (updatedLobby: LobbyState) => {
      setError(null);
      setLobby(updatedLobby);
    };

    const handleLobbyError = (message: string) => {
      setError(message);
    };

    socket.on("lobby_updated", handleLobbyUpdated);
    socket.on("lobby_error", handleLobbyError);

    return () => {
      socket.off("lobby_updated", handleLobbyUpdated);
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
    setLobby(null);
    setError(null);
    socket.disconnect();
    socket.connect();
  };

  if (lobby) {
    return (
      <WaitingRoom
        lobby={lobby}
        currentSocketId={socket.id}
        onLeaveLobby={handleLeaveLobby}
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
