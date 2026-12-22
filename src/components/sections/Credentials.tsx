import { useEffect, useState, type PointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Award, Expand, GraduationCap, ScrollText, ShieldCheck, X } from 'lucide-react';
import { credentialsData, type Credential } from '../../data/credentials';

const ease = [0.22, 1, 0.36, 1] as const;

const iconById: Record<string, typeof GraduationCap> = {
  dic1: GraduationCap,
  dut: GraduationCap,
  hcia: ShieldCheck,
  bac: ScrollText,
};

function handleSpotlight(e: PointerEvent<HTMLElement>) {
  if (e.pointerType !== 'mouse') return;
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
}

export default function Credentials() {
  const reduce = useReducedMotion();
  const [certModal, setCertModal] = useState<Credential | null>(null);

  useEffect(() => {
    if (!certModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCertModal(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [certModal]);

  return (
    <section
      id="credentials"
      className="relative z-10 border-t border-white/[0.07] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.45, ease }}
          className="max-w-2xl"
        >
          <h2 className="font-display text-4xl font-bold tracking-[-0.035em] leading-[1.02] text-[#F0F4FA] sm:text-5xl lg:text-6xl">
            Diplômes{' '}
            <span className="font-serif-italic font-normal text-[#38BDF8]">et attestations.</span>
          </h2>
          <p className="mt-4 max-w-[54ch] text-base leading-relaxed text-[#93A2B8] sm:text-lg">
            Formation d’ingénieur en cours à l’ESP de Dakar, socle technique DUT et attestation officielle vérifiable.
          </p>
        </motion.div>

        <div className="mt-14 grid grid-cols-1 gap-5 lg:grid-cols-12">
          {credentialsData.map((cred, i) => {
            const Icon = iconById[cred.id] ?? Award;
            const spanClass =
              cred.id === 'dic1' || cred.id === 'hcia' ? 'lg:col-span-7' : 'lg:col-span-5';

            return (
              <motion.article
                key={cred.id}
                onPointerMove={handleSpotlight}
                initial={reduce ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.45, delay: i * 0.05, ease }}
                className={`glass-slab spotlight-card flex h-full flex-col justify-between p-6 sm:p-7 ${spanClass}`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#38BDF8]/22 bg-[#38BDF8]/10 text-[#38BDF8]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>

                    <div className="flex flex-wrap items-center gap-2">
                      {cred.current && (
                        <span className="rounded-full border border-[#38BDF8]/35 bg-[#38BDF8]/12 px-2.5 py-0.5 font-mono-code text-[11px] font-semibold text-[#38BDF8]">
                          En cours
                        </span>
                      )}
                      <span className="font-mono-code text-xs text-[#93A2B8]">{cred.date}</span>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display text-2xl font-bold tracking-tight text-[#F0F4FA]">
                        {cred.title}
                      </h3>
                      <p className="mt-1 text-sm font-medium text-[#C2CEDF]">{cred.level}</p>
                      <p className="mt-0.5 text-sm text-[#93A2B8]">{cred.issuer}</p>

                      <p className="mt-4 max-w-[50ch] text-sm leading-relaxed text-[#93A2B8]">
                        {cred.detail}
                      </p>

                      {cred.code && (
                        <p className="mt-3 font-mono-code text-xs text-[#C2CEDF]">
                          Code de vérification :{' '}
                          <span className="text-[#38BDF8]">{cred.code}</span>
                        </p>
                      )}
                    </div>

                    {cred.image && (
                      <button
                        type="button"
                        onClick={() => setCertModal(cred)}
                        aria-label={`Agrandir le certificat ${cred.title}`}
                        className="group relative w-32 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-[#F4F7FC] p-1 text-left transition-all hover:border-[#38BDF8]/60 hover:-translate-y-0.5 cursor-pointer sm:w-28"
                      >
                        <img
                          src={cred.image}
                          alt={`Aperçu du certificat ${cred.title}`}
                          loading="lazy"
                          className="aspect-[1/1.4] w-full rounded-lg object-cover object-top"
                        />
                        <span className="absolute inset-x-1.5 bottom-1.5 flex items-center justify-center gap-1 rounded-md bg-[#050810]/85 px-2 py-1 font-mono-code text-[10px] font-medium text-[#F0F4FA] backdrop-blur-sm">
                          <Expand className="h-3 w-3 text-[#38BDF8]" aria-hidden="true" />
                          <span>Ouvrir</span>
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      {/* Portaled Certificate Lightbox */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {certModal && certModal.image && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setCertModal(null)}
                className="fixed inset-0 z-[70] flex items-center justify-center bg-[#050810]/86 p-4 backdrop-blur-xl"
                role="dialog"
                aria-modal="true"
                aria-label={certModal.title}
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
                        {certModal.title}
                      </p>
                      <p className="font-mono-code text-xs text-[#93A2B8]">
                        {certModal.issuer}
                        {certModal.code ? ` · ${certModal.code}` : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCertModal(null)}
                      aria-label="Fermer le certificat"
                      className="pressable inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/16 text-[#F0F4FA] hover:bg-white/10 cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-2xl bg-[#F4F7FC] p-2">
                    <img
                      src={certModal.image}
                      alt={`Certificat officiel ${certModal.title}`}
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
