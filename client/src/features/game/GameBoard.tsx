import { useState, type CSSProperties, type FormEvent } from "react";
import type { CardSuit } from "../../../../shared/logic/card.types";
import type {
  GameState,
  PlayerGameState,
} from "../../../../shared/logic/game.types";
import { getPlayableCards } from "../../../../shared/logic/round";
import { PlayingCard } from "./PlayingCard";

interface GameBoardProps {
  gameState: GameState;
  currentSocketId?: string;
  gameError: string | null;
  onPlaceBid: (bid: number) => void;
  onPlayCard: (cardId: string) => void;
  onChooseTrump: (suit: CardSuit) => void;
  onFinishTrick: () => void;
  onNextRound: () => void;
  onLeaveLobby: () => void;
}

interface SeatCoords {
  x: number;
  y: number;
}

const TABLE_CENTER_X = 50;

const SUIT_LABEL: Record<CardSuit, string> = {
  purple: "Lila",
  blue: "Blau",
  orange: "Orange",
  red: "Rot",
};

const SUIT_BUTTON_STYLE: Record<CardSuit, string> = {
  purple:
    "border-amber-950 bg-purple-700 text-amber-100 shadow-[inset_0_2px_0_rgba(255,255,255,0.25),0_3px_0_#1a0d06] hover:bg-purple-600",
  blue: "border-amber-950 bg-sky-700 text-amber-100 shadow-[inset_0_2px_0_rgba(255,255,255,0.25),0_3px_0_#1a0d06] hover:bg-sky-600",
  orange:
    "border-amber-950 bg-orange-600 text-amber-100 shadow-[inset_0_2px_0_rgba(255,255,255,0.25),0_3px_0_#1a0d06] hover:bg-orange-500",
  red: "border-amber-950 bg-rose-700 text-amber-100 shadow-[inset_0_2px_0_rgba(255,255,255,0.25),0_3px_0_#1a0d06] hover:bg-rose-600",
};

function getOpponentSeatCoords(index: number, total: number): SeatCoords {
  if (total === 1) {
    return { x: 50, y: 12 };
  }

  if (total === 2) {
    const seats: SeatCoords[] = [
      { x: 14, y: 48 },
      { x: 86, y: 48 },
    ];
    return seats[index] ?? seats[0];
  }

  if (total === 3) {
    const seats: SeatCoords[] = [
      { x: 14, y: 53 },
      { x: 50, y: 11 },
      { x: 86, y: 53 },
    ];
    return seats[index] ?? seats[0];
  }

  const isLeft = index % 2 === 0;
  const sideIndex = Math.floor(index / 2);
  const sideCount = isLeft ? Math.ceil(total / 2) : Math.floor(total / 2);
  const y = 20 + ((sideIndex + 0.5) / Math.max(sideCount, 1)) * 56;

  return {
    x: isLeft ? 14 : 86,
    y,
  };
}

function getSeatPosition(coords: SeatCoords): CSSProperties {
  return {
    left: `${coords.x}%`,
    top: `${coords.y}%`,
    transform: "translate(-50%, -50%)",
  };
}

/**
 * Kippt Karten leicht zur horizontalen Tischmitte (x = 50), ohne sie
 * auf den Kopf zu stellen.
 */
function getInwardTiltAngle(fromX: number): number {
  const dx = TABLE_CENTER_X - fromX;
  const maxTilt = 10;
  return Math.max(-maxTilt, Math.min(maxTilt, -(dx / 40) * maxTilt));
}

function getOpponentCardFanStyle(
  cardIdx: number,
  totalCards: number,
  coords: SeatCoords,
): CSSProperties {
  const mid = (totalCards - 1) / 2;
  const offset = cardIdx - mid;
  const baseTilt = getInwardTiltAngle(coords.x);
  const fanSpread = offset * 4;
  const liftOffset = -Math.abs(offset) * 1.5;

  return {
    transform: `rotate(${baseTilt + fanSpread}deg) translateY(${liftOffset}px)`,
    zIndex: cardIdx + 1,
    imageRendering: "pixelated",
  };
}

