import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Code2, Database, Layout, Server, Wrench } from 'lucide-react';
import { marqueeSkills, skillsData, type SkillCategory } from '../../data/skills';
import TechLogo, { hasLogo } from '../ui/TechLogo';

const ease = [0.16, 1, 0.3, 1] as const;

const icons: Record<string, ReactNode> = {
  frontend: <Layout className="h-5 w-5" aria-hidden="true" />,
  backend: <Server className="h-5 w-5" aria-hidden="true" />,
  database: <Database className="h-5 w-5" aria-hidden="true" />,
  languages: <Code2 className="h-5 w-5" aria-hidden="true" />,
  tools: <Wrench className="h-5 w-5" aria-hidden="true" />,
};

function SpotlightCategoryCard({
  category,
  delay,
  spanClass,
}: {
  category: SkillCategory;
  delay: number;
  spanClass: string;
}) {
  const reduce = useReducedMotion();

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
  };

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.45, delay, ease }}
      className={spanClass}
    >
      <div
        onPointerMove={onMove}
        className="glass-slab spotlight-card flex h-full flex-col justify-between p-6 lg:p-7"
      >
        <div>
          <div className="flex items-center gap-3.5">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/12 bg-[#070C17] text-[#38BDF8]">
              {icons[category.id]}
            </span>
            <div>
              <h3 className="font-display text-lg font-bold text-[#F0F4FA]">{category.title}</h3>
              <p className="text-xs text-[#93A2B8]">{category.description}</p>
            </div>
          </div>

          <ul className="mt-6 flex flex-wrap gap-2">
            {category.skills.map((skill) => (
              <li
                key={skill.name}
                className="group inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#070B14]/75 px-3 py-2 text-xs font-medium text-[#E2EAF6] transition-colors hover:border-[#38BDF8]/40 hover:bg-[#0D1628]"
              >
                {hasLogo(skill.logo) ? (
                  <TechLogo
                    slug={skill.logo!}
                    className="h-4 w-4 text-[#93A2B8] transition-colors group-hover:text-[#38BDF8]"
                  />
                ) : null}
                <span>{skill.name}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </motion.div>
  );
}

export default function Skills() {
  const rowA = [...marqueeSkills, ...marqueeSkills];
  const rowB = [...[...marqueeSkills].reverse(), ...[...marqueeSkills].reverse()];

  return (
    <section id="skills" className="relative z-10 border-t border-white/[0.07] py-24 sm:py-32 overflow-x-clip">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="font-display text-4xl font-bold tracking-[-0.035em] leading-[1.02] text-[#F0F4FA] sm:text-5xl lg:text-6xl">
            Stack{' '}
            <span className="font-serif-italic font-normal text-[#38BDF8]">technique.</span>
          </h2>
          <p className="mt-4 max-w-[56ch] text-base leading-relaxed text-[#93A2B8] sm:text-lg">
            Uniquement les langages, frameworks et outils utilisés dans les six projets présentés plus haut.
          </p>
        </div>
      </div>

      {/* Dual Counter-Scrolling Kinetic Tech Ribbon */}
      <div
        aria-hidden="true"
        className="marquee-wrap relative my-12 space-y-3 [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]"
      >
        <div className="marquee-track-left gap-3">
          {rowA.map((s, i) => (
            <div
              key={`a-${s.name}-${i}`}
              className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-[#0C1220]/80 px-4 py-2 text-xs font-medium text-[#C2CEDF]"
            >
              {hasLogo(s.logo) && <TechLogo slug={s.logo!} className="h-4 w-4 text-[#38BDF8]" />}
              <span className="whitespace-nowrap">{s.name}</span>
            </div>
          ))}
        </div>

        <div className="marquee-track-right gap-3">
          {rowB.map((s, i) => (
            <div
              key={`b-${s.name}-${i}`}
              className="inline-flex items-center gap-2.5 rounded-full border border-white/8 bg-[#090E1B]/80 px-4 py-2 text-xs font-medium text-[#93A2B8]"
            >
              {hasLogo(s.logo) && <TechLogo slug={s.logo!} className="h-4 w-4 text-[#3B82F6]" />}
              <span className="whitespace-nowrap">{s.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Asymmetric Spotlight Bento Grid */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-6 lg:grid-cols-12">
          <SpotlightCategoryCard category={skillsData[0]} delay={0} spanClass="md:col-span-6 lg:col-span-7" />
          <SpotlightCategoryCard category={skillsData[1]} delay={0.05} spanClass="md:col-span-6 lg:col-span-5" />
          <SpotlightCategoryCard category={skillsData[2]} delay={0.08} spanClass="md:col-span-2 lg:col-span-4" />
          <SpotlightCategoryCard category={skillsData[3]} delay={0.11} spanClass="md:col-span-2 lg:col-span-4" />
          <SpotlightCategoryCard category={skillsData[4]} delay={0.14} spanClass="md:col-span-2 lg:col-span-4" />
        </div>
      </div>
    </section>
  );
}
