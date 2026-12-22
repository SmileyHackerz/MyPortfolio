import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { ArrowUpRight, Award, Briefcase, CheckCircle2, GraduationCap, X } from 'lucide-react';
import { journeyData, type JourneyItem, type JourneyType } from '../../data/journey';
import { openProject, projectHref } from '../../lib/router';

const typeMeta: Record<JourneyType, { Icon: typeof GraduationCap; label: string }> = {
  education: { Icon: GraduationCap, label: 'Formation' },
  experience: { Icon: Briefcase, label: 'Expérience' },
  certification: { Icon: Award, label: 'Attestation' },
};

export default function Journey() {
  const sectionRef = useRef<HTMLElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  const [selectedId, setSelectedId] = useState<string>(journeyData[0].id);
  const [certPreview, setCertPreview] = useState<JourneyItem | null>(null);

  useEffect(() => {
    if (!certPreview) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCertPreview(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [certPreview]);

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 75%', 'end 65%'],
  });
  const beamScaleY = useSpring(scrollYProgress, { stiffness: 160, damping: 28 });

  // Vertical counter-motion watermark ("textes qui montent, qui descendent")
  const watermarkY = useTransform(scrollYProgress, [0, 1], [60, -60]);

  const activeItem = journeyData.find((j) => j.id === selectedId) ?? journeyData[0];

  return (
    <section
      id="journey"
      ref={sectionRef}
      className="relative z-10 border-t border-white/[0.07] py-24 sm:py-32 overflow-x-clip"
    >
      {/* Kinetic Parallax Year Watermark */}
      <motion.div
        aria-hidden="true"
        style={reduce ? undefined : { y: watermarkY }}
        className="pointer-events-none absolute right-6 top-28 hidden select-none font-display text-[13rem] font-bold leading-none tracking-[-0.06em] text-white/[0.025] xl:block"
      >
        {activeItem.year}
      </motion.div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="font-display text-4xl font-bold tracking-[-0.035em] leading-[1.02] text-[#F0F4FA] sm:text-5xl lg:text-6xl">
            Parcours{' '}
            <span className="font-serif-italic font-normal text-[#38BDF8]">interactif.</span>
          </h2>
          <p className="mt-4 max-w-[56ch] text-base leading-relaxed text-[#93A2B8] sm:text-lg">
            Du baccalauréat S2 jusqu’au cycle ingénieur (DIC1) à l’ESP de Dakar. Sélectionne une étape pour consulter ses livrables.
          </p>
        </div>

        {/* Interactive Split Stage: Scroll-Drawn Beam List (Left) + Live Detail Inspector (Right) */}
        <div ref={timelineRef} className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left 7 Cols: Interactive Chronological Rail */}
          <div className="relative lg:col-span-7 pl-7 sm:pl-9">
            {/* Base track */}
            <span
              aria-hidden="true"
              className="absolute bottom-2 left-2.5 top-2 w-[2px] rounded-full bg-white/10"
            />
            {/* Scroll-scrubbed glowing progress beam */}
            <motion.span
              aria-hidden="true"
              style={reduce ? undefined : { scaleY: beamScaleY }}
              className="absolute bottom-2 left-2.5 top-2 w-[2px] origin-top rounded-full bg-gradient-to-b from-[#38BDF8] via-[#2563EB] to-[#38BDF8]"
            />

            <ol className="space-y-3">
              {journeyData.map((item) => {
                const isSelected = item.id === selectedId;
                const { Icon, label } = typeMeta[item.type];
                return (
                  <li key={item.id} className="relative">
                    {/* Timeline Node */}
                    <span
                      aria-hidden="true"
                      className={`absolute -left-[25px] sm:-left-[33px] top-6 flex h-4 w-4 items-center justify-center rounded-full border-2 transition-colors ${
                        isSelected
                          ? 'border-[#38BDF8] bg-[#050810] shadow-[0_0_16px_rgba(56,189,248,0.65)]'
                          : 'border-white/25 bg-[#050810]'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          isSelected ? 'bg-[#38BDF8]' : 'bg-white/30'
                        }`}
                      />
                    </span>

                    <div
                      className={`rounded-2xl border transition-all ${
                        isSelected
                          ? 'border-[#38BDF8]/40 bg-[#0E172B]/90 shadow-[0_18px_48px_-20px_rgba(37,99,235,0.45)]'
                          : 'border-white/8 bg-[#0A101E]/55 hover:border-white/20 hover:bg-[#0E1628]/70'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedId(item.id)}
                        aria-pressed={isSelected}
                        className="w-full text-left p-5 sm:p-6 cursor-pointer rounded-2xl"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2 font-mono-code text-xs">
                            <span className={isSelected ? 'font-semibold text-[#38BDF8]' : 'text-[#93A2B8]'}>
                              {item.period}
                            </span>
                            {item.current && (
                              <span className="rounded-full border border-[#38BDF8]/35 bg-[#38BDF8]/12 px-2.5 py-0.5 font-mono-code text-[11px] font-semibold text-[#38BDF8]">
                                En cours
                              </span>
                            )}
                          </div>
                          <span className="inline-flex items-center gap-1.5 font-mono-code text-[11px] text-[#93A2B8]">
                            <Icon className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
                            <span>{label}</span>
                          </span>
                        </div>

                        <h3 className="mt-2.5 font-display text-lg font-bold tracking-tight text-[#F0F4FA] sm:text-xl">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-xs font-medium text-[#93A2B8] sm:text-sm">
                          {item.place}
                        </p>
                      </button>

                      {/* Mobile inline outcomes & actions outside the toggle button for valid WCAG HTML */}
                      {isSelected && (
                        <div className="mx-5 mb-5 space-y-3 border-t border-white/10 pt-4 sm:mx-6 sm:mb-6 lg:hidden">
                          <p className="text-sm leading-relaxed text-[#C2CEDF]">{item.description}</p>
                          <ul className="space-y-1.5">
                            {item.outcomes.map((o) => (
                              <li key={o} className="flex items-start gap-2 text-xs text-[#E2EAF6]">
                                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#38BDF8]" aria-hidden="true" />
                                <span>{o}</span>
                              </li>
                            ))}
                          </ul>
                          {(item.projectLinkId || item.certificateImage) && (
                            <div className="flex flex-wrap gap-2 pt-2">
                              {item.projectLinkId && (
                                <a
                                  href={projectHref(item.projectLinkId)}
                                  onClick={(e) => {
                                    e.preventDefault();
                                    openProject(item.projectLinkId!);
                                  }}
                                  className="btn-sheen inline-flex items-center gap-1.5 rounded-full bg-[#F0F4FA] px-4 py-2 text-xs font-semibold text-[#050810]"
                                >
                                  <span>Voir le projet MCI</span>
                                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                                </a>
                              )}
                              {item.certificateImage && (
                                <button
                                  type="button"
                                  onClick={() => setCertPreview(item)}
                                  className="pressable whitespace-nowrap inline-flex items-center gap-1.5 rounded-full border border-white/18 bg-[#070B14] px-4 py-2 text-xs font-semibold text-[#F0F4FA] hover:border-[#38BDF8]/50 cursor-pointer"
                                >
                                  <Award className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
                                  <span>Voir l’attestation</span>
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Right 5 Cols (Desktop Sticky Interactive Inspector) */}
          <div className="hidden lg:block lg:col-span-5">
            <div className="sticky top-24">
              <motion.div
                key={activeItem.id}
                initial={reduce ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
                className="glass-slab p-7 space-y-5"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono-code text-xs font-semibold text-[#38BDF8]">
                    {activeItem.period}
                  </span>
                  <span className="rounded-full border border-white/12 bg-[#070B14] px-3 py-1 font-mono-code text-[11px] text-[#C2CEDF]">
                    {typeMeta[activeItem.type].label}
                  </span>
                </div>

                <div>
                  <h3 className="font-display text-2xl font-bold tracking-tight text-[#F0F4FA]">
                    {activeItem.title}
                  </h3>
                  <p className="mt-1 text-sm text-[#93A2B8]">{activeItem.place}</p>
                </div>

                <p className="text-sm leading-relaxed text-[#C2CEDF]">{activeItem.description}</p>

                <div className="border-t border-white/10 pt-4 space-y-2.5">
                  <div className="font-mono-code text-[11px] font-medium uppercase tracking-[0.14em] text-[#93A2B8]">
                    Points clés
                  </div>
                  <ul className="space-y-2">
                    {activeItem.outcomes.map((o) => (
                      <li key={o} className="flex items-start gap-2.5 text-sm text-[#E2EAF6]">
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#38BDF8]"
                          aria-hidden="true"
                        />
                        <span>{o}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {(activeItem.projectLinkId || activeItem.certificateImage) && (
                  <div className="pt-2 flex flex-wrap gap-2.5">
                    {activeItem.projectLinkId && (
                      <a
                        href={projectHref(activeItem.projectLinkId)}
                        onClick={(e) => {
                          e.preventDefault();
                          openProject(activeItem.projectLinkId!);
                        }}
                        className="btn-sheen inline-flex items-center gap-1.5 rounded-full bg-[#F0F4FA] px-4 py-2.5 text-xs font-semibold text-[#050810]"
                      >
                        <span>Voir le projet MCI</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    )}
                    {activeItem.certificateImage && (
                      <button
                        type="button"
                        onClick={() => setCertPreview(activeItem)}
                        className="pressable whitespace-nowrap inline-flex items-center gap-1.5 rounded-full border border-white/18 bg-[#070B14] px-4 py-2.5 text-xs font-semibold text-[#F0F4FA] hover:border-[#38BDF8]/50 cursor-pointer"
                      >
                        <Award className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
                        <span>Voir l’attestation</span>
                      </button>
                    )}
                  </div>
                )}
              </motion.div>
            </div>
          </div>
        </div>
      </div>

      {/* Portaled Certificate Lightbox */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {certPreview && certPreview.certificateImage && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setCertPreview(null)}
                className="fixed inset-0 z-[70] flex items-center justify-center bg-[#050810]/86 p-4 backdrop-blur-xl"
                role="dialog"
                aria-modal="true"
                aria-label={certPreview.title}
              >
                <motion.div
                  initial={{ opacity: 0, y: 16, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.98 }}
                  onClick={(e) => e.stopPropagation()}
                  className="flex max-h-[92svh] w-full max-w-[540px] flex-col rounded-3xl border border-white/15 bg-[#0C1220] p-4 sm:p-5 shadow-2xl"
                >
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-display text-base font-bold text-[#F0F4FA]">
                        {certPreview.title}
                      </p>
                      <p className="font-mono-code text-xs text-[#93A2B8]">{certPreview.place}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCertPreview(null)}
                      aria-label="Fermer l’attestation"
                      className="pressable inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/16 text-[#F0F4FA] hover:bg-white/10 cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-2xl bg-[#F4F7FC] p-2">
                    <img
                      src={certPreview.certificateImage}
                      alt={`Attestation ${certPreview.title}`}
                      className="max-h-[75svh] w-auto max-w-full rounded-lg object-contain"
                    />
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </section>
  );
}
