import { useEffect, useState } from 'react';
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from 'motion/react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { profile } from '../../data/profile';

const navLinks = [
  { id: 'projects', name: 'Projets', href: '#projects' },
  { id: 'skills', name: 'Compétences', href: '#skills' },
  { id: 'journey', name: 'Parcours', href: '#journey' },
  { id: 'credentials', name: 'Diplômes', href: '#credentials' },
  { id: 'about', name: 'À propos', href: '#about' },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState('');
  const { scrollY, scrollYProgress } = useScroll();

  // Only toggles boolean once when crossing 36px (zero per-frame React re-renders!)
  useMotionValueEvent(scrollY, 'change', (latest) => {
    const next = latest > 36;
    setScrolled((prev) => (prev === next ? prev : next));
  });

  // Zero-layout-reflow IntersectionObserver for active section highlighting
  useEffect(() => {
    const ids = ['home', ...navLinks.map((l) => l.id), 'contact'];
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            setActive(id === 'home' ? '' : id);
          }
        }
      },
      { rootMargin: '-28% 0px -60% 0px', threshold: 0 },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth >= 1024) setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    };
  }, [menuOpen]);

  return (
    <>
      <a href="#main-content" className="skip-link">
        Aller au contenu principal
      </a>

      <header
        className={`fixed inset-x-0 top-0 z-50 h-16 border-b backdrop-blur-lg transition-colors duration-300 ${
          scrolled
            ? 'border-white/10 bg-[#050810]/90'
            : 'border-white/[0.06] bg-[#050810]/65'
        }`}
      >
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          {/* Identity */}
          <a
            href="#home"
            className="flex shrink-0 items-center gap-2.5 group"
            aria-label="Mohamed Faye, retour en haut"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#2563EB] to-[#0EA5E9] font-display text-xs font-bold text-white shadow-[0_6px_18px_rgba(37,99,235,0.35)]">
              MF
            </span>
            <span className="font-display text-sm font-semibold tracking-tight text-[#F0F4FA] whitespace-nowrap">
              <span className="sm:hidden">M. Faye</span>
              <span className="hidden sm:inline">{profile.fullName}</span>
            </span>
            <span className="hidden xl:inline font-mono-code text-[11px] text-[#93A2B8] whitespace-nowrap">
              {profile.degree} · {profile.schoolShort}
            </span>
          </a>

          {/* Desktop Navigation */}
          <nav
            aria-label="Navigation principale"
            className="hidden lg:flex items-center gap-1 rounded-full border border-white/10 bg-[#0C1220]/75 p-1"
          >
            {navLinks.map((link) => {
              const isActive = active === link.id;
              return (
                <a
                  key={link.id}
                  href={link.href}
                  aria-current={isActive ? 'location' : undefined}
                  className={`relative whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    isActive ? 'text-[#050810]' : 'text-[#93A2B8] hover:text-[#F0F4FA]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
                      className="absolute inset-0 rounded-full bg-[#F0F4FA]"
                    />
                  )}
                  <span className="relative z-10">{link.name}</span>
                </a>
              );
            })}
          </nav>

          {/* Right CTA + Mobile Trigger */}
          <div className="flex shrink-0 items-center gap-2">
            <a
              href="#contact"
              className="btn-sheen inline-flex h-9 items-center gap-1.5 rounded-full bg-[#2563EB] px-4 text-xs font-semibold text-white shadow-[0_8px_22px_rgba(37,99,235,0.35)] hover:bg-[#1D4ED8]"
            >
              <span className="sm:hidden">Contact</span>
              <span className="hidden sm:inline">Me contacter</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              className="pressable inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/12 bg-[#0C1220]/80 text-[#F0F4FA] lg:hidden cursor-pointer"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Pure GPU Scroll Progress Hairline (zero React re-renders) */}
        <div aria-hidden="true" className="absolute bottom-0 left-0 h-[2px] w-full bg-white/[0.06]">
          <motion.div
            className="h-full w-full origin-left bg-gradient-to-r from-[#2563EB] to-[#38BDF8]"
            style={{ scaleX: scrollYProgress }}
          />
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            key="mobile-nav-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setMenuOpen(false)}
            className="fixed inset-0 z-40 bg-[#050810]/75 backdrop-blur-sm lg:hidden"
            aria-hidden="true"
          />
        )}
        {menuOpen && (
          <motion.nav
            key="mobile-nav-drawer"
            id="mobile-nav-drawer"
            aria-label="Menu mobile"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            className="glass-slab fixed inset-x-4 top-20 z-50 p-3 lg:hidden"
          >
            <ul className="space-y-1">
              {navLinks.map((link) => (
                <li key={link.id}>
                  <a
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className="flex min-h-[44px] items-center justify-between rounded-xl px-4 py-2.5 text-sm font-medium text-[#F0F4FA]/90 hover:bg-white/[0.06]"
                  >
                    <span>{link.name}</span>
                    <ArrowUpRight className="h-4 w-4 text-[#93A2B8]" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-3 border-t border-white/10 pt-3">
              <a
                href={profile.cv}
                download="CV-Mohamed-Faye-DIC1-ESP.pdf"
                onClick={() => setMenuOpen(false)}
                className="flex min-h-[44px] items-center justify-center rounded-xl bg-[#F0F4FA] px-4 text-sm font-semibold text-[#050810]"
              >
                Télécharger mon CV (PDF)
              </a>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}
