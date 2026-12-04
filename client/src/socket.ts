import { io, type Socket } from "socket.io-client";

const resolveServerUrl = (): string => {
  if (import.meta.env.VITE_SERVER_URL) {
    return import.meta.env.VITE_SERVER_URL;
  }

  if (typeof window !== "undefined") {
    // Im lokalen Vite-Dev-Server läuft das Frontend oft auf 5173 und der Server auf 3001
    if (
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1"
    ) {
      if (window.location.port === "5173" || window.location.port === "5174") {
        return `http://${window.location.hostname}:3001`;
      }
    }
    // Auf Render (oder wenn der Server das Frontend selbst ausliefert): gleiche Origin nutzen
    return window.location.origin;
  }

  return "http://localhost:3001";
};

export const socket: Socket = io(resolveServerUrl(), {
  autoConnect: true,
  transports: ["websocket", "polling"],
});
