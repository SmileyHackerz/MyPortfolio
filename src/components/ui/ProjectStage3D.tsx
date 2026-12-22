import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Expand,
  Github,
  Images,
  Play,
  X,
} from 'lucide-react';
import type { Project, ProjectMedia } from '../../data/projects';
import { openProject, projectHref } from '../../lib/router';
import StatusPill from './StatusPill';
import TiltFrame3D from './TiltFrame3D';
import ProjectDiagram from './ProjectDiagram';
import {
  JammLineQueueDemo,
  MciWorkflowDemo,
  ProjectArchitectureView,
} from './ProjectInteractiveDemo';

function ScreenRenderer({ screen, eager }: { screen: ProjectMedia; eager: boolean }) {
  if (screen.fit === 'mobile-phone') {
    return (
      <div
        className="flex h-full w-full items-center justify-center p-4"
        style={{
          background:
            'radial-gradient(80% 90% at 50% 45%, #115E59 0%, #092F32 60%, #050D14 100%)',
        }}
      >
        <div className="h-full aspect-[783/1689] overflow-hidden rounded-[22px] border-[4px] border-[#0A0F1A] bg-white shadow-[0_24px_54px_rgba(0,0,0,0.6)]">
          <img
            src={screen.src}
            alt={screen.alt}
            loading={eager ? 'eager' : 'lazy'}
            className="h-full w-full object-cover object-top"
          />
        </div>
      </div>
    );
  }

  if (screen.fit === 'contain-light') {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#F4F7FC] p-2.5 sm:p-3.5">
        <img
          src={screen.src}
          alt={screen.alt}
          loading={eager ? 'eager' : 'lazy'}
          className="h-full w-full rounded-lg object-contain shadow-[0_6px_22px_rgba(11,18,34,0.08)]"
        />
      </div>
    );
  }

  return (
    <img
      src={screen.src}
      alt={screen.alt}
      loading={eager ? 'eager' : 'lazy'}
      className="h-full w-full object-cover object-top"
    />
  );
}

type StageMode = 'preview' | 'architecture' | 'demo';

interface ProjectStage3DProps {
  project: Project;
  index: number;
  total: number;
}

