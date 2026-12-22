import { useRef, type PointerEvent } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { Globe2, Layers, MapPin, ShieldCheck } from 'lucide-react';
import { profile } from '../../data/profile';
import TiltFrame3D from '../ui/TiltFrame3D';

const ease = [0.22, 1, 0.36, 1] as const;

const principles = [
  {
    Icon: Layers,
    title: 'Du schéma SQL au déploiement',
    text: "Je conçois la base PostgreSQL, l'API NestJS, l'interface React/TypeScript et le packaging Docker Compose pour garder une architecture lisible de bout en bout.",
  },
  {
    Icon: ShieldCheck,
    title: 'Applications prêtes pour la production',
    text: "Authentification par rôles, jetons JWT, environnements Linux et bases réseau (attestation HCIA-Datacom) pour livrer des outils fiables dès le premier jour.",
  },
];

function handleSpotlight(e: PointerEvent<HTMLElement>) {
  if (e.pointerType !== 'mouse') return;
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
}

export default function About() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  // Counterpoint vertical drift between editorial copy and portrait frame
  const textY = useTransform(scrollYProgress, [0, 1], [24, -24]);
  const portraitY = useTransform(scrollYProgress, [0, 1], [-18, 22]);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative z-10 border-t border-white/[0.07] py-24 sm:py-32 overflow-x-clip"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-14 lg:px-8">
        {/* Left 7 Cols: Humanized Narrative & Working Style */}
        <motion.div
          style={reduce ? undefined : { y: textY }}
          initial={reduce ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.45, ease }}
          className="lg:col-span-7"
        >
          <h2 className="font-display text-4xl font-bold tracking-[-0.035em] leading-[1.02] text-[#F0F4FA] sm:text-5xl lg:text-6xl">
            Comment je travaille{' '}
            <span className="font-serif-italic font-normal text-[#38BDF8]">au quotidien.</span>
          </h2>

          <div className="mt-7 space-y-4">
            <p className="max-w-[60ch] text-lg leading-relaxed text-[#E2EAF6] sm:text-xl">
              Je suis Mohamed Faye, étudiant en DIC1 Informatique à l’École Supérieure Polytechnique de Dakar après mon DUT obtenu en 2026. Ce qui m’intéresse, c’est de partir d’un besoin concret sur le terrain et d’aller jusqu’à un outil utilisé en production.
            </p>
            <p className="max-w-[60ch] text-base leading-relaxed text-[#93A2B8] sm:text-lg">
              Chez Autoroutes du Sénégal, j’ai d’abord observé le poste de contrôle avec les opérateurs avant d’écrire une ligne de code. Pour le Cabinet Mame Fary et Amsa Shop, j’ai échangé directement avec la docteure et la gérante pour livrer des interfaces claires, rapides et faciles à prendre en main.
            </p>
          </div>

          {/* 2 Working Pillars */}
          <div className="mt-9 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {principles.map(({ Icon, title, text }) => (
              <div
                key={title}
                onPointerMove={handleSpotlight}
                className="glass-slab spotlight-card p-5 sm:p-6"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#38BDF8]/22 bg-[#38BDF8]/10 text-[#38BDF8]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-display text-lg font-bold tracking-tight text-[#F0F4FA]">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#93A2B8]">{text}</p>
              </div>
            ))}
          </div>

          {/* Spoken Languages */}
          <div className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-white/10 bg-[#0A101E]/75 px-4 py-3.5 sm:px-5">
            <span className="inline-flex items-center gap-2 font-mono-code text-xs font-semibold text-[#38BDF8]">
              <Globe2 className="h-4 w-4" aria-hidden="true" />
              <span>Langues</span>
            </span>
            <span className="hidden h-4 w-px bg-white/12 sm:block" aria-hidden="true" />
            <ul className="flex flex-wrap items-center gap-2">
              {profile.languages.map((lang) => (
                <li
                  key={lang.name}
                  className="rounded-full border border-white/10 bg-[#050810] px-3 py-1 text-xs text-[#E2EAF6]"
                >
                  <span className="font-semibold">{lang.name}</span>
                  <span className="ml-1.5 text-[#93A2B8]">{lang.level}</span>
                </li>
              ))}
            </ul>
          </div>
        </motion.div>

        {/* Right 5 Cols: Physical 3D Smoked-Glass Portrait Card (ONLY authentic suit portrait) */}
        <motion.div
          style={reduce ? undefined : { y: portraitY }}
          initial={reduce ? false : { opacity: 0, y: 18, scale: 0.98 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.5, delay: 0.05, ease }}
          className="lg:col-span-5"
        >
          <TiltFrame3D maxTilt={6}>
            <figure className="glass-slab overflow-hidden p-3 sm:p-3.5">
              <div className="relative overflow-hidden rounded-[1.15rem] bg-[#070C17]">
                <img
                  src={profile.photo}
                  alt={`Portrait de ${profile.fullName}`}
                  loading="lazy"
                  width={512}
                  height={593}
                  className="aspect-[4/5] w-full object-cover object-[center_18%]"
                />
                {/* Cubic-eased bottom gradient scrim */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(5,8,16,0) 0%, rgba(5,8,16,0.22) 38%, rgba(5,8,16,0.72) 76%, rgba(5,8,16,0.92) 100%)',
                  }}
                />
                <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
                  <div>
                    <p className="font-display text-lg font-bold tracking-tight text-[#F0F4FA]">
                      {profile.fullName}
                    </p>
                    <p className="font-mono-code text-xs text-[#C2CEDF]">
                      {profile.degree} · {profile.schoolShort}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/16 bg-[#050810]/75 px-2.5 py-1 font-mono-code text-[11px] text-[#E2EAF6] backdrop-blur-md">
                    <MapPin className="h-3 w-3 text-[#38BDF8]" aria-hidden="true" />
                    <span>Dakar</span>
                  </span>
                </div>
              </div>

              <figcaption className="mt-3 grid grid-cols-2 gap-2 px-1 pb-1">
                <div className="rounded-xl border border-white/8 bg-[#050810]/70 px-3 py-2.5">
                  <div className="font-mono-code text-[10px] uppercase tracking-[0.12em] text-[#93A2B8]">
                    Disponibilité
                  </div>
                  <div className="mt-0.5 text-xs font-semibold text-[#F0F4FA]">
                    Stage & missions
                  </div>
                </div>
                <div className="rounded-xl border border-white/8 bg-[#050810]/70 px-3 py-2.5">
                  <div className="font-mono-code text-[10px] uppercase tracking-[0.12em] text-[#93A2B8]">
                    Format
                  </div>
                  <div className="mt-0.5 text-xs font-semibold text-[#F0F4FA]">
                    Dakar & à distance
                  </div>
                </div>
              </figcaption>
            </figure>
          </TiltFrame3D>
        </motion.div>
      </div>
    </section>
  );
}
