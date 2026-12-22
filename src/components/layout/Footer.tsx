import { ArrowUp } from 'lucide-react';
import { profile } from '../../data/profile';

export default function Footer() {
  return (
    <footer className="relative z-10 border-t border-white/[0.08] bg-[#050810] py-10">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 text-xs text-[#93A2B8] sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <p>
          © {new Date().getFullYear()} {profile.fullName} · {profile.degree}, {profile.schoolShort}
        </p>
        <div className="flex flex-wrap items-center gap-5">
          <a
            href={profile.creativePortfolio}
            target="_blank"
            rel="noopener noreferrer"
            className="whitespace-nowrap font-medium text-[#F0F4FA]/75 hover:text-[#38BDF8] transition-colors"
          >
            Version créative ↗
          </a>
          <a
            href="#home"
            className="inline-flex items-center gap-1.5 whitespace-nowrap font-mono-code text-[11px] uppercase tracking-[0.14em] text-[#93A2B8] hover:text-[#F0F4FA] transition-colors"
          >
            <span>Haut de page</span>
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
