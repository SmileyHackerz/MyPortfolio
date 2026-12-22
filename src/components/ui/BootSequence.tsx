import { useEffect, useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';

interface BootLine {
  text: string;
  tag?: 'OK' | 'PRET';
  delay: number;
}

const LINES: BootLine[] = [
  { text: 'init portfolio.sys', delay: 160 },
  { text: 'profil : Mohamed Faye · DIC1 ESP Dakar', tag: 'OK', delay: 280 },
  { text: 'montage des projets livrés (6)', tag: 'OK', delay: 240 },
  { text: 'stack : React · NestJS · PostgreSQL · Docker', tag: 'OK', delay: 230 },
  { text: 'initialisation du globe orbital 3D', tag: 'OK', delay: 220 },
  { text: 'prêt.', tag: 'PRET', delay: 250 },
];

const EXIT_HOLD_MS = 420;
const FADE_MS = 420;

interface BootSequenceProps {
  onDone: () => void;
}

/**
 * Écran de chargement d'ouverture façon console système.
 * Pure CSS GPU transitions (opacity + transform, zéro filter:blur) et minuterie déterministe
 * immunisée contre les re-renders ou les clics involontaires au chargement.
 */
export default function BootSequence({ onDone }: BootSequenceProps) {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const [visibleCount, setVisibleCount] = useState(prefersReduced ? LINES.length : 0);
  const [leaving, setLeaving] = useState(false);

  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  const finishedRef = useRef(false);
  const unmountTimerRef = useRef<number | null>(null);

  const triggerExit = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setLeaving(true);
    unmountTimerRef.current = window.setTimeout(
      () => onDoneRef.current(),
      prefersReduced ? 80 : FADE_MS,
    );
  };

  useEffect(() => {
    const timers: number[] = [];

    if (prefersReduced) {
      timers.push(window.setTimeout(triggerExit, 280));
    } else {
      let elapsed = 0;
      LINES.forEach((line, i) => {
        elapsed += line.delay;
        timers.push(
          window.setTimeout(() => {
            if (!finishedRef.current) setVisibleCount(i + 1);
          }, elapsed),
        );
      });
      timers.push(window.setTimeout(triggerExit, elapsed + EXIT_HOLD_MS));
    }

    // Grace window prevents stray focus/click events during navigation from immediately killing the boot screen
    const onSkipKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        triggerExit();
      }
    };
    const graceTimer = window.setTimeout(() => {
      window.addEventListener('keydown', onSkipKey);
    }, 350);

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      window.clearTimeout(graceTimer);
      window.removeEventListener('keydown', onSkipKey);
      if (unmountTimerRef.current !== null) {
        window.clearTimeout(unmountTimerRef.current);
      }
    };
  }, [prefersReduced]);

  const progressPct = Math.round((visibleCount / LINES.length) * 100);

  return (
    <div
      onClick={triggerExit}
      className={`fixed inset-0 z-[100] flex min-h-[100svh] cursor-pointer select-none items-center justify-center overflow-hidden bg-[#050810] px-4 transition-all duration-[420ms] ease-out ${
        leaving ? 'pointer-events-none opacity-0 scale-[1.03]' : 'opacity-100 scale-100'
      }`}
      role="status"
      aria-live="polite"
      aria-label="Chargement du portfolio de Mohamed Faye"
    >
      {/* Subtle architectural grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#ffffff06_1px,transparent_1px),linear-gradient(to_bottom,#ffffff06_1px,transparent_1px)] bg-[size:36px_36px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-50"
        style={{
          background:
            'radial-gradient(circle, rgba(37,99,235,0.20) 0%, rgba(14,165,233,0.06) 44%, transparent 72%)',
        }}
      />

      <div
        onClick={(e) => e.stopPropagation()}
        className="glass-slab relative z-10 w-full max-w-xl overflow-hidden p-6 font-mono-code text-xs sm:p-8 sm:text-sm"
      >
        <div className="mb-5 flex items-center justify-between border-b border-white/[0.08] pb-3.5 text-[11px] text-[#93A2B8]">
          <span>mfaye@portfolio:~</span>
          <span>DIC1 · ESP Dakar</span>
        </div>

        <ul className="min-h-[168px] space-y-2.5">
          {LINES.slice(0, visibleCount).map((line, i) => (
            <li
              key={line.text}
              className="flex items-start justify-between gap-4 animate-[fadeSlideIn_200ms_ease-out_forwards]"
            >
              <span
                className={
                  line.tag === 'PRET' ? 'font-semibold text-[#F0F4FA]' : 'text-[#93A2B8]'
                }
              >
                <span className="mr-2.5 text-[#38BDF8]" aria-hidden="true">
                  &gt;
                </span>
                {line.text}
                {i === visibleCount - 1 && !line.tag && (
                  <span
                    aria-hidden="true"
                    className="ml-1 inline-block h-3.5 w-1.5 align-middle bg-[#38BDF8] animate-pulse"
                  />
                )}
              </span>

              {line.tag === 'OK' && (
                <span className="shrink-0 text-[11px] font-medium tracking-wider text-[#10B981]">
                  [ OK ]
                </span>
              )}

              {line.tag === 'PRET' && (
                <span className="inline-flex shrink-0 items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[#10B981]">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>EN LIGNE</span>
                </span>
              )}
            </li>
          ))}
        </ul>

        {/* Pure GPU scaleX progress bar */}
        <div className="relative mt-7 h-[2px] w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full w-full origin-left bg-gradient-to-r from-[#2563EB] to-[#38BDF8] transition-transform duration-300 ease-out"
            style={{ transform: `scaleX(${progressPct / 100})` }}
          />
        </div>

        <div className="mt-4 flex items-center justify-between gap-3">
          <span className="text-[11px] tracking-wider text-[#93A2B8]/70">
            Initialisation {progressPct}%
          </span>
          <button
            type="button"
            onClick={triggerExit}
            className="rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 text-[11px] font-medium text-[#C2CEDF] transition-colors hover:border-[#38BDF8]/50 hover:text-[#F0F4FA] cursor-pointer"
          >
            Passer
          </button>
        </div>
      </div>
    </div>
  );
}
