import cors from "cors";
import express from "express";
import { createServer } from "node:http";
import { Server } from "socket.io";
import type {
  ClientToServerEvents,
  ServerToClientEvents,
} from "../../shared/types/socket.types.js";
import { LobbyManager } from "./lobbymanager.js";

const PORT = Number(process.env.PORT) || 3001;
const ALLOWED_ORIGIN = process.env.CLIENT_URL || "*";

const app = express();
app.use(
  cors({
    origin: ALLOWED_ORIGIN,
  }),
);
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

const httpServer = createServer(app);

const io = new Server<ClientToServerEvents, ServerToClientEvents>(httpServer, {
  cors: {
    origin: ALLOWED_ORIGIN,
  },
});

const lobbyManager = new LobbyManager();

io.on("connection", (socket) => {
  console.log("Client verbunden:", socket.id);

  socket.on("create_lobby", ({ playerName }) => {
    const lobby = lobbyManager.createLobby(socket.id, playerName);
    socket.join(lobby.code);
    socket.emit("lobby_updated", lobby);
  });

  socket.on("join_lobby", ({ code, playerName }) => {
    const result = lobbyManager.joinLobby(socket.id, code, playerName);

    if (result.error || !result.lobby) {
      socket.emit("lobby_error", result.error ?? "Beitritt fehlgeschlagen.");
      return;
    }

    socket.join(result.lobby.code);
    io.to(result.lobby.code).emit("lobby_updated", result.lobby);
  });

  socket.on("leave_lobby", ({ code }) => {
    const normalizedCode = code.trim().toUpperCase();
    socket.leave(normalizedCode);

    const updated = lobbyManager.removePlayer(socket.id);
    if (updated && updated.lobby) {
      io.to(updated.code).emit("lobby_updated", updated.lobby);
    }
  });

  socket.on("start_game", ({ code }) => {
    console.log("start_game empfangen für:", code, "von:", socket.id);
    const result = lobbyManager.startGameWithState(code, socket.id);

    if (result.error || !result.lobby || !result.gameState) {
      socket.emit("lobby_error", result.error ?? "Spielstart fehlgeschlagen.");
      return;
    }

    io.to(result.lobby.code).emit("lobby_updated", result.lobby);
    io.to(result.lobby.code).emit("game_started", {
      lobby: result.lobby,
      gameState: result.gameState,
    });
  });

  socket.on("place_bid", ({ code, bid }) => {
    const result = lobbyManager.placeBid(code, socket.id, bid);
    if (result.error || !result.gameState) {
      socket.emit("game_error", result.error ?? "Ansage fehlgeschlagen.");
      return;
    }

    io.to(result.gameState.lobbyCode).emit("game_updated", result.gameState);
  });

  socket.on("play_card", ({ code, cardId }) => {
    const result = lobbyManager.playGameCard(code, socket.id, cardId);
    if (result.error || !result.gameState) {
      socket.emit("game_error", result.error ?? "Zug fehlgeschlagen.");
      return;
    }

    io.to(result.gameState.lobbyCode).emit("game_updated", result.gameState);
  });

  socket.on("choose_trump", ({ code, suit }) => {
    const result = lobbyManager.chooseTrump(code, suit);
    if (result.error || !result.gameState) {
      socket.emit("game_error", result.error ?? "Trumpfwahl fehlgeschlagen.");
      return;
    }

    io.to(result.gameState.lobbyCode).emit("game_updated", result.gameState);
  });

  socket.on("next_round", ({ code }) => {
    const result = lobbyManager.nextRound(code);
    if (result.error || !result.gameState) {
      socket.emit(
        "game_error",
        result.error ?? "Nächste Runde fehlgeschlagen.",
      );
      return;
    }

    io.to(result.gameState.lobbyCode).emit("game_updated", result.gameState);
  });

  socket.on("disconnect", () => {
    console.log("Client getrennt:", socket.id);
    const updated = lobbyManager.removePlayer(socket.id);
    if (updated && updated.lobby) {
      io.to(updated.code).emit("lobby_updated", updated.lobby);
    }
  });
});

httpServer.listen(PORT, "0.0.0.0", () => {
  console.log(`Wizard Server läuft auf Port ${PORT}`);
});
