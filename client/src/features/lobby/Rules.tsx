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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-6 text-slate-100 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Kopfzeile */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h2 className="text-lg font-bold text-amber-400">
            Spielregeln – Wizard
          </h2>
          <button
            onClick={onClose}
            className="rounded-lg px-2.5 py-1 text-sm text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
            aria-label="Schließen"
          >
            ✕
          </button>
        </div>

        {/* Inhalt */}
        <div className="my-5 min-h-32">
          <h3 className="mb-2 text-base font-semibold text-white">
            {current.title}
          </h3>
          <p className="text-sm leading-relaxed text-slate-300">
            {current.text}
          </p>
        </div>

        {/* Seiten-Indikator & Navigation */}
        <div className="flex items-center justify-between border-t border-slate-800 pt-4">
          <button
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
            className="rounded-lg border border-slate-700 px-3 py-1.5 text-sm font-medium text-slate-300 hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
          >
            Zurück
          </button>

          <div className="flex gap-1.5">
            {RULE_STEPS.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setStep(idx)}
                className={`h-2 w-2 rounded-full transition-all cursor-pointer ${
                  idx === step
                    ? "w-5 bg-amber-400"
                    : "bg-slate-600 hover:bg-slate-500"
                }`}
                aria-label={`Regel ${idx + 1}`}
              />
            ))}
          </div>

          {step < RULE_STEPS.length - 1 ? (
            <button
              onClick={() => setStep((s) => s + 1)}
              className="rounded-lg bg-amber-500 px-3.5 py-1.5 text-sm font-semibold text-slate-950 hover:bg-amber-400 cursor-pointer"
            >
              Weiter
            </button>
          ) : (
            <button
              onClick={onClose}
              className="rounded-lg bg-emerald-500 px-3.5 py-1.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 cursor-pointer"
            >
              Verstanden
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
