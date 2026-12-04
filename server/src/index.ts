import express from "express";
import http from "node:http";
import path from "node:path";
import { Server } from "socket.io";

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

const PORT = Number(process.env.PORT) || 3001;
const HOST = "0.0.0.0";

// Healthcheck zum Prüfen, ob der Server läuft
app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

// Gebautes Frontend aus client/dist statisch ausliefern
const clientDistPath = path.resolve(__dirname, "../../client/dist");
app.use(express.static(clientDistPath));

// Socket.io-Verbindungen (hier deine Lobby- und Spiel-Events einhängen)
io.on("connection", (socket) => {
  console.log("Client verbunden:", socket.id);

  socket.on("disconnect", () => {
    console.log("Client getrennt:", socket.id);
  });
});

// Fallback für Frontend-Routen in Express 5 (immer nach API- und Socket-Routen setzen)
app.get("/{*splat}", (_req, res) => {
  res.sendFile(path.join(clientDistPath, "index.html"));
});

server.listen(PORT, HOST, () => {
  console.log(`Wizard Server läuft auf http://${HOST}:${PORT}`);
});
