import { useEffect, useState } from 'react';
import { Eye, EyeOff, AlertTriangle } from 'lucide-react';

interface ProjectDiagramProps {
  label: string;
  steps: string[];
}

/**
 * Interactive OpenCV pipeline simulation for Focus Bot (no web UI screenshot exists;
 * lets visitors test the real 3-second eye-detection trigger right inside the 3D frame).
 */
export default function ProjectDiagram({ label, steps }: ProjectDiagramProps) {
  const [looking, setLooking] = useState(true);
  const [awaySeconds, setAwaySeconds] = useState(0);

  useEffect(() => {
    if (looking) {
      setAwaySeconds(0);
      return;
    }
    const id = window.setInterval(() => {
      setAwaySeconds((prev) => Math.min(3.0, Number((prev + 0.1).toFixed(1))));
    }, 100);
    return () => window.clearInterval(id);
  }, [looking]);

  const alarm = awaySeconds >= 3;
  const activeStep = alarm ? 3 : !looking ? 2 : 1;

  return (
    <div className="flex h-full w-full flex-col justify-between bg-[#070C17] p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="font-mono-code text-xs font-medium text-[#93A2B8]">{label}</span>
        <button
          type="button"
          onClick={() => setLooking((v) => !v)}
          className={`pressable whitespace-nowrap inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono-code text-xs font-semibold cursor-pointer ${
            alarm
              ? 'border-red-400/40 bg-red-500/15 text-red-200'
              : looking
                ? 'border-emerald-400/35 bg-emerald-500/12 text-emerald-200'
                : 'border-amber-400/40 bg-amber-500/15 text-amber-200'
          }`}
        >
          {alarm ? (
            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
          ) : looking ? (
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>
            {alarm
              ? 'Alarme active (3.0 s)'
              : looking
                ? 'Simuler distraction'
                : `Hors champ : ${awaySeconds.toFixed(1)} s / 3.0 s`}
          </span>
        </button>
      </div>

      <ol className="my-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {steps.map((step, i) => {
          const isCurrent = i === activeStep;
          const isDone = i < activeStep;
          return (
            <li
              key={step}
              className={`rounded-2xl border p-4 transition-colors ${
                isCurrent
                  ? alarm
                    ? 'border-red-400/45 bg-red-500/12 text-[#F0F4FA]'
                    : 'border-[#38BDF8]/45 bg-[#38BDF8]/10 text-[#F0F4FA]'
                  : isDone
                    ? 'border-emerald-400/25 bg-emerald-400/[0.06] text-[#F0F4FA]/90'
                    : 'border-white/10 bg-[#0C1220]/70 text-[#93A2B8]'
              }`}
            >
              <div className="flex items-center justify-between font-mono-code text-[11px]">
                <span className="font-semibold">ÉTAPE 0{i + 1}</span>
                <span>{isCurrent ? 'Active' : isDone ? 'OK' : 'Attente'}</span>
              </div>
              <p className="mt-2 font-display text-sm font-semibold">{step}</p>
            </li>
          );
        })}
      </ol>

      <p className="font-mono-code text-[11px] text-[#93A2B8]">
        Clique sur le bouton en haut à droite pour tester le seuil des 3 secondes en direct.
      </p>
    </div>
  );
}
