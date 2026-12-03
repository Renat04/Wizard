import { useEffect, useState, type CSSProperties } from "react";
import type { Card } from "../../../../shared/logic/card.types";

interface PlayingCardProps {
  card?: Card;
  faceDown?: boolean;
  disabled?: boolean;
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
  style?: CSSProperties;
  onClick?: () => void;
}

const SIZE_CLASSES: Record<NonNullable<PlayingCardProps["size"]>, string> = {
  xs: "w-20 h-[7.25rem] sm:w-24 sm:h-[8.75rem]",
  sm: "w-24 h-[8.75rem] sm:w-28 sm:h-40",
  md: "w-24 h-[8.75rem] sm:w-28 sm:h-40",
  lg: "w-28 h-40 sm:w-32 sm:h-44",
};

function getCardImagePath(card?: Card, faceDown?: boolean): string {
  if (faceDown || !card) {
    return "/cards/back.png";
  }
  if (card.kind === "special") {
    return card.special === "wizard"
      ? "/cards/wizard.png"
      : "/cards/jester.png";
  }
  return `/cards/${card.suit}-${card.value}.png`;
}

export function PlayingCard({
  card,
  faceDown = false,
  disabled = false,
  size = "md",
  className = "",
  style,
  onClick,
}: PlayingCardProps) {
  const targetSrc = getCardImagePath(card, faceDown);
  const [imgSrc, setImgSrc] = useState<string>(targetSrc);

  useEffect(() => {
    setImgSrc(targetSrc);
  }, [targetSrc]);

  const isInteractive = Boolean(onClick) && !faceDown && !disabled;

  const label =
    faceDown || !card
      ? "Verdeckte Karte"
      : card.kind === "special"
        ? card.special === "wizard"
          ? "Zauberer"
          : "Narr"
        : `${card.suit} ${card.value}`;

  return (
    <button
      type="button"
      disabled={!isInteractive}
      onClick={isInteractive ? onClick : undefined}
      style={{
        ...style,
        imageRendering: style?.imageRendering ?? "pixelated",
      }}
      aria-label={label}
      className={`relative shrink-0 overflow-hidden rounded-lg border border-slate-700/80 bg-slate-950 shadow-xl transition-all duration-150 ${SIZE_CLASSES[size]} ${
        disabled
          ? "opacity-45 cursor-not-allowed"
          : isInteractive
            ? "hover:-translate-y-6 hover:scale-105 hover:z-30 hover:ring-2 hover:ring-amber-400 cursor-pointer"
            : "cursor-default"
      } ${className}`}
    >
      <img
        src={imgSrc}
        alt={label}
        draggable={false}
        onError={() => {
          if (imgSrc !== "/cards/back.png") {
            setImgSrc("/cards/back.png");
          }
        }}
        style={{ imageRendering: style?.imageRendering ?? "pixelated" }}
        className="h-full w-full object-contain select-none"
      />
    </button>
  );
}
