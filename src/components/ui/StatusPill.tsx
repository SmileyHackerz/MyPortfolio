import { CheckCircle2, Clock, Code2, ShieldCheck } from 'lucide-react';
import { statusLabel, type ProjectStatus } from '../../data/projects';

const meta: Record<
  ProjectStatus,
  { Icon: typeof CheckCircle2; tone: string }
> = {
  online: {
    Icon: CheckCircle2,
    tone: 'border-emerald-400/25 bg-emerald-400/10 text-emerald-300',
  },
  internal: {
    Icon: ShieldCheck,
    tone: 'border-amber-400/25 bg-amber-400/10 text-amber-300',
  },
  soon: {
    Icon: Clock,
    tone: 'border-sky-400/25 bg-sky-400/10 text-sky-300',
  },
  code: {
    Icon: Code2,
    tone: 'border-blue-400/25 bg-blue-400/10 text-blue-300',
  },
};

export default function StatusPill({ status }: { status: ProjectStatus }) {
  const { Icon, tone } = meta[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1 font-mono-code text-[11px] font-medium ${tone}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{statusLabel[status]}</span>
    </span>
  );
}
