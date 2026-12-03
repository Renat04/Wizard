import express from "express";
import cors from "cors";
import { createServer } from "http";
import { Server } from "socket.io";
import {
  ClientToServerEvents,
  ServerToClientEvents,
} from "../../shared/types/socket.types.js";
import { LobbyManager } from "./lobbymanager.js";

const app = express();
app.use(cors());

app.get("/", (_req, res) => {
  res.send("Wizard Socket Server läuft");
});

const httpServer = createServer(app);
const io = new Server<ClientToServerEvents, ServerToClientEvents>(httpServer, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
  },
});

const lobbyManager = new LobbyManager();

io.on("connection", (socket) => {
  console.log("Verbunden:", socket.id);

  socket.on("create_lobby", ({ playerName }) => {
    const lobby = lobbyManager.createLobby(socket.id, playerName);
    socket.join(lobby.code);
    socket.emit("lobby_updated", lobby);
  });

  socket.on("join_lobby", ({ code, playerName }) => {
    const result = lobbyManager.joinLobby(code, socket.id, playerName);

    if (result.error || !result.lobby) {
      socket.emit("lobby_error", result.error ?? "Beitritt fehlgeschlagen.");
      return;
    }

    socket.join(result.lobby.code);
    io.to(result.lobby.code).emit("lobby_updated", result.lobby);
  });

  socket.on("disconnect", () => {
    const updated = lobbyManager.removePlayer(socket.id);
    if (updated) {
      io.to(updated.code).emit("lobby_updated", updated.lobby);
    }
  });

  socket.on("leave_lobby", ({ code }) => {
    const normalizedCode = code.trim().toUpperCase();
    socket.leave(normalizedCode);

    const updated = lobbyManager.removePlayer(socket.id);
    if (updated) {
      io.to(updated.code).emit("lobby_updated", updated.lobby);
    }
  });

  socket.on("start_game", ({ code }) => {
    console.log("start_game empfangen für:", code, "von:", socket.id);
    const result = lobbyManager.startGame(code, socket.id);

    if (result.error || !result.lobby) {
      socket.emit("lobby_error", result.error ?? "Spielstart fehlgeschlagen.");
      return;
    }

    io.to(result.lobby.code).emit("lobby_updated", result.lobby);
    io.to(result.lobby.code).emit("game_started", result.lobby);
  });
});

const PORT = 3001;
httpServer.listen(PORT, () => {
  console.log(`Wizard Server läuft auf http://localhost:${PORT}`);
});
