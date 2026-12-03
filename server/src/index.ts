import express from "express";
import cors from "cors";
import { createServer } from "http";
import { Server } from "socket.io";

const app = express();
app.use(cors());

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
  },
});

io.on("connection", (socket) => {
  console.log("Client verbunden:", socket.id);
});

const PORT = 3001;
httpServer.listen(PORT, () => {
  console.log(`Wizard Server läuft auf http://localhost:${PORT}`);
});
