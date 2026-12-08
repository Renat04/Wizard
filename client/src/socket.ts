import { io, type Socket } from "socket.io-client";
import type {
  ClientToServerEvents,
  ServerToClientEvents,
} from "../../shared/types/socket.types";

const serverUrl =
  typeof window !== "undefined" ? window.location.origin : undefined;

export const socket: Socket<ServerToClientEvents, ClientToServerEvents> = io(
  serverUrl,
  { autoConnect: false },
);