export default function ProjectStage3D({ project, index, total }: ProjectStage3DProps) {
  const cardRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();

  const hasScreens = project.screens.length > 0;
  const [mode, setMode] = useState<StageMode>(hasScreens ? 'preview' : 'demo');
  const [screenIdx, setScreenIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ['start end', 'end start'],
  });

  // Smooth scroll-linked 3D depth entry & counterpoint vertical motion
  const stageScale = useTransform(scrollYProgress, [0, 0.28, 0.72, 1], [0.95, 1, 1, 0.97]);
  const stageRotateX = useTransform(scrollYProgress, [0, 0.3, 0.75, 1], [6, 0, 0, -3.5]);
  const copyY = useTransform(scrollYProgress, [0, 0.5, 1], [24, 0, -20]);
  const mediaY = useTransform(scrollYProgress, [0, 0.5, 1], [-14, 0, 14]);

  const activeScreen = project.screens[screenIdx] ?? project.screens[0];
  const reversed = index % 2 === 1;

  useEffect(() => {
    if (!lightboxOpen || !hasScreens) return;
    const count = project.screens.length;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowRight') setScreenIdx((i) => (i + 1) % count);
      if (e.key === 'ArrowLeft') setScreenIdx((i) => (i - 1 + count) % count);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen, hasScreens, project.screens.length]);

  const stepScreen = (delta: number) => {
    if (!hasScreens) return;
    setScreenIdx((i) => (i + delta + project.screens.length) % project.screens.length);
  };

  return (
    <article
      id={`project-${project.id}`}
      ref={cardRef}
      style={{ perspective: 1200 }}
      className="relative scroll-mt-24 py-7 sm:py-10"
    >
      <motion.div
        style={
          reduce
            ? undefined
            : {
                scale: stageScale,
                rotateX: stageRotateX,
                transformStyle: 'preserve-3d',
              }
        }
        className="glass-slab relative overflow-hidden p-5 sm:p-8 lg:p-10 will-change-transform"
      >
        {/* Subtle per-project tinted ambient light */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-45"
          style={{
            background: `radial-gradient(55% 65% at ${reversed ? '20%' : '82%'} 32%, color-mix(in srgb, ${project.scene.a} 24%, transparent) 0%, transparent 72%)`,
          }}
        />

        <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Interactive 3D Floating Studio Display (7 columns) */}
          <motion.div
            style={reduce ? undefined : { y: mediaY }}
            className={`lg:col-span-7 ${reversed ? 'lg:order-2' : 'lg:order-1'}`}
          >
            <TiltFrame3D maxTilt={4}>
              <div className="overflow-hidden rounded-[20px] border border-white/14 bg-[#0B101D] shadow-[0_32px_80px_-24px_rgba(2,6,18,0.92)]">
                {/* Interactive Studio Hardware Bar with Live Mode Switcher */}
                <div className="flex min-h-[42px] flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0F1627] px-3 py-1.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="hidden sm:flex items-center gap-1.5" aria-hidden="true">
                      <span className="h-2.5 w-2.5 rounded-full bg-white/18" />
                      <span className="h-2.5 w-2.5 rounded-full bg-white/18" />
                      <span className="h-2.5 w-2.5 rounded-full bg-white/18" />
                    </div>
                    <span className="truncate font-mono-code text-[11px] text-[#93A2B8]">
                      {project.urlLabel}
                    </span>
                  </div>

                  {/* Mode Switcher: Aperçu / Architecture / Tester */}
                  <div
                    role="group"
                    aria-label={`Mode d'exploration pour ${project.short}`}
                    className="flex items-center gap-1 rounded-full border border-white/10 bg-[#070B14] p-0.5"
                  >
                    {hasScreens && (
                      <button
                        type="button"
                        onClick={() => setMode('preview')}
                        aria-pressed={mode === 'preview'}
                        className={`pressable whitespace-nowrap inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono-code text-[10px] font-semibold cursor-pointer ${
                          mode === 'preview'
                            ? 'bg-[#F0F4FA] text-[#050810]'
                            : 'text-[#93A2B8] hover:text-[#F0F4FA]'
                        }`}
                      >
                        <Images className="h-3 w-3" aria-hidden="true" />
                        <span>Aperçu</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setMode('architecture')}
                      aria-pressed={mode === 'architecture'}
                      className={`pressable whitespace-nowrap inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono-code text-[10px] font-semibold cursor-pointer ${
                        mode === 'architecture'
                          ? 'bg-[#F0F4FA] text-[#050810]'
                          : 'text-[#93A2B8] hover:text-[#F0F4FA]'
                      }`}
                    >
                      <Cpu className="h-3 w-3" aria-hidden="true" />
                      <span>Architecture</span>
                    </button>

                    {project.interactiveDemo && (
                      <button
                        type="button"
                        onClick={() => setMode('demo')}
                        aria-pressed={mode === 'demo'}
                        className={`pressable whitespace-nowrap inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono-code text-[10px] font-semibold cursor-pointer ${
                          mode === 'demo'
                            ? 'bg-[#38BDF8] text-[#050810]'
                            : 'text-[#38BDF8] hover:bg-[#38BDF8]/12'
                        }`}
                      >
                        <Play className="h-3 w-3" aria-hidden="true" />
                        <span>{hasScreens ? 'Tester' : 'Simulateur'}</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Display Screen Area (natural height on mobile for interactive demos, crisp 16:10 on sm+) */}
                <div
                  className={`relative w-full overflow-hidden bg-[#070B14] ${
                    mode === 'preview' ? 'aspect-[16/10]' : 'min-h-[340px] sm:min-h-0 sm:aspect-[16/10]'
                  }`}
                >
                  {mode === 'architecture' ? (
                    <ProjectArchitectureView
                      nodes={project.architecture}
                      projectShort={project.short}
                    />
                  ) : mode === 'demo' ? (
                    project.interactiveDemo === 'mci-workflow' ? (
                      <MciWorkflowDemo />
                    ) : project.interactiveDemo === 'jammline-queue' ? (
                      <JammLineQueueDemo />
                    ) : project.diagram ? (
                      <ProjectDiagram label={project.diagram.label} steps={project.diagram.steps} />
                    ) : null
                  ) : activeScreen ? (
                    <motion.div
                      key={activeScreen.src}
                      initial={reduce ? false : { opacity: 0.35, scale: 1.015 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.26, ease: [0.23, 1, 0.32, 1] }}
                      className="group relative h-full w-full"
                    >
                      <ScreenRenderer screen={activeScreen} eager={index < 2} />

                      {/* Prev / Next quick overlay arrows on multi-screen projects */}
                      {project.screens.length > 1 && (
                        <>
                          <button
                            type="button"
                            onClick={() => stepScreen(-1)}
                            aria-label={`Vue précédente de ${project.short}`}
                            className="pressable absolute left-2.5 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/18 bg-[#050810]/75 text-[#F0F4FA] opacity-85 backdrop-blur-md transition-opacity hover:border-[#38BDF8]/60 hover:opacity-100 cursor-pointer"
                          >
                            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => stepScreen(1)}
                            aria-label={`Vue suivante de ${project.short}`}
                            className="pressable absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/18 bg-[#050810]/75 text-[#F0F4FA] opacity-85 backdrop-blur-md transition-opacity hover:border-[#38BDF8]/60 hover:opacity-100 cursor-pointer"
                          >
                            <ChevronRight className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </>
                      )}
                    </motion.div>
                  ) : null}
                </div>
              </div>
            </TiltFrame3D>

            {/* Bottom Interactive Controls: View Switcher + Direct Fullscreen Lightbox */}
            {hasScreens && mode === 'preview' && (
              <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {project.screens.map((scr, i) => {
                    const active = i === screenIdx;
                    return (
                      <button
                        key={scr.src}
                        type="button"
                        onClick={() => setScreenIdx(i)}
                        aria-pressed={active}
                        className={`pressable whitespace-nowrap rounded-full border px-3 py-1 font-mono-code text-[11px] font-medium cursor-pointer ${
                          active
                            ? 'border-[#38BDF8]/50 bg-[#F0F4FA] text-[#050810]'
                            : 'border-white/12 bg-[#0C1220]/70 text-[#93A2B8] hover:border-white/28 hover:text-[#F0F4FA]'
                        }`}
                      >
                        0{i + 1} · {scr.label}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  aria-label={`Agrandir ${activeScreen.label}`}
                  className="pressable whitespace-nowrap inline-flex items-center gap-1.5 rounded-full border border-white/14 bg-[#0C1220]/80 px-3 py-1 font-mono-code text-[11px] font-medium text-[#C2CEDF] hover:border-[#38BDF8]/50 hover:text-[#F0F4FA] cursor-pointer"
                >
                  <Expand className="h-3 w-3 text-[#38BDF8]" aria-hidden="true" />
                  <span>Plein écran</span>
                </button>
              </div>
            )}
          </motion.div>

          {/* Project Story & Direct Actions (5 columns) */}
          <motion.div
            style={reduce ? undefined : { y: copyY }}
            className={`space-y-5 lg:col-span-5 ${reversed ? 'lg:order-1' : 'lg:order-2'}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <span className="font-mono-code text-xs font-semibold text-[#38BDF8]">
                {String(index + 1).padStart(2, '0')}/{String(total).padStart(2, '0')} · {project.context}
              </span>
              <StatusPill status={project.status} />
            </div>

            <div>
              <h3 className="font-display text-2xl font-bold tracking-[-0.03em] text-[#F0F4FA] sm:text-3xl lg:text-[34px] leading-[1.06]">
                {project.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#C2CEDF] sm:text-[15px]">
                {project.summary}
              </p>
            </div>

            <p className="text-sm leading-relaxed text-[#93A2B8]">{project.description[0]}</p>

            {/* Tech Stack */}
            <ul
              className="flex flex-wrap gap-1.5"
              aria-label={`Technologies utilisées pour ${project.short}`}
            >
              {project.tech.map((t) => (
                <li
                  key={t}
                  className="rounded-full border border-white/10 bg-[#070B14]/75 px-3 py-1 font-mono-code text-[11px] font-medium text-[#C2CEDF]"
                >
                  {t}
                </li>
              ))}
            </ul>

            {/* Direct Single-Line Actions */}
            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <a
                href={projectHref(project.id)}
                onClick={(e) => {
                  e.preventDefault();
                  openProject(project.id);
                }}
                className="btn-sheen inline-flex items-center gap-2 rounded-full bg-[#F0F4FA] px-4 py-2.5 text-xs font-semibold text-[#050810] shadow-[0_10px_24px_rgba(37,99,235,0.22)] hover:bg-white"
              >
                <span>Étude de cas</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>

              {project.demo && (
                <a
                  href={project.demo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-sheen inline-flex items-center gap-1.5 rounded-full bg-[#2563EB] px-4 py-2.5 text-xs font-semibold text-white shadow-[0_8px_22px_rgba(37,99,235,0.32)] hover:bg-[#1D4ED8]"
                >
                  <span>Site live</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}

              {project.github && (
                <a
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pressable whitespace-nowrap inline-flex items-center gap-1.5 rounded-full border border-white/16 bg-[#0C1220]/70 px-4 py-2.5 text-xs font-semibold text-[#F0F4FA] hover:border-white/35"
                >
                  <Github className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Code</span>
                </a>
              )}
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Portaled Fullscreen Capture Lightbox right from the homepage */}
      {typeof document !== 'undefined' &&
        hasScreens &&
        createPortal(
          <AnimatePresence>
            {lightboxOpen && activeScreen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setLightboxOpen(false)}
                className="fixed inset-0 z-[70] flex items-center justify-center bg-[#050810]/90 p-4 backdrop-blur-xl"
                role="dialog"
                aria-modal="true"
                aria-label={`${project.short} · ${activeScreen.label}`}
              >
                <motion.div
                  initial={{ opacity: 0, y: 14, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.98 }}
                  onClick={(e) => e.stopPropagation()}
                  className="flex max-h-[92svh] w-full max-w-5xl flex-col rounded-3xl border border-white/15 bg-[#0C1220] p-4 sm:p-5 shadow-2xl"
                >
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-display text-base font-bold text-[#F0F4FA]">
                        {project.short} · {activeScreen.label}
                      </p>
                      <p className="font-mono-code text-xs text-[#93A2B8]">
                        Capture 0{screenIdx + 1} / 0{project.screens.length}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {project.screens.length > 1 && (
                        <>
                          <button
                            type="button"
                            onClick={() => stepScreen(-1)}
                            aria-label="Capture précédente"
                            className="pressable inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/16 text-[#F0F4FA] hover:bg-white/10 cursor-pointer"
                          >
                            <ChevronLeft className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => stepScreen(1)}
                            aria-label="Capture suivante"
                            className="pressable inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/16 text-[#F0F4FA] hover:bg-white/10 cursor-pointer"
                          >
                            <ChevronRight className="h-4 w-4" />
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => setLightboxOpen(false)}
                        aria-label="Fermer l’aperçu plein écran"
                        className="pressable inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/16 text-[#F0F4FA] hover:bg-white/10 cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div
                    className={`flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-2xl p-2 ${
                      activeScreen.fit === 'contain-light' ? 'bg-[#F4F7FC]' : 'bg-[#050810]'
                    }`}
                  >
                    <img
                      src={activeScreen.src}
                      alt={activeScreen.alt}
                      className="max-h-[75svh] w-auto max-w-full rounded-lg object-contain"
                    />
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </article>
  );
}
