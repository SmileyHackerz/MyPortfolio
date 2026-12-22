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
              Projets livrés.
            </h2>
            <p className="mt-4 max-w-[56ch] text-base leading-relaxed text-[#93A2B8] sm:text-lg">
              Six applications construites pour un stage industriel, des clients à Dakar et des projets académiques. Clique sur les vues ou ouvre la fiche complète de chaque projet.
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

        {/* 3D Scroll-Driven Project Stages */}
        <div className="mt-10 sm:mt-14">
          {visible.map((project, i) => (
            <ProjectStage3D key={project.id} project={project} index={i} total={visible.length} />
          ))}
        </div>
      </div>
    </section>
  );
}
