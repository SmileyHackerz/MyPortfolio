import { useState } from 'react';
import { LayoutGroup, motion, useReducedMotion } from 'motion/react';
import { projectsData, projectCategories, type ProjectCategory } from '../../data/projects';
import ProjectStage3D from '../ui/ProjectStage3D';

type Filter = ProjectCategory | 'all';

export default function Projects() {
  const [filter, setFilter] = useState<Filter>('all');
  const reduce = useReducedMotion();
  const visible = projectsData.filter((p) => filter === 'all' || p.category === filter);

  return (
    <section id="projects" className="relative z-10 py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h2 className="font-display text-4xl font-bold tracking-[-0.035em] leading-[1.02] text-[#F0F4FA] sm:text-5xl lg:text-6xl">
              Projets{' '}
              <span className="font-serif-italic font-normal text-[#38BDF8]">livrés.</span>
            </h2>
            <p className="mt-4 max-w-[58ch] text-base leading-relaxed text-[#93A2B8] sm:text-lg">
              Six réalisations concrètes : stage industriel, commandes clients à Dakar et projets académiques. Parcours les captures, explore l’architecture ou teste les flux en direct.
            </p>
          </div>

          {/* Accessible Category Filter Tabs */}
          <LayoutGroup id="project-filters">
            <div
              role="tablist"
              aria-label="Filtrer les projets par catégorie"
              className="inline-flex flex-wrap gap-1 self-start rounded-full border border-white/12 bg-[#0C1220]/80 p-1 lg:self-auto"
            >
              {projectCategories.map((c) => {
                const active = c.id === filter;
                return (
                  <button
                    key={c.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(c.id)}
                    className={`relative whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold cursor-pointer transition-colors ${
                      active ? 'text-[#050810]' : 'text-[#93A2B8] hover:text-[#F0F4FA]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="project-filter-pill"
                        transition={
                          reduce
                            ? { duration: 0 }
                            : { type: 'spring', stiffness: 420, damping: 34 }
                        }
                        className="absolute inset-0 rounded-full bg-[#F0F4FA]"
                      />
                    )}
                    <span className="relative z-10">{c.label}</span>
                  </button>
                );
              })}
            </div>
          </LayoutGroup>
        </div>

        {/* Direct Quick-Jump Index Rail */}
        <nav
          aria-label="Accès rapide aux projets"
          className="mt-8 flex flex-wrap items-center gap-2 border-y border-white/8 py-3.5"
        >
          <span className="font-mono-code text-[11px] text-[#93A2B8] mr-1">Accès rapide :</span>
          {visible.map((p) => (
            <a
              key={p.id}
              href={`#project-${p.id}`}
              className="pressable whitespace-nowrap rounded-full border border-white/10 bg-[#0A101E]/75 px-3 py-1 font-mono-code text-[11px] text-[#C2CEDF] hover:border-[#38BDF8]/45 hover:text-[#F0F4FA]"
            >
              <span className="text-[#38BDF8] mr-1.5">{p.code}</span>
              <span>{p.short}</span>
            </a>
          ))}
        </nav>

        {/* 3D Scroll-Driven Interactive Project Stages */}
        <div className="mt-6 sm:mt-8">
          {visible.map((project, i) => (
            <ProjectStage3D key={project.id} project={project} index={i} total={visible.length} />
          ))}
        </div>
      </div>
    </section>
  );
}
