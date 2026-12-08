import { useState } from "react";

interface RulesProps {
  isOpen: boolean;
  onClose: () => void;
}

const RULE_STEPS = [
  {
    title: "1. Spielziel & Karten",
    text: "Gespielt wird mit 60 Karten: vier Farben (1–13) sowie 4 Zauberer (Z) und 4 Narren (N). In Runde 1 erhält jeder 1 Karte, in Runde 2 zwei Karten usw. – bis alle Karten verteilt sind.",
  },
  {
    title: "2. Trumpf & Stiche ansagen",
    text: "Nach dem Austeilen wird die oberste Karte des Reststapels aufgedeckt und bestimmt die Trumpffarbe (bei einem Zauberer wählt der Geber, bei einem Narr gibt es keinen Trumpf). Danach sagt jeder der Reihe nach an, wie viele Stiche er in dieser Runde machen wird.",
  },
  {
    title: "3. Karten ausspielen",
    text: "Die erste ausgespielte Farbe muss bedient werden, sofern man sie auf der Hand hat. Zauberer und Narren dürfen jederzeit gespielt werden. Ein Zauberer gewinnt immer den Stich (bei mehreren der zuerst gespielte), ein Narr verliert immer.",
  },
  {
    title: "4. Punktewertung",
    text: "Triffst du deine angesagte Stichzahl exakt, erhältst du 20 Basispunkte plus 10 Punkte pro gemachtem Stich. Liegst du daneben, verlierst du 10 Punkte pro Stich Abweichung.",
  },
];

export function Rules({ isOpen, onClose }: RulesProps) {
  const [step, setStep] = useState(0);

  if (!isOpen) return null;

  const current = RULE_STEPS[step];

  return (
    <div
      style={{ imageRendering: "pixelated" }}
      className="font-retro fixed inset-0 z-50 flex items-center justify-center bg-[#0d0603]/80 p-4 select-none"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md border-4 border-[#1a0d06] bg-[#2c170c] p-5 sm:p-6 text-[#f4e3c1] shadow-[inset_0_4px_0_rgba(255,214,138,0.22),inset_0_-4px_0_rgba(12,5,2,0.7),0_10px_0_#0d0603,0_20px_35px_rgba(0,0,0,0.8)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Kopfzeile */}
        <div className="flex items-center justify-between border-b-4 border-[#1a0d06] pb-3">
          <h2 className="font-pixel text-xs sm:text-sm text-[#f5b727]">
            SPIELREGELN – WIZARD
          </h2>
          <button
            onClick={onClose}
            className="border-2 border-[#1a0d06] bg-[#5c3018] px-2.5 py-1 font-pixel text-[10px] text-[#f5e4c3] shadow-[0_2px_0_#1a0d06] transition hover:bg-[#733d20] active:translate-y-0.5 cursor-pointer"
            aria-label="Schließen"
          >
            ✕
          </button>
        </div>

        {/* Pergament-Regelblatt */}
        <div className="my-5 min-h-36 border-4 border-[#1a0d06] bg-[#f2dfb6] p-4 text-[#22130a] shadow-[inset_0_0_0_3px_#c8ad7a,0_4px_0_#120804]">
          <h3 className="mb-2.5 font-pixel text-[11px] leading-snug text-[#22130a]">
            {current.title}
          </h3>
          <p className="text-xl leading-snug text-[#3a200e]">{current.text}</p>
        </div>

        {/* Seiten-Indikator & Navigation */}
        <div className="flex items-center justify-between border-t-4 border-[#1a0d06] pt-4 gap-2">
          <button
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
            className="border-4 border-[#1a0d06] bg-[#3d2111] px-3 py-1.5 font-pixel text-[9px] text-[#e7cfa2] shadow-[inset_0_2px_0_rgba(255,215,150,0.15),0_3px_0_#120804] transition hover:bg-[#522d18] active:translate-y-0.5 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
          >
            ZURÜCK
          </button>

          <div className="flex gap-2">
            {RULE_STEPS.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setStep(idx)}
                className={`h-3 border-2 border-[#1a0d06] transition-all cursor-pointer ${
                  idx === step
                    ? "w-6 bg-[#f5b727]"
                    : "w-3 bg-[#5c3018] hover:bg-[#733d20]"
                }`}
                aria-label={`Regel ${idx + 1}`}
              />
            ))}
          </div>

          {step < RULE_STEPS.length - 1 ? (
            <button
              onClick={() => setStep((s) => s + 1)}
              className="border-4 border-[#1a0d06] bg-[#f5b727] px-3.5 py-1.5 font-pixel text-[9px] text-[#1a0d06] shadow-[inset_0_2px_0_#ffe484,0_3px_0_#120804] transition hover:bg-[#ffca3a] active:translate-y-0.5 cursor-pointer"
            >
              WEITER
            </button>
          ) : (
            <button
              onClick={onClose}
              className="border-4 border-[#1a0d06] bg-[#38b764] px-3.5 py-1.5 font-pixel text-[9px] text-[#101c12] shadow-[inset_0_2px_0_#7be09b,0_3px_0_#120804] transition hover:bg-[#46ca73] active:translate-y-0.5 cursor-pointer"
            >
              VERSTANDEN
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
