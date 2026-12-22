import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Expand,
  Github,
  Lock,
  X,
} from 'lucide-react';
import ProjectDiagram from '../components/ui/ProjectDiagram';
import StatusPill from '../components/ui/StatusPill';
import TiltFrame3D from '../components/ui/TiltFrame3D';
import { findProject, projectsData, statusLabel } from '../data/projects';
import { profile } from '../data/profile';
import { backToProjects, openProject, projectHref } from '../lib/router';

const ease = [0.22, 1, 0.36, 1] as const;

const mciWorkflowNotes: Record<string, string> = {
  Déclaration: "Saisie horodatée de l'incident sur A1/A2 par matricule opérateur avec localisation précise.",
  Suivi: 'Mise à jour en direct de la météo, de la gravité et des unités engagées sur la zone.',
  Actions: 'Journalisation des interventions terrain et coordination avec le superviseur.',
  Résolution: 'Clôture verrouillée, archivage dans PostgreSQL et export Excel au format ADS.',
};

export default function ProjectPage({ id }: { id: string }) {
  const project = findProject(id);
  const reduce = useReducedMotion();
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [workflowStep, setWorkflowStep] = useState(0);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    setLightboxIdx(null);
    setWorkflowStep(0);
    const previous = document.title;
    if (project) document.title = `${project.title} · ${profile.fullName}`;
    return () => {
      document.title = previous;
    };
  }, [project]);

  useEffect(() => {
    if (lightboxIdx === null || !project) return;
    const total = project.screens.length;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') setLightboxIdx((i) => (i === null ? 0 : (i + 1) % total));
      if (e.key === 'ArrowLeft') setLightboxIdx((i) => (i === null ? 0 : (i - 1 + total) % total));
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIdx, project]);

  if (!project) {
    return (
      <main className="min-h-[100svh] bg-[#050810] flex flex-col items-center justify-center px-6 text-center">
        <p className="font-mono-code text-xs uppercase tracking-[0.16em] text-[#93A2B8]">
          Fiche introuvable
        </p>
        <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#F0F4FA]">
          Ce projet n’existe pas.
        </h1>
        <button
          type="button"
          onClick={backToProjects}
          className="btn-sheen mt-8 inline-flex items-center gap-2 rounded-full bg-[#F0F4FA] px-6 py-3 text-sm font-semibold text-[#050810] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Retour aux projets</span>
        </button>
      </main>
    );
  }

  const index = projectsData.findIndex((p) => p.id === project.id);
  const next = projectsData[(index + 1) % projectsData.length];

  const meta = [
    { k: 'Rôle', v: project.role },
    { k: 'Période', v: project.period },
    { k: 'Contexte', v: project.context },
    { k: 'Statut', v: statusLabel[project.status] },
  ];

  const activeLightboxScreen = lightboxIdx !== null ? project.screens[lightboxIdx] : null;

  return (
    <main className="relative min-h-[100svh] bg-[#050810] text-[#F0F4FA]">
      <div className="grain" aria-hidden="true" />

      {/* Project ambient radial wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[560px] overflow-hidden"
      >
        <div
          className="absolute inset-0 opacity-45"
          style={{
            background: `radial-gradient(64% 72% at 24% 0%, ${project.scene.a}33 0%, ${project.scene.b}14 45%, transparent 78%)`,
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-40"
          style={{
            background: 'linear-gradient(180deg, rgba(5,8,16,0) 0%, #050810 100%)',
          }}
        />
      </div>

      {/* Sticky Top Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#050810]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={backToProjects}
            className="pressable group inline-flex items-center gap-2 rounded-full border border-white/12 bg-[#0C1220]/80 px-3.5 py-1.5 text-xs font-semibold text-[#C2CEDF] hover:border-white/30 hover:text-[#F0F4FA] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" aria-hidden="true" />
            <span>Retour aux projets</span>
          </button>

          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              backToProjects();
            }}
            className="font-display text-sm font-bold tracking-tight text-[#F0F4FA]"
          >
            mohamed<span className="text-[#38BDF8]">.</span>faye
          </a>
        </div>
      </header>

      <motion.article
        initial={reduce ? false : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease }}
        className="relative z-10 mx-auto max-w-6xl px-4 pb-24 pt-12 sm:px-6 lg:px-8 lg:pt-16"
      >
        {/* Header */}
        <div className="max-w-4xl">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono-code text-xs font-semibold text-[#38BDF8]">
              Projet {project.code}
            </span>
            <StatusPill status={project.status} />
            <span className="font-mono-code text-xs text-[#93A2B8]">{project.context}</span>
          </div>

          <h1 className="mt-5 font-display text-4xl font-bold tracking-[-0.035em] leading-[1.02] text-[#F0F4FA] sm:text-5xl lg:text-6xl">
            {project.title}
          </h1>

          <p className="mt-5 max-w-[58ch] text-lg leading-relaxed text-[#C2CEDF] sm:text-xl">
            {project.summary}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            {project.demo && (
              <a
                href={project.demo}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-roll bg-[#F0F4FA] text-[#050810] hover:bg-white"
              >
                <span className="btn-roll__label text-sm">
                  <span className="btn-roll__inner">
                    <span>Ouvrir le site</span>
                    <span>Ouvrir le site</span>
                  </span>
                </span>
                <span className="btn-roll__chip bg-[#050810] text-[#F0F4FA]">
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </a>
            )}
            {project.demoPending && (
              <span className="inline-flex h-[46px] items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/10 px-5 font-mono-code text-xs font-medium text-amber-200">
                Mise en ligne prévue sur {project.demoPending.replace('https://', '')}
              </span>
            )}
            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-sheen inline-flex h-[46px] items-center gap-2 rounded-full border border-white/18 bg-[#0C1220] px-5 text-sm font-semibold text-[#F0F4FA] hover:border-white/35"
              >
                <Github className="h-4 w-4 text-[#38BDF8]" aria-hidden="true" />
                <span>Code source</span>
              </a>
            )}
          </div>
        </div>

        {/* Metadata Strip */}
        <dl className="mt-12 grid grid-cols-2 gap-4 rounded-2xl border border-white/10 bg-[#0A101E]/70 p-5 sm:p-6 lg:grid-cols-4">
          {meta.map((m) => (
            <div key={m.k}>
              <dt className="font-mono-code text-[11px] uppercase tracking-[0.14em] text-[#93A2B8]">
                {m.k}
              </dt>
              <dd className="mt-1.5 text-sm font-semibold text-[#F0F4FA]">{m.v}</dd>
            </div>
          ))}
        </dl>

        {/* Authentic Media Gallery (Studio Glass Frames) */}
        <section className="mt-12" aria-label="Captures du projet">
          {project.screens.length > 0 && (
            <div
              className={`grid gap-6 ${project.screens.length > 1 ? 'md:grid-cols-2' : 'grid-cols-1'}`}
            >
              {project.screens.map((screen, idx) => {
                const spanFull = idx === 0 && project.screens.length % 2 === 1;
                return (
                  <TiltFrame3D
                    key={screen.src}
                    maxTilt={4}
                    className={spanFull ? 'md:col-span-2' : ''}
                  >
                    <figure className="glass-slab overflow-hidden p-2.5 sm:p-3">
                      <div className="mb-2.5 flex items-center justify-between gap-2 px-2 pt-1">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-mono-code text-[11px] font-semibold text-[#38BDF8]">
                            0{idx + 1}
                          </span>
                          <figcaption className="truncate text-xs font-semibold text-[#E2EAF6]">
                            {screen.label}
                          </figcaption>
                        </div>
                        <button
                          type="button"
                          onClick={() => setLightboxIdx(idx)}
                          aria-label={`Agrandir ${screen.label}`}
                          className="pressable inline-flex items-center gap-1 rounded-full border border-white/12 bg-[#070B14] px-2.5 py-1 font-mono-code text-[11px] text-[#C2CEDF] hover:border-[#38BDF8]/50 hover:text-[#F0F4FA] cursor-pointer"
                        >
                          <Expand className="h-3 w-3 text-[#38BDF8]" aria-hidden="true" />
                          <span>Zoom</span>
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => setLightboxIdx(idx)}
                        aria-label={`Ouvrir ${screen.label} en grand format`}
                        className="block w-full overflow-hidden rounded-xl border border-white/10 bg-[#070C17] text-left cursor-pointer"
                      >
                        {screen.fit === 'mobile-phone' ? (
                          <div className="relative flex aspect-[16/10] w-full items-center justify-center bg-[radial-gradient(circle_at_50%_30%,rgba(16,185,129,0.2),rgba(5,8,16,0.96)_72%)] p-4">
                            <div className="relative h-full max-h-[380px] aspect-[9/19] overflow-hidden rounded-[26px] border-[5px] border-[#1A2438] bg-[#050810] shadow-[0_24px_54px_rgba(0,0,0,0.75)]">
                              <img
                                src={screen.src}
                                alt={screen.alt}
                                loading="lazy"
                                className="h-full w-full object-cover object-top"
                              />
                            </div>
                          </div>
                        ) : screen.fit === 'contain-light' ? (
                          <div className="flex aspect-[16/10] w-full items-center justify-center bg-[#F4F7FC] p-2 sm:p-3">
                            <img
                              src={screen.src}
                              alt={screen.alt}
                              loading={idx === 0 ? 'eager' : 'lazy'}
                              className="h-full w-full object-contain"
                            />
                          </div>
                        ) : (
                          <div className="aspect-[16/10] w-full overflow-hidden">
                            <img
                              src={screen.src}
                              alt={screen.alt}
                              loading={idx === 0 ? 'eager' : 'lazy'}
                              className="h-full w-full object-cover object-top"
                            />
                          </div>
                        )}
                      </button>
                    </figure>
                  </TiltFrame3D>
                );
              })}
            </div>
          )}

          {project.screens.length === 0 && project.diagram && (
            <div className="glass-slab overflow-hidden p-2.5 sm:p-3">
              <div className="overflow-hidden rounded-xl border border-white/10">
                <ProjectDiagram label={project.diagram.label} steps={project.diagram.steps} />
              </div>
            </div>
          )}
        </section>

        {/* Story & Technical Details */}
        <div className="mt-16 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-5 lg:col-span-7">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#F0F4FA]">
              Contexte et réalisation
            </h2>
            {project.description.map((paragraph, i) => (
              <p key={i} className="max-w-[64ch] text-base leading-relaxed text-[#C2CEDF] sm:text-lg">
                {paragraph}
              </p>
            ))}

            {project.status === 'internal' && (
              <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-[#0A101E]/80 p-4 text-sm text-[#93A2B8]">
                <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#38BDF8]" aria-hidden="true" />
                <p>
                  Cette application tourne sur le réseau interne d’Autoroutes du Sénégal. Les captures ci-dessus proviennent de l’environnement de démonstration autorisé.
                </p>
              </div>
            )}
          </div>

          <aside className="space-y-8 lg:col-span-5">
            {/* Interactive 4-Step Workflow for MCI */}
            {project.workflow && (
              <div className="glass-slab p-6">
                <h2 className="font-display text-lg font-bold text-[#F0F4FA]">
                  Workflow verrouillé (4 étapes)
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#93A2B8]">
                  Chaque incident passe dans l’ordre strict ci-dessous. Clique sur une étape pour voir son rôle.
                </p>

                <div className="mt-4 grid grid-cols-2 gap-2">
                  {project.workflow.map((step, i) => {
                    const active = i === workflowStep;
                    return (
                      <button
                        key={step}
                        type="button"
                        onClick={() => setWorkflowStep(i)}
                        aria-pressed={active}
                        className={`pressable rounded-xl border px-3 py-2.5 text-left cursor-pointer ${
                          active
                            ? 'border-[#38BDF8]/50 bg-[#38BDF8]/12 text-[#F0F4FA]'
                            : 'border-white/10 bg-[#070B14] text-[#93A2B8] hover:border-white/25 hover:text-[#E2EAF6]'
                        }`}
                      >
                        <span className="block font-mono-code text-[10px] text-[#38BDF8]">
                          ÉTAPE 0{i + 1}
                        </span>
                        <span className="mt-0.5 block font-display text-sm font-semibold">
                          {step}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <p className="mt-4 rounded-xl border border-white/10 bg-[#070B14] p-3.5 text-xs leading-relaxed text-[#C2CEDF]">
                  {mciWorkflowNotes[project.workflow[workflowStep]] ?? ''}
                </p>
              </div>
            )}

            {project.highlights && (
              <div className="glass-slab p-6">
                <h2 className="font-display text-lg font-bold text-[#F0F4FA]">
                  Points livrés
                </h2>
                <ul className="mt-4 space-y-2.5">
                  {project.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-[#C2CEDF]">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#38BDF8]"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="glass-slab p-6">
              <h2 className="font-display text-lg font-bold text-[#F0F4FA]">Stack technique</h2>
              <ul className="mt-4 flex flex-wrap gap-2">
                {project.tech.map((t) => (
                  <li
                    key={t}
                    className="rounded-full border border-white/12 bg-[#070B14] px-3 py-1 font-mono-code text-xs text-[#E2EAF6]"
                  >
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>

        {/* Next Project Navigation Card */}
        <a
          href={projectHref(next.id)}
          onClick={(e) => {
            e.preventDefault();
            openProject(next.id);
          }}
          className="glass-slab group mt-20 flex items-center justify-between gap-6 p-6 transition-colors hover:border-[#38BDF8]/40 sm:p-8"
        >
          <div>
            <p className="font-mono-code text-xs uppercase tracking-[0.16em] text-[#93A2B8]">
              Projet suivant · {next.code}
            </p>
            <p className="mt-2 font-display text-2xl font-bold tracking-tight text-[#F0F4FA] sm:text-3xl">
              {next.title}
            </p>
            <p className="mt-1 text-sm text-[#93A2B8]">{next.summary}</p>
          </div>
          <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#070B14] text-[#F0F4FA] transition-transform group-hover:translate-x-1 group-hover:border-[#38BDF8]/50">
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </span>
        </a>
      </motion.article>

      {/* Portaled Fullscreen Image Lightbox */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {activeLightboxScreen && lightboxIdx !== null && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setLightboxIdx(null)}
                className="fixed inset-0 z-[70] flex items-center justify-center bg-[#050810]/90 p-4 backdrop-blur-xl"
                role="dialog"
                aria-modal="true"
                aria-label={activeLightboxScreen.label}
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
                        {project.short} · {activeLightboxScreen.label}
                      </p>
                      <p className="font-mono-code text-xs text-[#93A2B8]">
                        Capture 0{lightboxIdx + 1} / 0{project.screens.length}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {project.screens.length > 1 && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              setLightboxIdx(
                                (lightboxIdx - 1 + project.screens.length) % project.screens.length,
                              )
                            }
                            aria-label="Capture précédente"
                            className="pressable inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/16 text-[#F0F4FA] hover:bg-white/10 cursor-pointer"
                          >
                            <ChevronLeft className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setLightboxIdx((lightboxIdx + 1) % project.screens.length)
                            }
                            aria-label="Capture suivante"
                            className="pressable inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/16 text-[#F0F4FA] hover:bg-white/10 cursor-pointer"
                          >
                            <ChevronRight className="h-4 w-4" />
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => setLightboxIdx(null)}
                        aria-label="Fermer l’aperçu"
                        className="pressable inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/16 text-[#F0F4FA] hover:bg-white/10 cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div
                    className={`flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-2xl p-2 ${
                      activeLightboxScreen.fit === 'contain-light'
                        ? 'bg-[#F4F7FC]'
                        : 'bg-[#050810]'
                    }`}
                  >
                    <img
                      src={activeLightboxScreen.src}
                      alt={activeLightboxScreen.alt}
                      className="max-h-[75svh] w-auto max-w-full rounded-lg object-contain"
                    />
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </main>
  );
}
