import { useEffect, useState } from "react";
import type { CardSuit } from "../../shared/logic/card.types";
import type { GameState } from "../../shared/logic/game.types";
import type { LobbyState } from "../../shared/types/socket.types";
import { GameBoard } from "./features/game/GameBoard";
import { LandingPage } from "./features/lobby/LandingPage";
import { WaitingRoom } from "./features/lobby/WaitingRoom";
import { socket } from "./socket";

export function App() {
  const [lobby, setLobby] = useState<LobbyState | null>(null);
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [gameError, setGameError] = useState<string | null>(null);

  useEffect(() => {
    if (!socket.connected) {
      socket.connect();
    }

    const handleLobbyUpdated = (updatedLobby: LobbyState) => {
      setError(null);
      setLobby({ ...updatedLobby, players: [...updatedLobby.players] });
    };

    const handleLobbyError = (message: string) => {
      setError(message);
    };

    const handleGameStarted = (payload: {
      lobby: LobbyState;
      gameState: GameState;
    }) => {
      setError(null);
      setGameError(null);
      setLobby({ ...payload.lobby, players: [...payload.lobby.players] });
      setGameState(payload.gameState);
    };

    const handleGameUpdated = (nextGameState: GameState) => {
      setGameError(null);
      setGameState(nextGameState);
    };

    const handleGameError = (message: string) => {
      setGameError(message);
    };

    socket.on("lobby_updated", handleLobbyUpdated);
    socket.on("lobby_error", handleLobbyError);
    socket.on("game_started", handleGameStarted);
    socket.on("game_updated", handleGameUpdated);
    socket.on("game_error", handleGameError);

    return () => {
      socket.off("lobby_updated", handleLobbyUpdated);
      socket.off("lobby_error", handleLobbyError);
      socket.off("game_started", handleGameStarted);
      socket.off("game_updated", handleGameUpdated);
      socket.off("game_error", handleGameError);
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
    setGameState(null);
    setError(null);
    setGameError(null);
  };

  const handleStartGame = () => {
    if (!lobby) return;
    setError(null);
    socket.emit("start_game", { code: lobby.code });
  };

  const handlePlaceBid = (bid: number) => {
    if (!gameState) return;
    socket.emit("place_bid", { code: gameState.lobbyCode, bid });
  };

  const handlePlayCard = (cardId: string) => {
    if (!gameState) return;
    socket.emit("play_card", { code: gameState.lobbyCode, cardId });
  };

  const handleChooseTrump = (suit: CardSuit) => {
    if (!gameState) return;
    socket.emit("choose_trump", { code: gameState.lobbyCode, suit });
  };

  const handleFinishTrick = () => {
    if (!gameState) return;
    socket.emit("finish_trick", { code: gameState.lobbyCode });
  };

  const handleNextRound = () => {
    if (!gameState) return;
    socket.emit("next_round", { code: gameState.lobbyCode });
  };

  if (lobby?.status === "playing" && gameState) {
    return (
      <GameBoard
        gameState={gameState}
        currentSocketId={socket.id}
        gameError={gameError}
        onPlaceBid={handlePlaceBid}
        onPlayCard={handlePlayCard}
        onChooseTrump={handleChooseTrump}
        onFinishTrick={handleFinishTrick}
        onNextRound={handleNextRound}
        onLeaveLobby={handleLeaveLobby}
      />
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
