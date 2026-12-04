import express from "express";
import { createServer } from "http";
import { Server, type Socket } from "socket.io";
import path from "path";

const app = express();
const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

interface Player {
  id: string;
  name: string;
  isHost: boolean;
}

interface Lobby {
  code: string;
  hostId: string;
  players: Player[];
  createdAt: number;
}

const lobbies = new Map<string, Lobby>();

function generateLobbyCode(length = 5): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < length; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return lobbies.has(code) ? generateLobbyCode(length) : code;
}

function createLobbyForSocket(
  socket: Socket,
  payload?: { playerName?: string; name?: string },
) {
  const playerName =
    payload?.playerName?.trim() ||
    payload?.name?.trim() ||
    `Spieler ${socket.id.slice(0, 4)}`;

  const code = generateLobbyCode();
  const lobby: Lobby = {
    code,
    hostId: socket.id,
    players: [{ id: socket.id, name: playerName, isHost: true }],
    createdAt: Date.now(),
  };

  lobbies.set(code, lobby);
  socket.join(code);

  console.log(`[Lobby] Erstellt: ${code} von ${playerName} (${socket.id})`);

  socket.emit("lobby-created", lobby);
  socket.emit("lobby_created", lobby);
  socket.emit("lobby:created", lobby);
  socket.emit("lobby-updated", lobby);
  socket.emit("lobby_state", lobby);
}

io.on("connection", (socket) => {
  console.log(`[Socket] Verbunden: ${socket.id}`);

  const onHostEvent = (payload?: { playerName?: string; name?: string }) => {
    createLobbyForSocket(socket, payload);
  };

  socket.on("create-lobby", onHostEvent);
  socket.on("create_lobby", onHostEvent);
  socket.on("host-game", onHostEvent);
  socket.on("host_game", onHostEvent);
  socket.on("host-lobby", onHostEvent);
  socket.on("host_lobby", onHostEvent);

  socket.on("disconnect", () => {
    console.log(`[Socket] Getrennt: ${socket.id}`);
    for (const [code, lobby] of lobbies.entries()) {
      const before = lobby.players.length;
      lobby.players = lobby.players.filter((p) => p.id !== socket.id);

      if (lobby.players.length === 0) {
        lobbies.delete(code);
        console.log(`[Lobby] Gelöscht (leer): ${code}`);
      } else if (before !== lobby.players.length) {
        if (lobby.hostId === socket.id) {
          lobby.hostId = lobby.players[0].id;
          lobby.players[0].isHost = true;
        }
        io.to(code).emit("lobby-updated", lobby);
      }
    }
  });
});

// Gebautes Vite-Frontend ausliefern
const clientDistPath = path.resolve(__dirname, "../../client/dist");
app.use(express.static(clientDistPath));

// Express 5 Catch-All-Route für SPA
app.get("/{*splat}", (_req, res) => {
  res.sendFile(path.join(clientDistPath, "index.html"));
});

const PORT = Number(process.env.PORT) || 3001;
httpServer.listen(PORT, "0.0.0.0", () => {
  console.log(`Server läuft auf http://0.0.0.0:${PORT}`);
});
