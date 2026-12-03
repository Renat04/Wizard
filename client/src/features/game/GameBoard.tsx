import { useState, type CSSProperties } from "react";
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
    "border-purple-400/50 bg-purple-500/20 text-purple-200 hover:bg-purple-500/35",
  blue: "border-sky-400/50 bg-sky-500/20 text-sky-200 hover:bg-sky-500/35",
  orange:
    "border-orange-400/50 bg-orange-500/20 text-orange-200 hover:bg-orange-500/35",
  red: "border-rose-400/50 bg-rose-500/20 text-rose-200 hover:bg-rose-500/35",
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
  };
}

function getHandCardStyle(index: number, total: number): CSSProperties {
  if (total <= 1) {
    return {};
  }
  const mid = (total - 1) / 2;
  const offset = index - mid;
  const angle = offset * 3.8;
  const liftY = Math.abs(offset) * Math.abs(offset) * 1.6;

  return {
    transform: `perspective(800px) rotateX(6deg) rotateZ(${angle}deg) translateY(${liftY}px)`,
    zIndex: index + 1,
  };
}

export function GameBoard({
  gameState,
  currentSocketId,
  gameError,
  onPlaceBid,
  onPlayCard,
  onChooseTrump,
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

  const isMyTurn = gameState.currentTurnPlayerId === currentSocketId;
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

  const handleBidSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isMyTurn || gameState.phase !== "bidding") return;
    const clamped = Math.max(0, Math.min(gameState.cardsPerPlayer, bidInput));
    onPlaceBid(clamped);
  };

  return (
    <div className="flex min-h-screen flex-col justify-between overflow-hidden bg-linear-to-b from-sky-500 via-cyan-700 to-slate-950 p-3 sm:p-5 text-slate-100 select-none">
      {/* Kopfzeile */}
      <header className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/20 bg-slate-950/65 px-4 py-2.5 shadow-xl backdrop-blur">
        <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm">
          <span className="rounded-lg bg-amber-400/20 px-2.5 py-1 font-extrabold tracking-wider text-amber-300 uppercase">
            {gameState.lobbyCode}
          </span>
          <span className="font-bold text-white">
            Runde {gameState.roundNumber}/{gameState.maxRounds}
          </span>
          <span className="text-slate-200">
            Trumpf: <strong className="text-amber-300">{trumpDisplay}</strong>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-lg border border-white/15 bg-slate-900/80 px-2.5 py-1 text-xs font-semibold text-slate-200">
            {gameState.phase === "bidding" && "Ansagephase"}
            {gameState.phase === "playing" && "Stichphase"}
            {gameState.phase === "round_end" && "Rundenende"}
            {gameState.phase === "game_over" && "Spiel beendet"}
          </span>
          <button
            onClick={onLeaveLobby}
            className="rounded-xl border border-white/20 bg-slate-900/75 px-3 py-1 text-xs font-semibold text-slate-200 transition hover:bg-slate-800 cursor-pointer"
          >
            Verlassen
          </button>
        </div>
      </header>

      {gameError && (
        <div className="mx-auto mt-2 w-full max-w-md rounded-xl border border-rose-400/40 bg-rose-500/20 px-4 py-2 text-center text-xs font-semibold text-rose-100">
          {gameError}
        </div>
      )}

      {/* 2.5D-Spieltisch & Sitzplätze */}
      <main className="relative mx-auto my-2 flex w-full max-w-6xl flex-1 items-center justify-center min-h-[26rem]">
        {/* Unterer 2,5D-Sockel / Tischkante */}
        <div
          style={{
            transform: "perspective(1100px) rotateX(22deg) translateY(18px)",
          }}
          className="pointer-events-none absolute h-[22rem] sm:h-[25rem] w-full max-w-6xl rounded-[999px] bg-emerald-950/90 shadow-[0_32px_60px_rgba(0,0,0,0.65)]"
        />

        {/* Haupt-Tischplatte in 2,5D-Perspektive */}
        <div
          style={{
            transform: "perspective(1100px) rotateX(20deg)",
          }}
          className="relative h-[22rem] sm:h-[25rem] w-full max-w-6xl rounded-[999px] border-8 border-lime-200/40 bg-radial from-lime-400 via-emerald-500 to-teal-700 shadow-[inset_0_6px_22px_rgba(255,255,255,0.35),inset_0_-14px_28px_rgba(6,78,59,0.75)]"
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
                    className="-rotate-6 border-white/50 shadow-[0_12px_20px_rgba(0,0,0,0.55)]"
                  />
                  <div className="-ml-14 rotate-6">
                    <PlayingCard
                      card={gameState.trumpCard}
                      size="md"
                      style={{ imageRendering: "pixelated" }}
                      className="ring-2 ring-amber-300 shadow-[0_14px_24px_rgba(0,0,0,0.6)]"
                    />
                  </div>
                </div>
                <span className="rounded-full bg-slate-950/85 px-2.5 py-0.5 text-[11px] font-extrabold tracking-wide text-amber-300 uppercase shadow">
                  Trumpf
                </span>
              </div>
            )}

            <div className="relative flex min-h-36 min-w-44 items-center justify-center">
              {gameState.trickCards.length === 0 ? (
                <div className="rounded-2xl border-2 border-dashed border-white/40 bg-slate-950/25 px-5 py-6 text-center text-xs font-bold text-white/85">
                  Stichbereich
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
                          className="shadow-[0_14px_24px_rgba(0,0,0,0.55)]"
                        />
                        <span className="mt-1 rounded bg-slate-950/85 px-1.5 py-0.5 text-[10px] font-bold text-white">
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
                  className={`flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-2xl border-2 text-lg font-black shadow-[0_10px_20px_rgba(0,0,0,0.5)] ${
                    activeTurn
                      ? "border-amber-300 bg-amber-400 text-slate-950 ring-4 ring-amber-300/40"
                      : "border-white/80 bg-slate-900 text-white"
                  }`}
                >
                  {opponent.name.slice(0, 2).toUpperCase()}
                </div>
                <span className="mt-1 max-w-24 truncate rounded-md bg-slate-950/85 px-2 py-0.5 text-[11px] font-bold text-white shadow">
                  {opponent.name}
                </span>
                <span className="mt-0.5 rounded bg-slate-950/75 px-1.5 py-0.5 text-[10px] font-semibold text-amber-200">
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
            <div className="absolute bottom-2 z-30 rounded-2xl border border-purple-300/50 bg-slate-950/90 px-4 py-2.5 shadow-2xl backdrop-blur">
              <p className="mb-1.5 text-center text-xs font-bold text-purple-200">
                Trumpf-Zauberer – Farbe wählen:
              </p>
              <div className="flex gap-2">
                {(["purple", "blue", "orange", "red"] as const).map((suit) => (
                  <button
                    key={suit}
                    onClick={() => onChooseTrump(suit)}
                    className={`rounded-lg border px-3 py-1 text-xs font-extrabold transition cursor-pointer ${SUIT_BUTTON_STYLE[suit]}`}
                  >
                    {SUIT_LABEL[suit]}
                  </button>
                ))}
              </div>
            </div>
          )}

        {gameState.phase === "bidding" && isMyTurn && (
          <form
            onSubmit={handleBidSubmit}
            className="absolute bottom-2 z-30 flex items-center gap-2.5 rounded-2xl border border-amber-300/60 bg-slate-950/90 px-4 py-2.5 shadow-2xl backdrop-blur"
          >
            <label className="text-xs font-bold text-amber-200">
              Ansage (0–{gameState.cardsPerPlayer}):
            </label>
            <input
              type="number"
              min={0}
              max={gameState.cardsPerPlayer}
              value={bidInput}
              onChange={(e) => setBidInput(Number(e.target.value))}
              className="w-14 rounded-lg border border-slate-600 bg-slate-900 px-2 py-1 text-center text-sm font-bold text-white"
            />
            <button
              type="submit"
              className="rounded-xl bg-amber-400 px-3.5 py-1.5 text-xs font-extrabold text-slate-950 transition hover:bg-amber-300 cursor-pointer"
            >
              OK
            </button>
          </form>
        )}

        {gameState.phase === "round_end" && (
          <div className="absolute bottom-2 z-30 flex items-center gap-3 rounded-2xl border border-emerald-300/50 bg-slate-950/90 px-4 py-2.5 shadow-2xl backdrop-blur">
            <span className="text-xs font-bold text-emerald-200">
              Runde {gameState.roundNumber} beendet
            </span>
            <button
              onClick={onNextRound}
              className="rounded-xl bg-emerald-400 px-3.5 py-1.5 text-xs font-extrabold text-slate-950 transition hover:bg-emerald-300 cursor-pointer"
            >
              Nächste Runde
            </button>
          </div>
        )}

        {gameState.phase === "game_over" && (
          <div className="absolute bottom-2 z-30 flex items-center gap-3 rounded-2xl border border-amber-300/60 bg-slate-950/90 px-4 py-2.5 shadow-2xl backdrop-blur">
            <span className="text-xs font-extrabold text-amber-200">
              Spiel beendet!
            </span>
            <button
              onClick={onLeaveLobby}
              className="rounded-xl bg-amber-400 px-3.5 py-1.5 text-xs font-extrabold text-slate-950 transition hover:bg-amber-300 cursor-pointer"
            >
              Lobby
            </button>
          </div>
        )}
      </main>

      {/* Eigener Avatar + größere Handkarten im Vordergrund */}
      {me && (
        <footer className="relative z-30 mx-auto flex w-full max-w-5xl flex-col sm:flex-row items-center justify-center gap-4 pb-1">
          <div className="flex flex-col items-center">
            <div
              className={`flex h-12 w-12 items-center justify-center rounded-2xl border-2 text-sm font-black shadow-[0_10px_20px_rgba(0,0,0,0.5)] ${
                isMyTurn
                  ? "border-amber-300 bg-amber-400 text-slate-950 ring-4 ring-amber-300/40"
                  : "border-amber-300/80 bg-slate-900 text-amber-300"
              }`}
            >
              {me.name.slice(0, 2).toUpperCase()}
            </div>
            <span className="mt-1 rounded-md bg-slate-950/85 px-2 py-0.5 text-[11px] font-bold text-white">
              {me.name} (Du)
            </span>
            <span className="text-[10px] font-semibold text-amber-200">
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
