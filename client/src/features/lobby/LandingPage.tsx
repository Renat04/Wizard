import { useState } from "react";
import { Rules } from "./Rules";

interface LandingPageProps {
  onCreateLobby: (playerName: string) => void;
  onJoinLobby: (playerName: string, code: string) => void;
  error?: string | null;
}

export function LandingPage({
  onCreateLobby,
  onJoinLobby,
  error,
}: LandingPageProps) {
  const [playerName, setPlayerName] = useState("");
  const [mode, setMode] = useState<"select" | "join">("select");
  const [lobbyCode, setLobbyCode] = useState("");
  const [isRulesOpen, setIsRulesOpen] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleHostClick = () => {
    const trimmed = playerName.trim();
    if (!trimmed) {
      setLocalError("Bitte gib zuerst deinen Spielernamen ein.");
      return;
    }
    setLocalError(null);
    onCreateLobby(trimmed);
  };

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = playerName.trim();
    const trimmedCode = lobbyCode.trim().toUpperCase();

    if (!trimmedName) {
      setLocalError("Bitte gib zuerst deinen Spielernamen ein.");
      return;
    }
    if (trimmedCode.length !== 4) {
      setLocalError("Der Lobby-Code muss genau 4 Zeichen lang sein.");
      return;
    }

    setLocalError(null);
    onJoinLobby(trimmedName, trimmedCode);
  };

  const displayedError = localError || error;

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 px-4 text-slate-100">
      {/* Regeln-Button oben rechts */}
      <button
        onClick={() => setIsRulesOpen(true)}
        className="absolute top-5 right-5 flex items-center gap-2 rounded-xl border border-slate-700/80 bg-slate-900/80 px-4 py-2 text-sm font-medium text-slate-200 shadow-md backdrop-blur-xs transition hover:border-amber-400/60 hover:text-amber-300 cursor-pointer"
      >
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-amber-400/20 text-xs font-bold text-amber-300">
          ?
        </span>
        Spielregeln
      </button>

      {/* Hauptkarte */}
      <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900/90 p-8 shadow-2xl backdrop-blur-md">
        <div className="mb-7 text-center">
          <span className="inline-block rounded-full bg-amber-400/15 px-3 py-1 text-xs font-semibold tracking-wider text-amber-300 uppercase">
            Multiplayer Kartenspiel
          </span>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-white">
            WIZARD
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            3 bis 6 Spieler · Stiche ansagen &amp; Punkte sammeln
          </p>
        </div>

        {/* Namensfeld */}
        <div className="mb-5">
          <label className="mb-1.5 block text-xs font-semibold tracking-wide text-slate-400 uppercase">
            Dein Name
          </label>
          <input
            type="text"
            maxLength={16}
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            placeholder="z. B. Merlin"
            className="w-full rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-base text-white placeholder-slate-500 outline-none transition focus:border-amber-400"
          />
        </div>

        {/* Fehlermeldung */}
        {displayedError && (
          <div className="mb-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
            {displayedError}
          </div>
        )}

        {/* Auswahl: Hosten oder Joinen */}
        {mode === "select" ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              onClick={handleHostClick}
              className="flex flex-col items-center justify-center rounded-2xl bg-amber-500 px-4 py-4 font-bold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-400 active:scale-[0.99] cursor-pointer"
            >
              <span className="text-base">Spiel hosten</span>
              <span className="mt-0.5 text-xs font-normal text-slate-900/80">
                Neuen Code erstellen
              </span>
            </button>

            <button
              onClick={() => {
                setLocalError(null);
                setMode("join");
              }}
              className="flex flex-col items-center justify-center rounded-2xl border border-slate-700 bg-slate-800/80 px-4 py-4 font-bold text-white transition hover:border-indigo-400 hover:bg-slate-800 active:scale-[0.99] cursor-pointer"
            >
              <span className="text-base">Lobby beitreten</span>
              <span className="mt-0.5 text-xs font-normal text-slate-400">
                4-stelliger Code
              </span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleJoinSubmit} className="space-y-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold tracking-wide text-slate-400 uppercase">
                Lobby-Code eingeben
              </label>
              <input
                type="text"
                maxLength={4}
                value={lobbyCode}
                onChange={(e) => setLobbyCode(e.target.value.toUpperCase())}
                placeholder="ABCD"
                autoFocus
                className="w-full rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-center font-mono text-2xl font-bold tracking-[0.35em] text-amber-300 uppercase placeholder-slate-600 outline-none transition focus:border-indigo-400"
              />
            </div>

            <div className="flex gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  setLocalError(null);
                  setMode("select");
                }}
                className="w-1/3 rounded-xl border border-slate-700 py-3 text-sm font-semibold text-slate-300 hover:bg-slate-800 cursor-pointer"
              >
                Zurück
              </button>
              <button
                type="submit"
                className="w-2/3 rounded-xl bg-indigo-500 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-500/25 hover:bg-indigo-400 cursor-pointer"
              >
                Beitreten
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Pop-up für Spielregeln */}
      <Rules isOpen={isRulesOpen} onClose={() => setIsRulesOpen(false)} />
    </div>
  );
}
