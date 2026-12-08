import cors from "cors";
import express from "express";
import fs from "node:fs";
import { createServer } from "node:http";
import path from "node:path";
import { Server } from "socket.io";
import type {
  ClientToServerEvents,
  ServerToClientEvents,
} from "../../shared/types/socket.types.js";
import { LobbyManager } from "./lobbymanager.js";

const PORT = Number(process.env.PORT) || 3001;

const app = express();
app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

const httpServer = createServer(app);

const io = new Server<ClientToServerEvents, ServerToClientEvents>(httpServer, {
  cors: {
    origin: "*",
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

  socket.on("finish_trick", ({ code }) => {
    const result = lobbyManager.finishTrick(code);
    if (result.error || !result.gameState) {
      socket.emit(
        "game_error",
        result.error ?? "Stich konnte nicht beendet werden.",
      );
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

// Gebautes Frontend aus client/dist ausliefern (funktioniert sowohl aus server/src als auch aus server/dist)
const candidateDistPaths = [
  path.resolve(__dirname, "../../client/dist"),
  path.resolve(__dirname, "../../../client/dist"),
];
const clientDistPath =
  candidateDistPaths.find((candidate) =>
    fs.existsSync(path.join(candidate, "index.html")),
  ) ?? candidateDistPaths[0];

app.use(express.static(clientDistPath));

app.get("/{*splat}", (req, res, next) => {
  if (req.path.startsWith("/socket.io")) {
    return next();
  }
  const indexHtml = path.join(clientDistPath, "index.html");
  if (!fs.existsSync(indexHtml)) {
    return res
      .status(404)
      .send(
        "client/dist/index.html nicht gefunden. Bitte zuerst im Client 'pnpm run build' ausführen.",
      );
  }
  res.sendFile(indexHtml);
});

httpServer.listen(PORT, "0.0.0.0", () => {
  console.log(
    `Wizard Server läuft auf http://localhost:${PORT} (Client: ${clientDistPath})`,
  );
});
