import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { CheckCircle2 } from 'lucide-react';

interface BootLine {
  text: string;
  tag?: 'OK' | 'PRET';
  delay: number;
}

const LINES: BootLine[] = [
  { text: 'init portfolio.sys', delay: 200 },
  { text: 'chargement du profil : Mohamed Faye (DIC1 · ESP Dakar)', tag: 'OK', delay: 340 },
  { text: 'montage des projets livrés (6)', tag: 'OK', delay: 300 },
  { text: 'stack full-stack · React · NestJS · PostgreSQL · Docker', tag: 'OK', delay: 280 },
  { text: 'initialisation du globe orbital 3D', tag: 'OK', delay: 260 },
  { text: 'prêt.', tag: 'PRET', delay: 320 },
];

const EXIT_DELAY = 480;

interface BootSequenceProps {
  onDone: () => void;
}

/**
 * Écran de chargement d'ouverture façon console système.
 * Se joue une fois par session ; un clic ou n'importe quelle touche permet de le passer.
 */
export default function BootSequence({ onDone }: BootSequenceProps) {
  const reduce = useReducedMotion();
  const [visibleCount, setVisibleCount] = useState(() => (reduce ? LINES.length : 0));
  const [leaving, setLeaving] = useState(false);
  const doneRef = useRef(false);

  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    setLeaving(true);
  };

  useEffect(() => {
    if (reduce) {
      const t = window.setTimeout(finish, 350);
      return () => window.clearTimeout(t);
    }

    let cancelled = false;
    const timers: ReturnType<typeof setTimeout>[] = [];
    let elapsed = 0;

    LINES.forEach((line, i) => {
      elapsed += line.delay;
      timers.push(
        setTimeout(() => {
          if (!cancelled) setVisibleCount(i + 1);
        }, elapsed),
      );
    });
    timers.push(setTimeout(() => !cancelled && finish(), elapsed + EXIT_DELAY));

    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
  }, [reduce]);

  useEffect(() => {
    const skip = () => finish();
    const grace = window.setTimeout(() => {
      window.addEventListener('keydown', skip);
      window.addEventListener('pointerdown', skip);
    }, 450);
    return () => {
      window.clearTimeout(grace);
      window.removeEventListener('keydown', skip);
      window.removeEventListener('pointerdown', skip);
    };
  }, []);

  return (
    <AnimatePresence onExitComplete={onDone}>
      {!leaving && (
        <motion.div
          key="boot"
          exit={
            reduce
              ? { opacity: 0 }
              : { opacity: 0, scale: 1.05, filter: 'blur(10px)' }
          }
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] flex min-h-[100svh] cursor-pointer select-none items-center justify-center overflow-hidden bg-[#050810] px-4"
          role="status"
          aria-live="polite"
          aria-label="Chargement du portfolio de Mohamed Faye"
        >
          {/* Subtle architectural blueprint grid + quiet cobalt ambient glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#ffffff06_1px,transparent_1px),linear-gradient(to_bottom,#ffffff06_1px,transparent_1px)] bg-[size:36px_36px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-[540px] w-[540px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-55"
            style={{
              background:
                'radial-gradient(circle, rgba(37,99,235,0.20) 0%, rgba(14,165,233,0.06) 42%, transparent 72%)',
            }}
          />

          <div className="glass-slab relative z-10 w-full max-w-xl overflow-hidden p-6 font-mono-code text-xs sm:p-8 sm:text-sm">
            <div className="mb-5 flex items-center justify-between border-b border-white/[0.08] pb-3.5 text-[11px] text-[#93A2B8]">
              <span>mfaye@portfolio:~</span>
              <span>DIC1 · ESP Dakar</span>
            </div>

            <ul className="space-y-2.5">
              {LINES.slice(0, visibleCount).map((line, i) => (
                <motion.li
                  key={line.text}
                  initial={reduce ? false : { opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.22 }}
                  className="flex items-start justify-between gap-4"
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
                </motion.li>
              ))}
            </ul>

            {/* Progress hairline */}
            <div className="relative mt-8 h-[2px] w-full overflow-hidden rounded-full bg-white/10">
              <motion.div
                className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#2563EB] to-[#38BDF8]"
                initial={{ width: '0%' }}
                animate={{ width: `${(visibleCount / LINES.length) * 100}%` }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
              />
            </div>

            <p className="mt-4 text-[11px] tracking-wider text-[#93A2B8]/70">
              Cliquer ou appuyer sur une touche pour passer
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
