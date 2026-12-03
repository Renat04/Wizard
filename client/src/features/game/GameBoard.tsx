import { useState } from "react";
import type { Card, CardSuit } from "../../../../shared/logic/card.types";
import type { GameState } from "../../../../shared/logic/game.types";
import { getPlayableCards } from "../../../../shared/logic/round";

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

const SUIT_LABEL: Record<CardSuit, string> = {
  purple: "Lila",
  blue: "Blau",
  orange: "Orange",
  red: "Rot",
};

const SUIT_BADGE_STYLE: Record<CardSuit, string> = {
  purple: "border-purple-500/40 bg-purple-500/15 text-purple-300",
  blue: "border-sky-500/40 bg-sky-500/15 text-sky-300",
  orange: "border-orange-500/40 bg-orange-500/15 text-orange-300",
  red: "border-rose-500/40 bg-rose-500/15 text-rose-300",
};
function formatCardTitle(card: Card): string {
  if (card.kind === "number") {
    return `${SUIT_LABEL[card.suit]} ${card.value}`;
  }
  return card.special === "wizard" ? "Zauberer (W)" : "Narr (N)";
}

function getCardBadgeClass(card: Card): string {
  if (card.kind === "number") {
    return SUIT_BADGE_STYLE[card.suit];
  }
  if (card.special === "wizard") {
    return "border-purple-400/50 bg-purple-500/20 text-purple-200";
  }
  return "border-slate-600 bg-slate-800 text-slate-300";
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

  const me = gameState.players.find((p) => p.playerId === currentSocketId);
  const isMyTurn = gameState.currentTurnPlayerId === currentSocketId;
  const currentTurnPlayer = gameState.players.find(
    (p) => p.playerId === gameState.currentTurnPlayerId,
  );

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
    <div className="min-h-screen bg-linear-to-br from-slate-950 via-indigo-950 to-slate-900 px-4 py-6 text-slate-100">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Kopfzeile */}
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/90 px-5 py-4 shadow-xl">
          <div>
            <p className="text-xs font-semibold tracking-widest text-amber-400 uppercase">
              Lobby {gameState.lobbyCode} · Runde {gameState.roundNumber} /{" "}
              {gameState.maxRounds}
            </p>
            <h1 className="mt-0.5 text-xl font-bold text-white">
              Trumpf: {trumpDisplay}
              {gameState.trumpCard && (
                <span className="ml-2 text-sm font-normal text-slate-400">
                  (Karte: {formatCardTitle(gameState.trumpCard)})
                </span>
              )}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <span className="rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-1.5 text-xs font-semibold text-slate-300">
              {gameState.phase === "bidding" && "Ansagephase"}
              {gameState.phase === "playing" && "Stichphase"}
              {gameState.phase === "round_end" && "Rundenende"}
              {gameState.phase === "game_over" && "Spiel beendet"}
            </span>
            <button
              onClick={onLeaveLobby}
              className="rounded-xl border border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-300 transition hover:bg-slate-800 cursor-pointer"
            >
              Verlassen
            </button>
          </div>
        </header>

        {gameError && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/15 px-4 py-3 text-sm text-rose-200">
            {gameError}
          </div>
        )}

        {/* Spielerübersicht */}
        <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {gameState.players.map((player) => {
            const activeTurn =
              gameState.currentTurnPlayerId === player.playerId &&
              (gameState.phase === "bidding" || gameState.phase === "playing");
            return (
              <div
                key={player.playerId}
                className={`rounded-2xl border p-4 transition ${
                  activeTurn
                    ? "border-amber-400/70 bg-slate-900 shadow-lg shadow-amber-500/10"
                    : "border-slate-800 bg-slate-900/70"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white">
                    {player.name}
                    {player.playerId === currentSocketId && (
                      <span className="ml-1.5 text-xs text-slate-400">
                        (Du)
                      </span>
                    )}
                  </span>
                  {activeTurn && (
                    <span className="rounded-md bg-amber-500/20 px-2 py-0.5 text-xs font-semibold text-amber-300">
                      Am Zug
                    </span>
                  )}
                </div>
                <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
                  <span>
                    Ansage: {player.bid === null ? "–" : player.bid} · Stiche:{" "}
                    {player.tricksWon}
                  </span>
                  <span className="font-semibold text-amber-300">
                    {player.score} Pkt
                  </span>
                </div>
              </div>
            );
          })}
        </section>

        {/* Aktueller Stich & Phasen-Aktionen */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 shadow-xl">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold tracking-wide text-slate-300 uppercase">
              Aktueller Stich
            </h2>
            <p className="text-xs text-slate-400">
              {currentTurnPlayer
                ? `Am Zug: ${currentTurnPlayer.name}`
                : "Warte auf Aktion"}
            </p>
          </div>

          {gameState.trickCards.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-800 py-8 text-center text-sm text-slate-500">
              Noch keine Karten im aktuellen Stich ausgespielt.
            </p>
          ) : (
            <div className="flex flex-wrap gap-3">
              {gameState.trickCards.map((entry) => {
                const owner = gameState.players.find(
                  (p) => p.playerId === entry.playerId,
                );
                return (
                  <div
                    key={`${entry.playerId}-${entry.card.id}`}
                    className={`min-w-28 rounded-xl border px-4 py-3 text-center ${getCardBadgeClass(entry.card)}`}
                  >
                    <p className="text-[11px] opacity-80">
                      {owner?.name ?? entry.playerId}
                    </p>
                    <p className="mt-1 text-sm font-bold">
                      {formatCardTitle(entry.card)}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {/* Trumpfwahl, falls Trumpfkarte ein Zauberer ist */}
          {gameState.trumpCard?.kind === "special" &&
            gameState.trumpCard.special === "wizard" &&
            gameState.trumpSuit === "none" && (
              <div className="mt-5 rounded-xl border border-purple-500/30 bg-purple-950/30 p-4">
                <p className="text-xs font-semibold text-purple-200">
                  Trumpfkarte ist ein Zauberer – Trumpffarbe festlegen:
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {(["red", "blue", "orange", "purple"] as const).map(
                    (suit) => (
                      <button
                        key={suit}
                        onClick={() => onChooseTrump(suit)}
                        className="rounded-lg border border-purple-400/40 bg-purple-500/20 px-3 py-1.5 text-xs font-semibold text-purple-100 transition hover:bg-purple-500/30 cursor-pointer"
                      >
                        {SUIT_LABEL[suit]}
                      </button>
                    ),
                  )}
                </div>
              </div>
            )}

          {/* Ansage-Formular in Bidding-Phase */}
          {gameState.phase === "bidding" && isMyTurn && (
            <form
              onSubmit={handleBidSubmit}
              className="mt-5 flex flex-wrap items-center gap-3 rounded-xl border border-slate-800 bg-slate-950/70 p-4"
            >
              <label className="text-sm font-medium text-slate-200">
                Deine Stichansage (0–{gameState.cardsPerPlayer}):
              </label>
              <input
                type="number"
                min={0}
                max={gameState.cardsPerPlayer}
                value={bidInput}
                onChange={(e) => setBidInput(Number(e.target.value))}
                className="w-20 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm text-white"
              />
              <button
                type="submit"
                className="rounded-xl bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-amber-400 cursor-pointer"
              >
                Ansage bestätigen
              </button>
            </form>
          )}

          {/* Rundenende / Spielende */}
          {gameState.phase === "round_end" && (
            <div className="mt-5 flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
              <p className="text-sm font-medium text-emerald-200">
                Runde {gameState.roundNumber} beendet – Punkte wurden
                aktualisiert.
              </p>
              <button
                onClick={onNextRound}
                className="rounded-xl bg-emerald-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-300 cursor-pointer"
              >
                Nächste Runde
              </button>
            </div>
          )}

          {gameState.phase === "game_over" && (
            <div className="mt-5 flex items-center justify-between rounded-xl border border-amber-500/40 bg-amber-500/15 p-4">
              <p className="text-sm font-semibold text-amber-200">
                Alle {gameState.maxRounds} Runden sind gespielt!
              </p>
              <button
                onClick={onLeaveLobby}
                className="rounded-xl bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-amber-300 cursor-pointer"
              >
                Zur Startseite
              </button>
            </div>
          )}
        </section>

        {/* Eigene Handkarten */}
        {me && (
          <section className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-semibold tracking-wide text-slate-300 uppercase">
                Deine Handkarten ({me.hand.length})
              </h2>
              {gameState.phase === "playing" && (
                <span className="text-xs text-slate-400">
                  {isMyTurn
                    ? "Wähle eine gültige Karte zum Ausspielen"
                    : "Warte auf deinen Zug"}
                </span>
              )}
            </div>

            {me.hand.length === 0 ? (
              <p className="text-sm text-slate-500">Keine Handkarten mehr.</p>
            ) : (
              <div className="flex flex-wrap gap-3">
                {me.hand.map((card) => {
                  const canPlay =
                    gameState.phase === "playing" &&
                    isMyTurn &&
                    playableIds.has(card.id);
                  return (
                    <button
                      key={card.id}
                      disabled={!canPlay}
                      onClick={() => onPlayCard(card.id)}
                      className={`min-w-28 rounded-xl border px-4 py-3 text-center font-bold transition ${getCardBadgeClass(card)} ${
                        canPlay
                          ? "hover:-translate-y-1 hover:brightness-110 cursor-pointer"
                          : "opacity-45 cursor-not-allowed"
                      }`}
                    >
                      {formatCardTitle(card)}
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
