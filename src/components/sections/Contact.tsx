import { useState, type PointerEvent } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Download,
  Github,
  Instagram,
  Linkedin,
  Mail,
  MessageCircle,
  Phone,
  Sparkles,
} from 'lucide-react';
import { profile } from '../../data/profile';

const ease = [0.22, 1, 0.36, 1] as const;

const primaryChannels = [
  {
    name: 'E-mail direct',
    value: profile.email,
    detail: 'Réponse sous 24 h',
    href: `mailto:${profile.email}`,
    Icon: Mail,
    external: false,
  },
  {
    name: 'WhatsApp',
    value: profile.phone,
    detail: 'Échange rapide',
    href: profile.whatsapp,
    Icon: MessageCircle,
    external: true,
  },
  {
    name: 'LinkedIn',
    value: 'Mohamed Faye',
    detail: 'Parcours et réseau',
    href: profile.socials.linkedin,
    Icon: Linkedin,
    external: true,
  },
];

const secondaryLinks = [
  { name: 'GitHub', href: profile.socials.github, Icon: Github, external: true },
  { name: 'Téléphone', href: profile.phoneHref, Icon: Phone, external: false },
  { name: 'Instagram', href: profile.socials.instagram, Icon: Instagram, external: true },
];

function handleSpotlight(e: PointerEvent<HTMLElement>) {
  if (e.pointerType !== 'mouse') return;
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
}

export default function Contact() {
  const reduce = useReducedMotion();
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  return (
    <section
      id="contact"
      className="relative z-10 overflow-hidden border-t border-white/[0.07] py-24 sm:py-32"
    >
      {/* Subtle cobalt ambient wash at section base */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-44 left-1/2 h-[480px] w-[920px] -translate-x-1/2 rounded-full opacity-55"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(37,99,235,0.22) 0%, rgba(56,189,248,0.08) 42%, transparent 72%)',
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.45, ease }}
          className="max-w-3xl"
        >
          <h2 className="font-display text-4xl font-bold tracking-[-0.035em] leading-[1.02] text-[#F0F4FA] sm:text-5xl lg:text-6xl">
            Un stage ingénieur{' '}
            <span className="font-serif-italic font-normal text-[#38BDF8]">
              ou un projet à construire ?
            </span>
          </h2>
          <p className="mt-5 max-w-[58ch] text-base leading-relaxed text-[#93A2B8] sm:text-lg">
            Je suis disponible pour un stage ingénieur (DIC1) ou le développement d’une application web sur mesure. Basé à {profile.location}, disponible en présentiel et à distance.
          </p>

          {/* Primary Conversion Actions (Single-line buttons, clear hierarchy) */}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href={`mailto:${profile.email}`}
              className="btn-roll bg-[#F0F4FA] text-[#050810] shadow-[0_14px_34px_-10px_rgba(240,244,250,0.4)] hover:bg-white"
            >
              <span className="btn-roll__label text-sm">
                <span className="btn-roll__inner">
                  <span>Envoyer un e-mail</span>
                  <span>Envoyer un e-mail</span>
                </span>
              </span>
              <span className="btn-roll__chip bg-[#050810] text-[#F0F4FA]">
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </a>

            <button
              type="button"
              onClick={handleCopyEmail}
              className="btn-sheen inline-flex h-[46px] items-center gap-2 rounded-full border border-white/18 bg-[#0C1220]/85 px-5 text-sm font-semibold text-[#F0F4FA] hover:border-[#38BDF8]/50 cursor-pointer"
            >
              {copied ? (
                <Check className="h-4 w-4 text-[#10B981]" aria-hidden="true" />
              ) : (
                <Copy className="h-4 w-4 text-[#38BDF8]" aria-hidden="true" />
              )}
              <span>{copied ? 'Adresse copiée' : 'Copier l’e-mail'}</span>
            </button>

            <a
              href={profile.cv}
              download="Mohamed_Faye_CV.pdf"
              className="btn-sheen inline-flex h-[46px] items-center gap-2 rounded-full border border-white/15 bg-[#070B14] px-5 text-sm font-semibold text-[#C2CEDF] hover:border-white/30 hover:text-[#F0F4FA]"
            >
              <Download className="h-4 w-4 text-[#38BDF8]" aria-hidden="true" />
              <span>Télécharger le CV</span>
            </a>

            <span className="sr-only" aria-live="polite">
              {copied ? `Adresse ${profile.email} copiée dans le presse-papiers.` : ''}
            </span>
          </div>
        </motion.div>

        {/* 3 Direct Contact Cards */}
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.45, delay: 0.05, ease }}
          className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-3"
        >
          {primaryChannels.map(({ name, value, detail, href, Icon, external }) => (
            <a
              key={name}
              href={href}
              target={external ? '_blank' : undefined}
              rel={external ? 'noopener noreferrer' : undefined}
              onPointerMove={handleSpotlight}
              className="glass-slab spotlight-card group flex flex-col justify-between p-6 transition-colors hover:border-[#38BDF8]/40"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#38BDF8]/22 bg-[#38BDF8]/10 text-[#38BDF8]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <ArrowUpRight
                  className="h-5 w-5 text-[#93A2B8] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#F0F4FA]"
                  aria-hidden="true"
                />
              </div>

              <div className="mt-6 min-w-0">
                <p className="font-mono-code text-xs text-[#93A2B8]">
                  {name} · {detail}
                </p>
                <p className="mt-1.5 font-display text-lg font-bold tracking-tight text-[#F0F4FA] break-all sm:break-normal">
                  {value}
                </p>
              </div>
            </a>
          ))}
        </motion.div>

        {/* Secondary Links & Cross-Link to Creative 3D Edition */}
        <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-7">
          <div className="flex flex-wrap items-center gap-2">
            {secondaryLinks.map(({ name, href, Icon, external }) => (
              <a
                key={name}
                href={href}
                target={external ? '_blank' : undefined}
                rel={external ? 'noopener noreferrer' : undefined}
                className="pressable whitespace-nowrap inline-flex items-center gap-2 rounded-full border border-white/12 bg-[#0A101E]/75 px-4 py-2 text-xs font-medium text-[#C2CEDF] hover:border-white/30 hover:text-[#F0F4FA]"
              >
                <Icon className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
                <span>{name}</span>
              </a>
            ))}
          </div>

          <a
            href={profile.creativePortfolio}
            target="_blank"
            rel="noopener noreferrer"
            className="pressable whitespace-nowrap inline-flex items-center gap-2 rounded-full border border-[#38BDF8]/28 bg-[#38BDF8]/10 px-4 py-2 text-xs font-semibold text-[#E2EAF6] hover:border-[#38BDF8]/55 hover:bg-[#38BDF8]/16"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
            <span>Explorer le portfolio créatif</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
