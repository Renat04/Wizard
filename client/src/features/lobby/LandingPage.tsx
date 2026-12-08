import { useState, type FormEvent } from "react";
import { Rules } from "./Rules";

interface LandingPageProps {
  onCreateLobby: (playerName: string) => void;
  onJoinLobby: (playerName: string, code: string) => void;
  error?: string | null;
}

function TavernTorch({ side }: { side: "left" | "right" }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none hidden md:flex flex-col items-center gap-1 ${
        side === "left" ? "left-6 top-24" : "right-6 top-24"
      } fixed z-10`}
    >
      <div className="relative h-7 w-5">
        <div className="mx-auto h-3 w-2 border-2 border-[#1a0d06] bg-[#ffe066] animate-pulse" />
        <div className="mx-auto -mt-0.5 h-4 w-4 border-2 border-[#1a0d06] bg-[#ff6a1a] shadow-[0_0_16px_rgba(255,140,30,0.85)]" />
      </div>
      <div className="h-3 w-6 border-2 border-[#1a0d06] bg-[#4a2815]" />
      <div className="h-7 w-2.5 border-2 border-[#1a0d06] bg-[#2c170c]" />
    </div>
  );
}

function TavernBarrel({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none hidden lg:flex flex-col justify-between h-20 w-16 border-4 border-[#1a0d06] bg-[#6e3b1e] shadow-[inset_4px_0_0_rgba(255,214,150,0.18),inset_-4px_0_0_rgba(15,7,3,0.5),0_6px_0_#0d0603] ${className}`}
    >
      <div className="h-2 w-full bg-[#2f3640] border-b-2 border-[#1a0d06]" />
      <div className="mx-auto h-1.5 w-8 bg-[#4a2612]" />
      <div className="h-2 w-full bg-[#2f3640] border-t-2 border-[#1a0d06]" />
    </div>
  );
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

  const handleJoinSubmit = (e: FormEvent) => {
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
    <div
      style={{ imageRendering: "pixelated" }}
      className="font-retro relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#1a0e08] bg-[radial-gradient(ellipse_at_50%_46%,rgba(255,164,45,0.22)_0%,rgba(128,56,16,0.14)_40%,rgba(14,8,4,0.92)_82%),repeating-linear-gradient(90deg,#23130b_0px,#23130b_72px,#140b06_72px,#140b06_84px,#2a170d_84px,#2a170d_156px,#140b06_156px,#140b06_168px),repeating-linear-gradient(0deg,rgba(255,205,135,0.03)_0px,rgba(255,205,135,0.03)_4px,rgba(10,5,2,0.25)_4px,rgba(10,5,2,0.25)_12px)] px-4 text-[#f4e3c1] select-none"
    >
      {/* Oberer 8-Bit Deckenbalken der Taverne */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-10 h-5 border-b-4 border-[#120904] bg-[#2e180d] shadow-[0_4px_12px_rgba(0,0,0,0.65)]"
      />

      {/* Wandfackeln & Bierfässer wie im Spielraum */}
      <TavernTorch side="left" />
      <TavernTorch side="right" />
      <TavernBarrel className="fixed bottom-8 left-6 z-10" />
      <TavernBarrel className="fixed bottom-8 right-6 z-10" />

      {/* Dezent-retro 8-Bit Scanline-Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10 bg-[repeating-linear-gradient(to_bottom,rgba(0,0,0,0.15)_0px,rgba(0,0,0,0.15)_2px,transparent_2px,transparent_6px)]"
      />

      {/* Regeln-Button oben rechts im 8-Bit-Holzstil */}
      <button
        onClick={() => setIsRulesOpen(true)}
        className="fixed top-8 right-5 z-20 flex items-center gap-2 border-4 border-[#1a0d06] bg-[#2c170c]/95 px-3.5 py-2 font-pixel text-[10px] text-[#f5e4c3] shadow-[inset_0_2px_0_rgba(255,215,150,0.22),0_4px_0_#0d0603] transition hover:border-[#f5b727] hover:text-[#ffca3a] active:translate-y-0.5 cursor-pointer"
      >
        <span className="flex h-5 w-5 items-center justify-center border-2 border-[#1a0d06] bg-[#f5b727] font-pixel text-[10px] font-bold text-[#1a0d06]">
          ?
        </span>
        SPIELREGELN
      </button>

      {/* Haupttafel im 8-Bit-Tavernen- & Pergament-Look */}
      <div className="relative z-20 w-full max-w-md border-4 border-[#1a0d06] bg-[#2c170c]/95 p-6 sm:p-8 shadow-[inset_0_4px_0_rgba(255,214,138,0.22),inset_0_-4px_0_rgba(12,5,2,0.7),0_10px_0_#0d0603,0_20px_35px_rgba(0,0,0,0.75)]">
        {/* Tavernen-Schild oben */}
        <div className="mb-6 border-4 border-[#1a0d06] bg-[#f2dfb6] px-4 py-5 text-center text-[#22130a] shadow-[inset_0_0_0_3px_#c8ad7a,0_5px_0_#120804]">
          <span className="inline-block border-2 border-[#1a0d06] bg-[#f5b727] px-2.5 py-1 font-pixel text-[9px] font-bold tracking-wider text-[#1a0d06] uppercase shadow-[0_2px_0_#1a0d06]">
            Multiplayer Kartenspiel
          </span>
          <h1 className="mt-3 font-pixel text-2xl sm:text-3xl tracking-wider text-[#22130a] drop-shadow-[2px_2px_0_#c8ad7a]">
            WIZARD
          </h1>
          <p className="mt-2 text-lg leading-tight text-[#4a2c16]">
            3 bis 6 Spieler · Stiche ansagen &amp; Punkte sammeln
          </p>
        </div>

        {/* Namensfeld */}
        <div className="mb-5">
          <label className="mb-2 block font-pixel text-[10px] tracking-wide text-[#f5c451] uppercase">
            Dein Name
          </label>
          <input
            type="text"
            maxLength={16}
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            placeholder="z. B. Merlin"
            className="w-full border-4 border-[#1a0d06] bg-[#f7ead0] px-4 py-2.5 text-xl font-bold text-[#22130a] placeholder-[#8c6d46] shadow-[inset_0_3px_0_rgba(0,0,0,0.18)] outline-none transition focus:border-[#f5b727] focus:bg-[#fff6e3]"
          />
        </div>

        {/* Fehlermeldung */}
        {displayedError && (
          <div className="mb-4 border-4 border-[#1a0d06] bg-[#7f1d1d] px-3.5 py-2.5 font-pixel text-[9px] leading-relaxed text-amber-100 shadow-[0_4px_0_#120804]">
            {displayedError}
          </div>
        )}

        {/* Auswahl: Hosten oder Joinen */}
        {mode === "select" ? (
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <button
              onClick={handleHostClick}
              className="flex flex-col items-center justify-center border-4 border-[#1a0d06] bg-[#f5b727] px-3 py-3.5 text-[#1a0d06] shadow-[inset_0_3px_0_#ffe484,inset_0_-3px_0_#b87808,0_5px_0_#120804] transition hover:bg-[#ffca3a] active:translate-y-1 cursor-pointer"
            >
              <span className="font-pixel text-[11px] leading-snug">
                SPIEL HOSTEN
              </span>
              <span className="mt-1 text-base font-bold text-[#3b200c]">
                Neuen Tisch öffnen
              </span>
            </button>

            <button
              onClick={() => {
                setLocalError(null);
                setMode("join");
              }}
              className="flex flex-col items-center justify-center border-4 border-[#1a0d06] bg-[#5c3018] px-3 py-3.5 text-[#f5e4c3] shadow-[inset_0_3px_0_rgba(255,215,150,0.22),inset_0_-3px_0_#2c1509,0_5px_0_#120804] transition hover:bg-[#733d20] active:translate-y-1 cursor-pointer"
            >
              <span className="font-pixel text-[11px] leading-snug text-[#ffca3a]">
                BEITRETEN
              </span>
              <span className="mt-1 text-base text-[#e7cfa2]">
                4-stelliger Code
              </span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleJoinSubmit} className="space-y-4">
            <div>
              <label className="mb-2 block font-pixel text-[10px] tracking-wide text-[#f5c451] uppercase">
                Lobby-Code eingeben
              </label>
              <input
                type="text"
                maxLength={4}
                value={lobbyCode}
                onChange={(e) => setLobbyCode(e.target.value.toUpperCase())}
                placeholder="ABCD"
                autoFocus
                className="w-full border-4 border-[#1a0d06] bg-[#f7ead0] px-4 py-3 text-center font-pixel text-xl tracking-[0.35em] text-[#22130a] uppercase placeholder-[#a3855d] shadow-[inset_0_3px_0_rgba(0,0,0,0.18)] outline-none transition focus:border-[#f5b727] focus:bg-[#fff6e3]"
              />
            </div>

            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  setLocalError(null);
                  setMode("select");
                }}
                className="w-1/3 border-4 border-[#1a0d06] bg-[#3d2111] py-3 font-pixel text-[10px] text-[#e7cfa2] shadow-[inset_0_2px_0_rgba(255,215,150,0.15),0_4px_0_#120804] transition hover:bg-[#522d18] active:translate-y-0.5 cursor-pointer"
              >
                ZURÜCK
              </button>
              <button
                type="submit"
                className="w-2/3 border-4 border-[#1a0d06] bg-[#38b764] py-3 font-pixel text-[10px] text-[#101c12] shadow-[inset_0_3px_0_#7be09b,inset_0_-3px_0_#227a40,0_4px_0_#120804] transition hover:bg-[#46ca73] active:translate-y-0.5 cursor-pointer"
              >
                TISCH BETRETEN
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
