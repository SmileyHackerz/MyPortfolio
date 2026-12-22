import { useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowRight, ArrowUpRight, Github, Images } from 'lucide-react';
import type { Project, ProjectMedia } from '../../data/projects';
import { openProject, projectHref } from '../../lib/router';
import StatusPill from './StatusPill';
import TiltFrame3D from './TiltFrame3D';
import ProjectDiagram from './ProjectDiagram';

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

interface ProjectStage3DProps {
  project: Project;
  index: number;
  total: number;
}

export default function ProjectStage3D({ project, index, total }: ProjectStage3DProps) {
  const cardRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const [screenIdx, setScreenIdx] = useState(0);

  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ['start end', 'end start'],
  });

  // Smooth scroll-linked 3D depth entry & gentle vertical counterpoint motion
  const stageScale = useTransform(scrollYProgress, [0, 0.28, 0.72, 1], [0.94, 1, 1, 0.96]);
  const stageRotateX = useTransform(scrollYProgress, [0, 0.3, 0.75, 1], [7, 0, 0, -4]);
  const copyY = useTransform(scrollYProgress, [0, 0.5, 1], [28, 0, -24]);
  const mediaY = useTransform(scrollYProgress, [0, 0.5, 1], [-18, 0, 18]);

  const activeScreen = project.screens[screenIdx] ?? project.screens[0];
  const reversed = index % 2 === 1;

  return (
    <article
      ref={cardRef}
      style={{ perspective: 1200 }}
      className="relative py-8 sm:py-12"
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
        {/* Subtle per-project tinted ambient light behind the glass slab */}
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
            <TiltFrame3D maxTilt={4.5}>
              <div className="overflow-hidden rounded-[20px] border border-white/14 bg-[#0B101D] shadow-[0_32px_80px_-24px_rgba(2,6,18,0.92)]">
                {/* Clean Studio Hardware Bar */}
                <div className="flex h-8 items-center justify-between border-b border-white/10 bg-[#0F1627] px-3.5">
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="h-2.5 w-2.5 rounded-full bg-white/18" />
                    <span className="h-2.5 w-2.5 rounded-full bg-white/18" />
                    <span className="h-2.5 w-2.5 rounded-full bg-white/18" />
                  </div>
                  <span className="truncate max-w-[62%] font-mono-code text-[11px] text-[#93A2B8]">
                    {project.urlLabel}
                  </span>
                  <span className="font-mono-code text-[11px] text-[#93A2B8]">
                    {String(index + 1).padStart(2, '0')}/{String(total).padStart(2, '0')}
                  </span>
                </div>

                {/* Display Screen Area */}
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#070B14]">
                  {activeScreen ? (
                    <ScreenRenderer screen={activeScreen} eager={index < 2} />
                  ) : project.diagram ? (
                    <ProjectDiagram label={project.diagram.label} steps={project.diagram.steps} />
                  ) : null}
                </div>
              </div>
            </TiltFrame3D>

            {/* Real Multi-Screen Switcher */}
            {project.screens.length > 1 && (
              <div className="mt-3.5 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono-code text-[11px] text-[#93A2B8] mr-1">
                  <Images className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Vues :</span>
                </span>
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
            )}
          </motion.div>

          {/* Project Story & Direct Actions (5 columns) */}
          <motion.div
            style={reduce ? undefined : { y: copyY }}
            className={`space-y-5 lg:col-span-5 ${reversed ? 'lg:order-1' : 'lg:order-2'}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <span className="font-mono-code text-xs font-semibold text-[#38BDF8]">
                {project.code} · {project.context}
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

            <p className="text-sm leading-relaxed text-[#93A2B8]">
              {project.description[0]}
            </p>

            {/* Tech Stack */}
            <ul className="flex flex-wrap gap-1.5" aria-label={`Technologies utilisées pour ${project.short}`}>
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
    </article>
  );
}