function getHandCardStyle(index: number, total: number): CSSProperties {
  if (total <= 1) {
    return { imageRendering: "pixelated" };
  }
  const mid = (total - 1) / 2;
  const offset = index - mid;
  const angle = offset * 3.8;
  const liftY = Math.abs(offset) * Math.abs(offset) * 1.6;

  return {
    transform: `perspective(800px) rotateX(6deg) rotateZ(${angle}deg) translateY(${liftY}px)`,
    zIndex: index + 1,
    imageRendering: "pixelated",
  };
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

export function GameBoard({
  gameState,
  currentSocketId,
  gameError,
  onPlaceBid,
  onPlayCard,
  onChooseTrump,
  onFinishTrick,
  onNextRound,
  onLeaveLobby,
}: GameBoardProps) {
  const [bidInput, setBidInput] = useState<number>(0);

  const myIndex = gameState.players.findIndex(
    (p) => p.playerId === currentSocketId,
  );
  const rotatedPlayers: PlayerGameState[] =
    myIndex >= 0
      ? [
          ...gameState.players.slice(myIndex),
          ...gameState.players.slice(0, myIndex),
        ]
      : gameState.players;

  const me = rotatedPlayers[0];
  const opponents = rotatedPlayers.slice(1);

  const isTrickComplete =
    gameState.phase === "playing" &&
    gameState.trickCards.length === gameState.players.length;

  const isMyTurn =
    !isTrickComplete && gameState.currentTurnPlayerId === currentSocketId;

  const playableCards =
    me && gameState.phase === "playing" && isMyTurn
      ? getPlayableCards(me.hand, gameState.trickCards)
      : [];
  const playableIds = new Set(playableCards.map((c) => c.id));

  const trumpDisplay =
    gameState.trumpSuit === "none"
      ? "Kein Trumpf"
      : gameState.trumpSuit === "all"
        ? "Alle Farben"
        : SUIT_LABEL[gameState.trumpSuit];

  const handleBidSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!isMyTurn || gameState.phase !== "bidding") return;
    const clamped = Math.max(0, Math.min(gameState.cardsPerPlayer, bidInput));
    onPlaceBid(clamped);
  };

  return (
    <div
      style={{ imageRendering: "pixelated" }}
      className="font-retro relative flex min-h-screen flex-col justify-between overflow-hidden bg-[#1a0e08] bg-[radial-gradient(ellipse_at_50%_46%,rgba(255,164,45,0.22)_0%,rgba(128,56,16,0.14)_40%,rgba(14,8,4,0.92)_82%),repeating-linear-gradient(90deg,#23130b_0px,#23130b_72px,#140b06_72px,#140b06_84px,#2a170d_84px,#2a170d_156px,#140b06_156px,#140b06_168px),repeating-linear-gradient(0deg,rgba(255,205,135,0.03)_0px,rgba(255,205,135,0.03)_4px,rgba(10,5,2,0.25)_4px,rgba(10,5,2,0.25)_12px)] p-3 sm:p-5 text-[#f4e3c1] select-none"
    >
      {/* Oberer 8-Bit Deckenbalken der Taverne */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-10 h-5 border-b-4 border-[#120904] bg-[#2e180d] shadow-[0_4px_12px_rgba(0,0,0,0.65)]"
      />

      {/* Linke & rechte Wandfackel in der Taverne */}
      <TavernTorch side="left" />
      <TavernTorch side="right" />

      {/* 8-Bit Bierfässer im Hintergrund links & rechts */}
      <TavernBarrel className="fixed bottom-8 left-6 z-10" />
      <TavernBarrel className="fixed bottom-8 right-6 z-10" />

      {/* Dezent-retro 8-Bit Scanline-Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10 bg-[repeating-linear-gradient(to_bottom,rgba(0,0,0,0.15)_0px,rgba(0,0,0,0.15)_2px,transparent_2px,transparent_6px)]"
      />

      {/* Kopfzeile */}
      <header className="relative z-20 mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 border-4 border-[#1a0d06] bg-[#2c170c]/95 px-4 py-2.5 shadow-[inset_0_3px_0_rgba(255,214,138,0.2),0_6px_0_#0d0603]">
        <div className="flex flex-wrap items-center gap-3 text-sm sm:text-base">
          <span className="border-2 border-[#1a0d06] bg-[#f5b727] px-2.5 py-0.5 font-pixel text-[10px] sm:text-xs font-bold tracking-wider text-[#1a0d06] uppercase shadow-[0_3px_0_#1a0d06]">
            TISCH {gameState.lobbyCode}
          </span>
          <span className="font-pixel text-[10px] sm:text-xs text-[#f6dfa8]">
            RUNDE {gameState.roundNumber}/{gameState.maxRounds}
          </span>
          <span className="text-base sm:text-lg text-[#e7cfa2]">
            Trumpf:{" "}
            <strong className="font-pixel text-[10px] sm:text-xs text-[#ffbe3b]">
              {trumpDisplay}
            </strong>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="border-2 border-[#1a0d06] bg-[#1c0e07] px-2.5 py-1 font-pixel text-[10px] text-[#f2dfb6]">
            {gameState.phase === "bidding" && "ANSAGE"}
            {gameState.phase === "playing" && "STICH"}
            {gameState.phase === "round_end" && "RUNDENENDE"}
            {gameState.phase === "game_over" && "ENDE"}
          </span>
          <button
            onClick={onLeaveLobby}
            className="border-2 border-[#1a0d06] bg-[#5c3018] px-3 py-1 font-pixel text-[10px] text-[#f5e4c3] shadow-[inset_0_2px_0_rgba(255,215,150,0.22),0_3px_0_#1a0d06] transition hover:bg-[#733d20] active:translate-y-0.5 cursor-pointer"
          >
            VERLASSEN
          </button>
        </div>
      </header>

      {gameError && (
        <div className="relative z-20 mx-auto mt-2 w-full max-w-md border-4 border-[#1a0d06] bg-[#7f1d1d] px-4 py-2 text-center font-pixel text-[10px] text-amber-100 shadow-[0_4px_0_#1a0d06]">
          {gameError}
        </div>
      )}

      {/* 8-Bit Tavernen-Holztisch & Sitzplätze */}
      <main className="relative z-20 mx-auto my-2 flex w-full max-w-6xl flex-1 items-center justify-center min-h-[26rem]">
        {/* Unterer 2,5D-Holzsockel / Tischkante */}
        <div
          style={{
            transform: "perspective(1100px) rotateX(22deg) translateY(18px)",
          }}
          className="pointer-events-none absolute h-[22rem] sm:h-[25rem] w-full max-w-6xl rounded-[999px] border-4 border-[#120904] bg-[#221007] shadow-[0_32px_60px_rgba(0,0,0,0.82)]"
        />

        {/* Haupt-Tavernentisch aus massivem 8-Bit-Eichenholz */}
        <div
          style={{
            transform: "perspective(1100px) rotateX(20deg)",
          }}
          className="relative h-[22rem] sm:h-[25rem] w-full max-w-6xl rounded-[999px] border-8 border-[#1a0d06] bg-[repeating-linear-gradient(0deg,rgba(255,216,156,0.05)_0px,rgba(255,216,156,0.05)_4px,rgba(20,9,4,0.24)_4px,rgba(20,9,4,0.24)_10px),repeating-linear-gradient(90deg,rgba(255,205,130,0.025)_0px,rgba(255,205,130,0.025)_6px,rgba(15,7,3,0.16)_6px,rgba(15,7,3,0.16)_14px),radial-gradient(circle_at_50%_45%,#9c582d_0%,#68371b_58%,#3e1f0e_100%)] shadow-[inset_0_0_0_4px_#ba6e3c,inset_0_10px_24px_rgba(255,192,104,0.24),inset_0_-16px_30px_rgba(16,7,3,0.82)]"
        >
          {/* Tischmitte: Deck/Trumpf & Stichkarten */}
          <div className="absolute inset-0 flex items-center justify-center gap-6 sm:gap-10">
            {gameState.trumpCard && (
              <div className="flex flex-col items-center gap-1.5">
                <div className="relative flex items-center">
                  <PlayingCard
                    faceDown
                    size="md"
                    style={{ imageRendering: "pixelated" }}
                    className="-rotate-6 border-2 border-[#1a0d06] shadow-[0_12px_20px_rgba(0,0,0,0.65)]"
                  />
                  <div className="-ml-14 rotate-6">
                    <PlayingCard
                      card={gameState.trumpCard}
                      size="md"
                      style={{ imageRendering: "pixelated" }}
                      className="border-2 border-[#f5b727] shadow-[0_14px_24px_rgba(0,0,0,0.75)]"
                    />
                  </div>
                </div>
                <span className="border-2 border-[#1a0d06] bg-[#f2dfb6] px-2.5 py-0.5 font-pixel text-[9px] font-bold tracking-wide text-[#22130a] uppercase shadow-[0_3px_0_#1a0d06]">
                  TRUMPF
                </span>
              </div>
            )}

            <div className="relative flex min-h-36 min-w-44 items-center justify-center">
              {gameState.trickCards.length === 0 ? (
                <div className="border-2 border-dashed border-[#f2dfb6]/65 bg-[#231209]/55 px-5 py-6 text-center font-pixel text-[10px] leading-relaxed text-[#f2dfb6]/90">
                  STICHBEREICH
                </div>
              ) : (
                <div className="flex items-center -space-x-8">
                  {gameState.trickCards.map((entry, idx) => {
                    const owner = gameState.players.find(
                      (p) => p.playerId === entry.playerId,
                    );
                    const ownerIdx = rotatedPlayers.findIndex(
                      (p) => p.playerId === entry.playerId,
                    );
                    const ownerX =
                      ownerIdx > 0
                        ? getOpponentSeatCoords(ownerIdx - 1, opponents.length)
                            .x
                        : TABLE_CENTER_X;
                    const tilt =
                      getInwardTiltAngle(ownerX) +
                      (idx - (gameState.trickCards.length - 1) / 2) * 6;

                    return (
                      <div
                        key={`${entry.playerId}-${entry.card.id}`}
                        style={{ transform: `rotate(${tilt}deg)` }}
                        className="flex flex-col items-center"
                      >
                        <PlayingCard
                          card={entry.card}
                          size="md"
                          style={{ imageRendering: "pixelated" }}
                          className="border-2 border-[#1a0d06] shadow-[0_14px_24px_rgba(0,0,0,0.65)]"
                        />
                        <span className="mt-1 border border-[#1a0d06] bg-[#f2dfb6] px-1.5 py-0.5 font-pixel text-[8px] font-bold text-[#22130a] shadow-[0_2px_0_#1a0d06]">
                          {owner?.name ?? "Spieler"}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Gegner mit zur Tischmitte geneigtem Kartenfächer & Avatar-Box */}
        {opponents.map((opponent, idx) => {
          const coords = getOpponentSeatCoords(idx, opponents.length);
          const activeTurn =
            !isTrickComplete &&
            gameState.currentTurnPlayerId === opponent.playerId &&
            (gameState.phase === "bidding" || gameState.phase === "playing");

          return (
            <div
              key={opponent.playerId}
              style={getSeatPosition(coords)}
              className="absolute z-20 flex flex-col items-center gap-2"
            >
              <div className="flex -space-x-14 sm:-space-x-16">
                {Array.from({ length: opponent.hand.length }).map(
                  (_, cardIdx) => (
                    <PlayingCard
                      key={cardIdx}
                      faceDown
                      size="sm"
                      style={getOpponentCardFanStyle(
                        cardIdx,
                        opponent.hand.length,
                        coords,
                      )}
                      className="shadow-[0_10px_16px_rgba(0,0,0,0.5)]"
                    />
                  ),
                )}
              </div>

              <div className="flex flex-col items-center">
                <div
                  className={`flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center border-4 border-[#1a0d06] font-pixel text-xs sm:text-sm font-bold shadow-[0_6px_0_#120804] ${
                    activeTurn
                      ? "bg-[#f5b727] text-[#1a0d06] ring-4 ring-[#ffbe3b]/45"
                      : "bg-[#2c170c] text-[#f5e4c3]"
                  }`}
                >
                  {opponent.name.slice(0, 2).toUpperCase()}
                </div>
                <span className="mt-1 max-w-28 truncate border-2 border-[#1a0d06] bg-[#24130a] px-2 py-0.5 font-pixel text-[9px] text-[#f5e4c3] shadow-[0_3px_0_#120804]">
                  {opponent.name}
                </span>
                <span className="mt-0.5 border border-[#1a0d06] bg-[#170c06]/95 px-1.5 py-0.5 text-sm text-[#f5c451]">
                  {opponent.bid ?? "–"} Ans · {opponent.tricksWon} St ·{" "}
                  {opponent.score} Pkt
                </span>
              </div>
            </div>
          );
        })}

        {/* Aktions-Overlays */}
        {gameState.trumpCard?.kind === "special" &&
          gameState.trumpCard.special === "wizard" &&
          gameState.trumpSuit === "none" && (
            <div className="absolute bottom-2 z-30 border-4 border-[#1a0d06] bg-[#f2dfb6] px-4 py-2.5 text-[#22130a] shadow-[inset_0_0_0_3px_#c8ad7a,0_6px_0_#120804]">
              <p className="mb-1.5 text-center font-pixel text-[10px] text-[#22130a]">
                TRUMPF-ZAUBERER – FARBE WÄHLEN:
              </p>
              <div className="flex gap-2">
                {(["purple", "blue", "orange", "red"] as const).map((suit) => (
                  <button
                    key={suit}
                    onClick={() => onChooseTrump(suit)}
                    className={`border-2 px-3 py-1 font-pixel text-[10px] transition cursor-pointer ${SUIT_BUTTON_STYLE[suit]}`}
                  >
                    {SUIT_LABEL[suit]}
                  </button>
                ))}
              </div>
            </div>
          )}

        {isTrickComplete && (
          <div className="absolute bottom-2 z-30 flex items-center gap-3 border-4 border-[#1a0d06] bg-[#f2dfb6] px-4 py-2.5 text-[#22130a] shadow-[inset_0_0_0_3px_#c8ad7a,0_6px_0_#120804]">
            <span className="font-pixel text-[10px] text-[#22130a]">
              ALLE KARTEN LIEGEN
            </span>
            <button
              onClick={onFinishTrick}
              className="border-2 border-[#1a0d06] bg-[#f5b727] px-3.5 py-1.5 font-pixel text-[10px] text-[#1a0d06] shadow-[inset_0_2px_0_#ffe484,0_3px_0_#1a0d06] transition hover:bg-[#ffca3a] active:translate-y-0.5 cursor-pointer"
            >
              STICH BEENDEN
            </button>
          </div>
        )}

        {gameState.phase === "bidding" && isMyTurn && (
          <form
            onSubmit={handleBidSubmit}
            className="absolute bottom-2 z-30 flex items-center gap-2.5 border-4 border-[#1a0d06] bg-[#f2dfb6] px-4 py-2.5 text-[#22130a] shadow-[inset_0_0_0_3px_#c8ad7a,0_6px_0_#120804]"
          >
            <label className="font-pixel text-[10px] text-[#22130a]">
              ANSAGE (0–{gameState.cardsPerPlayer}):
            </label>
            <input
              type="number"
              min={0}
              max={gameState.cardsPerPlayer}
              value={bidInput}
              onChange={(e) => setBidInput(Number(e.target.value))}
              className="w-14 border-2 border-[#1a0d06] bg-[#fff8e7] px-2 py-1 text-center font-pixel text-xs text-[#22130a]"
            />
            <button
              type="submit"
              className="border-2 border-[#1a0d06] bg-[#f5b727] px-3.5 py-1.5 font-pixel text-[10px] text-[#1a0d06] shadow-[inset_0_2px_0_#ffe484,0_3px_0_#1a0d06] transition hover:bg-[#ffca3a] active:translate-y-0.5 cursor-pointer"
            >
              OK
            </button>
          </form>
        )}

        {gameState.phase === "round_end" && (
          <div className="absolute bottom-2 z-30 flex items-center gap-3 border-4 border-[#1a0d06] bg-[#f2dfb6] px-4 py-2.5 text-[#22130a] shadow-[inset_0_0_0_3px_#c8ad7a,0_6px_0_#120804]">
            <span className="font-pixel text-[10px] text-[#22130a]">
              RUNDE {gameState.roundNumber} BEENDET
            </span>
            <button
              onClick={onNextRound}
              className="border-2 border-[#1a0d06] bg-[#38b764] px-3.5 py-1.5 font-pixel text-[10px] text-[#121a12] shadow-[inset_0_2px_0_#7be09b,0_3px_0_#1a0d06] transition hover:bg-[#46ca73] active:translate-y-0.5 cursor-pointer"
            >
              NÄCHSTE RUNDE
            </button>
          </div>
        )}

        {gameState.phase === "game_over" && (
          <div className="absolute bottom-2 z-30 flex items-center gap-3 border-4 border-[#1a0d06] bg-[#f2dfb6] px-4 py-2.5 text-[#22130a] shadow-[inset_0_0_0_3px_#c8ad7a,0_6px_0_#120804]">
            <span className="font-pixel text-[10px] text-[#22130a]">
              SPIEL BEENDET!
            </span>
            <button
              onClick={onLeaveLobby}
              className="border-2 border-[#1a0d06] bg-[#f5b727] px-3.5 py-1.5 font-pixel text-[10px] text-[#1a0d06] shadow-[inset_0_2px_0_#ffe484,0_3px_0_#1a0d06] transition hover:bg-[#ffca3a] active:translate-y-0.5 cursor-pointer"
            >
              LOBBY
            </button>
          </div>
        )}
      </main>

      {/* Eigener Avatar + größere Handkarten im Vordergrund */}
      {me && (
        <footer className="relative z-30 mx-auto flex w-full max-w-5xl flex-col sm:flex-row items-center justify-center gap-4 pb-1">
          <div className="flex flex-col items-center">
            <div
              className={`flex h-12 w-12 items-center justify-center border-4 border-[#1a0d06] font-pixel text-xs shadow-[0_6px_0_#120804] ${
                isMyTurn
                  ? "bg-[#f5b727] text-[#1a0d06] ring-4 ring-[#ffbe3b]/45"
                  : "bg-[#2c170c] text-[#f5b727]"
              }`}
            >
              {me.name.slice(0, 2).toUpperCase()}
            </div>
            <span className="mt-1 border-2 border-[#1a0d06] bg-[#24130a] px-2 py-0.5 font-pixel text-[9px] text-[#f5e4c3] shadow-[0_3px_0_#120804]">
              {me.name} (DU)
            </span>
            <span className="mt-0.5 border border-[#1a0d06] bg-[#170c06]/95 px-1.5 py-0.5 text-sm text-[#f5c451]">
              {me.bid ?? "–"} Ans · {me.tricksWon} St · {me.score} Pkt
            </span>
          </div>

          <div className="flex items-end justify-center -space-x-6 sm:-space-x-7 pt-3">
            {me.hand.map((card, idx) => {
              const canPlay =
                gameState.phase === "playing" &&
                isMyTurn &&
                playableIds.has(card.id);
              return (
                <PlayingCard
                  key={card.id}
                  card={card}
                  size="lg"
                  style={getHandCardStyle(idx, me.hand.length)}
                  disabled={gameState.phase === "playing" && !canPlay}
                  onClick={canPlay ? () => onPlayCard(card.id) : undefined}
                />
              );
            })}
          </div>
        </footer>
      )}
    </div>
  );
}
