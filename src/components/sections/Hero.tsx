import { useEffect, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowRight, Download, Github, Globe2, Linkedin, MapPin } from 'lucide-react';
import TiltFrame3D from '../ui/TiltFrame3D';
import { FEATURED_HUBS } from '../../data/globeHubs';
import { profile } from '../../data/profile';

const ease = [0.16, 1, 0.3, 1] as const;

function formatDakarClock(date: Date): string {
  return new Intl.DateTimeFormat('fr-FR', {
    timeZone: 'Africa/Dakar',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(date);
}

/** Isolated clock leaf so Hero never re-renders once per second */
function DakarClock() {
  const [clock, setClock] = useState(() => formatDakarClock(new Date()));

  useEffect(() => {
    const id = window.setInterval(() => setClock(formatDakarClock(new Date())), 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <span className="font-mono-code text-[11px] text-[#93A2B8]">
      Dakar · {clock} GMT
    </span>
  );
}

interface HeroProps {
  focusedHubId?: string | null;
  onFocusHub?: (id: string | null) => void;
}

export default function Hero({ focusedHubId = null, onFocusHub }: HeroProps) {
  const reduce = useReducedMotion();
  const [pinnedHubId, setPinnedHubId] = useState<string | null>(null);

  const { scrollY } = useScroll();
  const textY = useTransform(scrollY, [0, 700], [0, -36]);
  const portraitY = useTransform(scrollY, [0, 700], [0, 26]);

  return (
    <section
      id="home"
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden"
    >
      {/* Subtle left-side readability cushion over the full-site 3D Internet Globe */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(5,8,16,0.72) 0%, rgba(5,8,16,0.48) 22%, rgba(5,8,16,0.08) 44%, rgba(5,8,16,0) 64%)',
        }}
      />

      {/* Top Editorial Context Line */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pt-22 sm:px-6 sm:pt-24 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3.5 text-xs font-medium text-[#93A2B8]">
          <span>
            {profile.degree} · {profile.schoolShort}
          </span>
          <DakarClock />
        </div>
      </div>

      {/* Core Asymmetric 12-Col Hero Grid */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Left 7 Cols: Masked Kinetic Typography + Direct Conversion Actions */}
          <motion.div
            style={reduce ? undefined : { y: textY }}
            className="lg:col-span-7"
          >
            <h1 className="text-[clamp(2.65rem,6.5vw,5.75rem)] leading-[0.98] tracking-[-0.035em]">
              <span className="block overflow-hidden pb-1">
                <motion.span
                  initial={reduce ? false : { y: '105%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{ duration: 0.85, delay: 0.08, ease }}
                  className="block font-display font-bold text-[#F0F4FA]"
                >
                  {profile.fullName},
                </motion.span>
              </span>
              <span className="block overflow-hidden pb-2">
                <motion.span
                  initial={reduce ? false : { y: '105%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{ duration: 0.9, delay: 0.18, ease }}
                  className="block font-serif-italic font-normal text-[#CFE2FF] leading-[1.12] pb-1"
                >
                  développeur <span className="whitespace-nowrap">full-stack.</span>
                </motion.span>
              </span>
            </h1>

            <motion.p
              initial={reduce ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3, ease }}
              className="mt-5 max-w-[50ch] text-base leading-relaxed text-[#C2CEDF] sm:mt-6 sm:text-lg"
            >
              {profile.bio}
            </motion.p>

            {/* Focused Actions: 1 dominant primary CTA + 1 CV download, strictly single-line */}
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.4, ease }}
              className="mt-8 flex flex-wrap items-center gap-3.5"
            >
              <a
                href="#projects"
                className="btn-roll bg-[#F0F4FA] text-sm text-[#050810] shadow-[0_14px_38px_rgba(37,99,235,0.3)] hover:bg-white"
              >
                <span className="btn-roll__label">
                  <span className="btn-roll__inner">
                    <span>Voir mes 6 projets</span>
                    <span>Voir mes 6 projets</span>
                  </span>
                </span>
                <span className="btn-roll__chip bg-[#2563EB] text-white">
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </a>

              <a
                href={profile.cv}
                download="CV-Mohamed-Faye-DIC1-ESP.pdf"
                className="btn-sheen inline-flex h-[46px] items-center gap-2 rounded-full border border-white/16 bg-[#0C1220]/90 px-5 text-sm font-semibold text-[#F0F4FA] hover:border-white/35 hover:bg-[#121B2E]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Télécharger le CV</span>
              </a>
            </motion.div>
          </motion.div>

          {/* Right 5 Cols: 3D Magnetic Smoked-Glass Portrait Card */}
          <motion.aside
            style={reduce ? undefined : { y: portraitY }}
            initial={reduce ? false : { opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.28, ease }}
            className="mx-auto w-full max-w-[340px] sm:max-w-[368px] lg:col-span-5 lg:mx-0 lg:justify-self-end"
          >
            <TiltFrame3D maxTilt={6.5}>
              <div className="glass-slab p-3">
                <div className="relative aspect-[512/593] w-full overflow-hidden rounded-[18px] bg-[#0B1120]">
                  <img
                    src={profile.photo}
                    alt="Portrait de Mohamed Faye en costume"
                    width={512}
                    height={593}
                    fetchPriority="high"
                    className="h-full w-full object-cover object-top"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(5,8,16,0) 64%, rgba(5,8,16,0.32) 82%, rgba(5,8,16,0.72) 100%)',
                    }}
                  />
                </div>

                <div className="px-2.5 pb-1.5 pt-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-display text-lg font-bold tracking-tight text-[#F0F4FA]">
                        {profile.fullName}
                      </p>
                      <p className="text-xs font-medium text-[#93A2B8]">
                        {profile.degree} · {profile.schoolShort}
                      </p>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 pt-0.5 text-xs text-[#93A2B8]">
                      <MapPin className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
                      <span>Dakar</span>
                    </span>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3.5">
                    <div className="flex items-center gap-1.5">
                      <a
                        href={profile.socials.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Profil GitHub de Mohamed Faye"
                        className="pressable inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-[#C2CEDF] hover:border-white/25 hover:text-white"
                      >
                        <Github className="h-4 w-4" aria-hidden="true" />
                      </a>
                      <a
                        href={profile.socials.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Profil LinkedIn de Mohamed Faye"
                        className="pressable inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-[#C2CEDF] hover:border-white/25 hover:text-white"
                      >
                        <Linkedin className="h-4 w-4" aria-hidden="true" />
                      </a>
                    </div>

                    <a
                      href="#contact"
                      className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-[#38BDF8] hover:text-white transition-colors"
                    >
                      <span>Prendre contact</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>
            </TiltFrame3D>
          </motion.aside>
        </div>
      </div>

      {/* Bottom Interactive Global Network Hub Selector + Scroll Cue */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-6 sm:px-6 sm:pb-8 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4">
          <div
            className="flex flex-wrap items-center gap-2"
            onMouseLeave={() => {
              if (!pinnedHubId) onFocusHub?.(null);
            }}
          >
            <span className="inline-flex items-center gap-1.5 font-mono-code text-[11px] font-medium text-[#93A2B8] mr-1">
              <Globe2 className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
              <span>Réseau mondial :</span>
            </span>
            {FEATURED_HUBS.map((hub) => {
              const isSelected = focusedHubId === hub.id;
              return (
                <button
                  key={hub.id}
                  type="button"
                  onMouseEnter={() => {
                    if (!pinnedHubId) onFocusHub?.(hub.id);
                  }}
                  onClick={() => {
                    const next = pinnedHubId === hub.id ? null : hub.id;
                    setPinnedHubId(next);
                    onFocusHub?.(next);
                  }}
                  aria-pressed={isSelected}
                  className={`pressable whitespace-nowrap inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono-code text-[11px] font-medium cursor-pointer ${
                    isSelected
                      ? 'border-[#38BDF8]/60 bg-[#38BDF8]/18 text-[#F0F4FA] shadow-[0_0_20px_rgba(56,189,248,0.28)]'
                      : 'border-white/12 bg-[#0C1220]/85 text-[#93A2B8] hover:border-white/30 hover:text-[#F0F4FA]'
                  }`}
                >
                  {hub.isOrigin && (
                    <MapPin className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                  )}
                  <span>{hub.label}</span>
                </button>
              );
            })}
          </div>

          <a
            href="#projects"
            className="hidden sm:inline-flex items-center gap-3 whitespace-nowrap font-mono-code text-[11px] uppercase tracking-[0.18em] text-[#93A2B8] hover:text-[#F0F4FA] transition-colors"
          >
            <span className="relative block h-6 w-[1.5px] overflow-hidden bg-white/25">
              <span className="hero-drip-bead absolute left-0 top-0 h-[42%] w-full bg-[#38BDF8]" />
            </span>
            <span>Défiler</span>
          </a>
        </div>
      </div>
    </section>
  );
}
