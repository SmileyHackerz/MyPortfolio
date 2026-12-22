import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Cpu,
  FileSpreadsheet,
  Lock,
  Plus,
  RotateCcw,
  ShieldAlert,
  UserCheck,
  Users,
} from 'lucide-react';
import type { ProjectArchNode } from '../../data/projects';

/**
 * Interactive clickable system architecture diagram tailored to every project.
 */
export function ProjectArchitectureView({
  nodes,
  projectShort,
}: {
  nodes: ProjectArchNode[];
  projectShort: string;
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const current = nodes[activeIdx] ?? nodes[0];

  return (
    <div className="flex h-full w-full flex-col justify-between bg-[#070C17] p-4 sm:p-6 overflow-y-auto">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-mono-code text-[11px] font-semibold text-[#38BDF8]">
          <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Architecture · {projectShort}</span>
        </span>
        <span className="font-mono-code text-[10px] text-[#93A2B8]">
          Clique sur une couche
        </span>
      </div>

      {/* 4 Connected Architectural Nodes */}
      <div className="my-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {nodes.map((node, i) => {
          const isSelected = i === activeIdx;
          const isUpstream = i < activeIdx;
          return (
            <button
              key={node.layer}
              type="button"
              onClick={() => setActiveIdx(i)}
              aria-pressed={isSelected}
              className={`pressable relative rounded-xl border p-3 text-left cursor-pointer transition-all ${
                isSelected
                  ? 'border-[#38BDF8]/60 bg-[#38BDF8]/14 shadow-[0_0_24px_rgba(56,189,248,0.18)]'
                  : isUpstream
                    ? 'border-emerald-400/25 bg-emerald-400/[0.06] hover:border-white/25'
                    : 'border-white/10 bg-[#0C1324] hover:border-white/25'
              }`}
            >
              <div className="flex items-center justify-between font-mono-code text-[10px]">
                <span className={isSelected ? 'font-bold text-[#38BDF8]' : 'text-[#93A2B8]'}>
                  0{i + 1}
                </span>
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isSelected
                      ? 'bg-[#38BDF8] shadow-[0_0_8px_#38BDF8]'
                      : isUpstream
                        ? 'bg-emerald-400/70'
                        : 'bg-white/20'
                  }`}
                  aria-hidden="true"
                />
              </div>
              <p className="mt-1.5 font-display text-xs font-bold text-[#F0F4FA] leading-tight">
                {node.layer}
              </p>
              <p className="mt-1 truncate font-mono-code text-[10px] text-[#93A2B8]">
                {node.tech}
              </p>
            </button>
          );
        })}
      </div>

      {/* Selected Layer Deep-Dive Inspector */}
      <div className="rounded-xl border border-[#38BDF8]/25 bg-[#0C1426]/90 p-3.5 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-display text-sm font-bold text-[#F0F4FA]">
            0{activeIdx + 1} · {current.layer} : {current.role}
          </span>
          <span className="rounded-full border border-white/12 bg-[#050810] px-2.5 py-0.5 font-mono-code text-[10px] text-[#38BDF8]">
            {current.tech}
          </span>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-[#C2CEDF] sm:text-[13px]">
          {current.detail}
        </p>
      </div>
    </div>
  );
}

const MCI_SCENARIOS = [
  { id: 'a1', label: 'Panne VL · A1 PK 18', zone: 'Axe A1 · Dakar → AIBD', agent: 'Agent #104' },
  { id: 'a2', label: 'Pluie forte · A2 PK 42', zone: 'Axe A2 · Thiès → Touba', agent: 'Agent #209' },
] as const;

const MCI_STEPS = ['Déclaration', 'Suivi', 'Actions', 'Résolution'] as const;

/**
 * Interactive 4-Step Locked Incident Simulator for MCI (Autoroutes du Sénégal).
 */
export function MciWorkflowDemo() {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [step, setStep] = useState(0);
  const [blockedMsg, setBlockedMsg] = useState<string | null>(null);
  const [exported, setExported] = useState(false);

  const scenario = MCI_SCENARIOS[scenarioIdx];

  const handleStepClick = (target: number) => {
    if (target <= step) {
      setBlockedMsg(null);
      return;
    }
    if (target === step + 1) {
      setStep(target);
      setBlockedMsg(null);
      if (target < 3) setExported(false);
    } else {
      setBlockedMsg(
        `Étape verrouillée : valide d’abord « ${MCI_STEPS[step + 1]} » (règle métier NestJS).`,
      );
    }
  };

  const reset = () => {
    setStep(0);
    setBlockedMsg(null);
    setExported(false);
  };

  return (
    <div className="flex h-full w-full flex-col justify-between bg-[#070C17] p-4 sm:p-6 overflow-y-auto">
      {/* Top Bar: Scenario Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {MCI_SCENARIOS.map((sc, i) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => {
                setScenarioIdx(i);
                reset();
              }}
              aria-pressed={scenarioIdx === i}
              className={`pressable whitespace-nowrap rounded-full border px-2.5 py-1 font-mono-code text-[10px] font-semibold cursor-pointer ${
                scenarioIdx === i
                  ? 'border-[#38BDF8]/55 bg-[#38BDF8]/15 text-[#F0F4FA]'
                  : 'border-white/10 bg-[#0C1324] text-[#93A2B8] hover:text-[#F0F4FA]'
              }`}
            >
              {sc.label}
            </button>
          ))}
        </div>
        <span className="font-mono-code text-[10px] text-[#93A2B8]">{scenario.agent}</span>
      </div>

      {/* 4-Step Locked Pipeline */}
      <div className="my-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {MCI_STEPS.map((label, i) => {
          const done = i < step;
          const current = i === step;
          const locked = i > step + 1;
          return (
            <button
              key={label}
              type="button"
              onClick={() => handleStepClick(i)}
              className={`pressable rounded-xl border p-3 text-left cursor-pointer transition-colors ${
                current
                  ? 'border-[#38BDF8]/60 bg-[#38BDF8]/14 text-[#F0F4FA]'
                  : done
                    ? 'border-emerald-400/35 bg-emerald-500/10 text-emerald-100'
                    : locked
                      ? 'border-white/8 bg-[#0A101E] text-[#93A2B8]/70 hover:border-amber-400/40'
                      : 'border-white/20 bg-[#0E172B] text-[#E2EAF6] hover:border-[#38BDF8]/50'
              }`}
            >
              <div className="flex items-center justify-between font-mono-code text-[10px]">
                <span>0{i + 1}</span>
                {done ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                ) : locked ? (
                  <Lock className="h-3 w-3 text-[#93A2B8]/60" aria-hidden="true" />
                ) : current ? (
                  <span className="text-[#38BDF8]">Actif</span>
                ) : (
                  <span className="text-[#93A2B8]">Suivant</span>
                )}
              </div>
              <p className="mt-1.5 font-display text-xs font-bold">{label}</p>
            </button>
          );
        })}
      </div>

      {/* Feedback & Direct Action Footer */}
      <div className="rounded-xl border border-white/10 bg-[#0C1324] p-3.5">
        {blockedMsg ? (
          <div className="flex items-start gap-2 text-xs text-amber-200">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
            <span>{blockedMsg}</span>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2 text-xs text-[#C2CEDF]">
            <span>
              <strong className="text-[#F0F4FA]">{scenario.zone}</strong> · Étape en cours :{' '}
              <span className="text-[#38BDF8] font-semibold">{MCI_STEPS[step]}</span>
            </span>
          </div>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-2">
          {step < 3 ? (
            <button
              type="button"
              onClick={() => handleStepClick(step + 1)}
              className="pressable whitespace-nowrap inline-flex items-center gap-1.5 rounded-full bg-[#F0F4FA] px-3.5 py-1.5 text-[11px] font-semibold text-[#050810] cursor-pointer"
            >
              <span>Valider → {MCI_STEPS[step + 1]}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setExported(true)}
              className="pressable whitespace-nowrap inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-3.5 py-1.5 text-[11px] font-semibold text-[#050810] cursor-pointer"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{exported ? 'Rapport Excel ADS généré ✓' : 'Exporter rapport Excel'}</span>
            </button>
          )}

          {step < 2 && (
            <button
              type="button"
              onClick={() => handleStepClick(3)}
              className="pressable whitespace-nowrap inline-flex items-center gap-1 rounded-full border border-white/14 bg-[#070C17] px-3 py-1.5 font-mono-code text-[10px] text-[#93A2B8] hover:border-amber-400/45 hover:text-amber-200 cursor-pointer"
            >
              <AlertCircle className="h-3 w-3" aria-hidden="true" />
              <span>Tenter de sauter à 04</span>
            </button>
          )}

          {step > 0 && (
            <button
              type="button"
              onClick={reset}
              className="pressable whitespace-nowrap inline-flex items-center gap-1 rounded-full border border-white/12 px-2.5 py-1.5 font-mono-code text-[10px] text-[#93A2B8] hover:text-[#F0F4FA] cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Rejouer</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

interface QueueTicket {
  id: string;
  patient: string;
  service: string;
}

const INITIAL_QUEUE: QueueTicket[] = [
  { id: 'T010', patient: 'Cheikh Faye', service: 'Général' },
  { id: 'T011', patient: 'Aminata Diop', service: 'Pédiatrie' },
  { id: 'T012', patient: 'Moussa Ndiaye', service: 'Général' },
];

/**
 * Interactive Synced Patient + Doctor Queue Simulator for JammLine.
 */
export function JammLineQueueDemo() {
  const [inConsult, setInConsult] = useState<QueueTicket>({
    id: 'T009',
    patient: 'Fatou Sall',
    service: 'Général',
  });
  const [queue, setQueue] = useState<QueueTicket[]>(INITIAL_QUEUE);
  const [nextNum, setNextNum] = useState(13);
  const [doneCount, setDoneCount] = useState(8);

  const callNext = () => {
    if (queue.length === 0) return;
    const [next, ...rest] = queue;
    setInConsult(next);
    setQueue(rest);
    setDoneCount((c) => c + 1);
  };

  const addTicket = () => {
    const id = `T0${nextNum}`;
    const services = ['Général', 'Pédiatrie', 'Cardiologie'];
    setQueue((q) => [
      ...q,
      { id, patient: `Patient #${nextNum}`, service: services[nextNum % services.length] },
    ]);
    setNextNum((n) => n + 1);
  };

  const myTicket = queue[0];

  return (
    <div className="flex h-full w-full flex-col justify-between bg-[#070C17] p-4 sm:p-6 overflow-y-auto">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-mono-code text-[11px] font-semibold text-emerald-300">
          <Users className="h-3.5 w-3.5" aria-hidden="true" />
          <span>File synchronisée · Médecin ↔ Patient</span>
        </span>
        <span className="font-mono-code text-[10px] text-[#93A2B8]">
          Terminés : {doneCount} · En attente : {queue.length}
        </span>
      </div>

      {/* Synced 2-Pane Live Stage */}
      <div className="my-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {/* Doctor Pane */}
        <div className="rounded-xl border border-[#3B82F6]/30 bg-[#0D162B] p-3.5">
          <div className="flex items-center justify-between font-mono-code text-[10px] text-[#93A2B8]">
            <span>POSTE MÉDECIN</span>
            <span className="text-[#38BDF8]">En consultation</span>
          </div>
          <p className="mt-2 font-display text-lg font-bold text-[#F0F4FA]">
            {inConsult.id} · {inConsult.patient}
          </p>
          <p className="text-xs text-[#93A2B8]">{inConsult.service}</p>

          <button
            type="button"
            onClick={callNext}
            disabled={queue.length === 0}
            className="pressable mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#2563EB] px-3 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{queue.length > 0 ? `Appeler ${queue[0].id}` : 'File vide'}</span>
          </button>
        </div>

        {/* Patient Mobile Pane */}
        <div className="rounded-xl border border-emerald-400/30 bg-[#091D20] p-3.5">
          <div className="flex items-center justify-between font-mono-code text-[10px] text-emerald-200/80">
            <span>MOBILE PATIENT</span>
            <span>{myTicket ? `~${queue.length * 6} min` : 'Prêt'}</span>
          </div>
          {myTicket ? (
            <>
              <p className="mt-2 font-display text-lg font-bold text-white">
                Prochain : {myTicket.id}
              </p>
              <p className="text-xs text-emerald-100/80">
                {myTicket.patient} · Position 1 / {queue.length}
              </p>
            </>
          ) : (
            <>
              <p className="mt-2 font-display text-lg font-bold text-white">Aucun ticket</p>
              <p className="text-xs text-emerald-100/80">Ajoute un ticket ci-dessous</p>
            </>
          )}

          <button
            type="button"
            onClick={addTicket}
            className="pressable mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-emerald-400/40 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-100 hover:bg-emerald-500/25 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Prendre le ticket T0{nextNum}</span>
          </button>
        </div>
      </div>

      {/* Live Queue Strip */}
      <div className="flex flex-wrap items-center gap-1.5 font-mono-code text-[10px] text-[#93A2B8]">
        <span>File active :</span>
        {queue.length === 0 ? (
          <span className="text-emerald-300">Tous les patients ont été pris en charge</span>
        ) : (
          queue.slice(0, 5).map((t, i) => (
            <span
              key={t.id}
              className={`rounded-full border px-2 py-0.5 ${
                i === 0
                  ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                  : 'border-white/10 bg-[#0C1324] text-[#C2CEDF]'
              }`}
            >
              {t.id}
            </span>
          ))
        )}
      </div>
    </div>
  );
}
