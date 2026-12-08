import type { LobbyState } from "../../../../shared/types/socket.types";

interface WaitingRoomProps {
  lobby: LobbyState;
  currentSocketId?: string;
  onLeaveLobby: () => void;
  onStartGame: () => void;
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
    <div
      style={{ imageRendering: "pixelated" }}
      className="font-retro relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#1a0e08] bg-[radial-gradient(ellipse_at_50%_46%,rgba(255,164,45,0.22)_0%,rgba(128,56,16,0.14)_40%,rgba(14,8,4,0.92)_82%),repeating-linear-gradient(90deg,#23130b_0px,#23130b_72px,#140b06_72px,#140b06_84px,#2a170d_84px,#2a170d_156px,#140b06_156px,#140b06_168px),repeating-linear-gradient(0deg,rgba(255,205,135,0.03)_0px,rgba(255,205,135,0.03)_4px,rgba(10,5,2,0.25)_4px,rgba(10,5,2,0.25)_12px)] px-4 text-[#f4e3c1] select-none"
    >
      {/* Oberer 8-Bit Deckenbalken der Taverne */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-10 h-5 border-b-4 border-[#120904] bg-[#2e180d] shadow-[0_4px_12px_rgba(0,0,0,0.65)]"
      />

      {/* Wandfackeln & Bierfässer */}
      <TavernTorch side="left" />
      <TavernTorch side="right" />
      <TavernBarrel className="fixed bottom-8 left-6 z-10" />
      <TavernBarrel className="fixed bottom-8 right-6 z-10" />

      {/* Dezent-retro 8-Bit Scanline-Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10 bg-[repeating-linear-gradient(to_bottom,rgba(0,0,0,0.15)_0px,rgba(0,0,0,0.15)_2px,transparent_2px,transparent_6px)]"
      />

      {/* Haupttafel im 8-Bit-Tavernen-Look */}
      <div className="relative z-20 w-full max-w-md border-4 border-[#1a0d06] bg-[#2c170c]/95 p-6 sm:p-8 shadow-[inset_0_4px_0_rgba(255,214,138,0.22),inset_0_-4px_0_rgba(12,5,2,0.7),0_10px_0_#0d0603,0_20px_35px_rgba(0,0,0,0.75)]">
        {/* Pergament-Schild mit Lobby-Code */}
        <div className="mb-6 border-4 border-[#1a0d06] bg-[#f2dfb6] px-4 py-5 text-center text-[#22130a] shadow-[inset_0_0_0_3px_#c8ad7a,0_5px_0_#120804]">
          <span className="inline-block border-2 border-[#1a0d06] bg-[#38b764] px-2.5 py-1 font-pixel text-[9px] font-bold tracking-wider text-[#101c12] uppercase shadow-[0_2px_0_#1a0d06]">
            Warteraum
          </span>
          <h2 className="mt-3 font-pixel text-[10px] tracking-widest text-[#5c361b] uppercase">
            Tisch-Code
          </h2>
          <p className="mt-2 font-pixel text-2xl sm:text-3xl tracking-[0.35em] text-[#22130a] drop-shadow-[2px_2px_0_#c8ad7a]">
            {lobby.code}
          </p>
        </div>

        {/* Spielerliste am Tavernen-Tisch */}
        <div className="mb-6">
          <h3 className="mb-2.5 font-pixel text-[10px] tracking-wide text-[#f5c451] uppercase">
            Gäste am Tisch ({lobby.players.length}/6)
          </h3>
          <ul className="space-y-2.5">
            {lobby.players.map((player) => (
              <li
                key={player.id}
                className="flex items-center justify-between border-4 border-[#1a0d06] bg-[#1c0e07]/90 px-4 py-2.5 shadow-[inset_0_2px_0_rgba(255,214,138,0.12),0_4px_0_#0d0603]"
              >
                <span className="text-xl font-bold text-[#f5e4c3]">
                  {player.name}
                  {player.id === currentSocketId && (
                    <span className="ml-2 font-pixel text-[9px] text-[#f5b727]">
                      (DU)
                    </span>
                  )}
                </span>
                {player.isHost && (
                  <span className="border-2 border-[#1a0d06] bg-[#f5b727] px-2 py-0.5 font-pixel text-[9px] font-bold text-[#1a0d06] shadow-[0_2px_0_#1a0d06]">
                    HOST
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>

        {/* Start-Button (für Host) oder Wartehinweis */}
        {isHost ? (
          <button
            onClick={onStartGame}
            disabled={!canStart}
            className="mb-3.5 w-full border-4 border-[#1a0d06] bg-[#f5b727] py-3.5 font-pixel text-[11px] text-[#1a0d06] shadow-[inset_0_3px_0_#ffe484,inset_0_-3px_0_#b87808,0_5px_0_#120804] transition hover:bg-[#ffca3a] active:translate-y-1 disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
          >
            {canStart ? "SPIEL STARTEN" : "WARTE AUF MIN. 2 SPIELER"}
          </button>
        ) : (
          <div className="mb-3.5 border-2 border-dashed border-[#f5c451]/45 bg-[#1a0d06]/70 px-3 py-2.5 text-center font-pixel text-[9px] leading-relaxed text-[#e7cfa2]">
            WARTE DARAUF, DASS DER HOST DIE RUNDE STARTET…
          </div>
        )}

        {/* Lobby verlassen */}
        <button
          onClick={onLeaveLobby}
          className="w-full border-4 border-[#1a0d06] bg-[#5c3018] py-3 font-pixel text-[10px] text-[#f5e4c3] shadow-[inset_0_3px_0_rgba(255,215,150,0.2),inset_0_-3px_0_#2c1509,0_4px_0_#120804] transition hover:bg-[#733d20] active:translate-y-0.5 cursor-pointer"
        >
          TISCH VERLASSEN
        </button>
      </div>
    </div>
  );
}
