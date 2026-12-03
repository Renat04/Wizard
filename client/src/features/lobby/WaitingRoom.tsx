import type { LobbyState } from "../../../../shared/types/socket.types";

interface WaitingRoomProps {
  lobby: LobbyState;
  currentSocketId?: string;
  onLeaveLobby: () => void;
  onStartGame: () => void;
}

export function WaitingRoom({
  lobby,
  currentSocketId,
  onLeaveLobby,
  onStartGame,
}: WaitingRoomProps) {
  const isHost = lobby.players.some(
    (player) => player.id === currentSocketId && player.isHost,
  );
  const canStart = isHost && lobby.players.length >= 2;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-linear-to-br from-slate-950 via-indigo-950 to-slate-900 px-4 text-slate-100">
      <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900/90 p-8 shadow-2xl">
        <div className="mb-6 text-center">
          <span className="inline-block rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold tracking-wider text-emerald-300 uppercase">
            Warteraum
          </span>
          <h2 className="mt-3 text-xs font-semibold tracking-widest text-slate-400 uppercase">
            Lobby-Code
          </h2>
          <p className="mt-1 font-mono text-4xl font-extrabold tracking-[0.35em] text-amber-400">
            {lobby.code}
          </p>
        </div>

        <div className="mb-6">
          <h3 className="mb-2.5 text-xs font-semibold tracking-wide text-slate-400 uppercase">
            Spieler ({lobby.players.length}/6)
          </h3>
          <ul className="space-y-2">
            {lobby.players.map((player) => (
              <li
                key={player.id}
                className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-2.5"
              >
                <span className="font-medium text-white">
                  {player.name}
                  {player.id === currentSocketId && (
                    <span className="ml-2 text-xs text-slate-400">(Du)</span>
                  )}
                </span>
                {player.isHost && (
                  <span className="rounded-md bg-amber-500/20 px-2 py-0.5 text-xs font-semibold text-amber-300">
                    Host
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>

        {isHost ? (
          <button
            onClick={onStartGame}
            disabled={!canStart}
            className="mb-3 w-full rounded-xl bg-amber-500 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
          >
            {canStart ? "Spiel starten" : "Warte auf min. 2 Spieler"}
          </button>
        ) : (
          <p className="mb-3 text-center text-xs text-slate-400">
            Warte darauf, dass der Host das Spiel startet…
          </p>
        )}

        <button
          onClick={onLeaveLobby}
          className="w-full rounded-xl border border-slate-700 py-3 text-sm font-semibold text-slate-300 transition hover:bg-slate-800 cursor-pointer"
        >
          Lobby verlassen
        </button>
      </div>
    </div>
  );
}
