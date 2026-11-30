import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock,
  Info,
  RotateCcw,
  ShieldAlert,
  Volume2,
} from 'lucide-react';
import {
  resolveClinicalTermDetail,
  type ClinicalDetailPayload,
} from '../lib/clinicalGlossary';
import { speakAnatomyTerm } from '../lib/speech';

interface Stage2WidgetProps {
  onInspectDetail: (detail: ClinicalDetailPayload) => void;
}

const InteractiveTermChip: React.FC<{
  term: string;
  lookupKey?: string;
  speakText?: string;
  accent?: 'red' | 'amber' | 'cyan' | 'emerald';
  onInspectDetail: (detail: ClinicalDetailPayload) => void;
}> = ({ term, lookupKey, speakText, accent = 'cyan', onInspectDetail }) => {
  const styles: Record<string, string> = {
    red: 'bg-[#EF4444]/12 border-[#EF4444]/45 text-red-100 hover:border-[#EF4444]',
    amber: 'bg-amber-500/12 border-amber-400/45 text-amber-100 hover:border-amber-400',
    cyan: 'bg-[#1E293B] border-[#334155] text-white hover:border-[#38BDF8]',
    emerald: 'bg-[#10B981]/12 border-[#10B981]/45 text-emerald-100 hover:border-[#10B981]',
  };
  const iconColors: Record<string, string> = {
    red: 'text-[#EF4444]',
    amber: 'text-amber-400',
    cyan: 'text-[#38BDF8]',
    emerald: 'text-[#10B981]',
  };

  return (
    <div
      dir="ltr"
      className={`inline-flex items-center rounded-xl border transition-colors ${styles[accent]}`}
    >
      <button
        type="button"
        onClick={() =>
          onInspectDetail(
            resolveClinicalTermDetail(lookupKey ?? term, {
              categoryLabel: 'Stage 2 · Pre-op Assessment',
            })
          )
        }
        className="btn-press min-h-[36px] px-3 py-1 text-xs font-semibold inline-flex items-center gap-1.5 text-left"
      >
        <span>{term}</span>
        <Info className={`w-3.5 h-3.5 shrink-0 opacity-80 ${iconColors[accent]}`} />
      </button>
      <button
        type="button"
        onClick={() => speakAnatomyTerm(speakText ?? term, true, 0.9)}
        aria-label={`Pronounce ${term}`}
        title={`Pronounce ${term}`}
        className="btn-press min-h-[36px] px-2 border-l border-current/15 flex items-center justify-center hover:text-white"
      >
        <Volume2 className={`w-3.5 h-3.5 shrink-0 ${iconColors[accent]}`} />
      </button>
    </div>
  );
};

/* ============================================================================
 * LESSON 1: Contraindications & Triage (Shield + Gauge + 3-Toggle Quick Check)
 * ========================================================================== */
export const Lesson1ContraindicationsWidget: React.FC<Stage2WidgetProps> = ({
  onInspectDetail,
}) => {
  const [hba1cControlled, setHba1cControlled] = useState(true);
  const [smokingActive, setSmokingActive] = useState(false);
  const [bisphosphonate, setBisphosphonate] = useState<'none' | 'oral' | 'iv'>('none');

  const verdict = useMemo(() => {
    if (bisphosphonate === 'iv') {
      return {
        status: 'contraindicated' as const,
        titleEn: 'Contraindicated',
        reasonEn:
          'Elective implant placement is unsafe due to high MRONJ risk from IV antiresorptive therapy.',
        protocolEn: 'IV Bisphosphonates',
        protocolLabel: 'Avoid Elective Surgery',
      };
    }
    if (!hba1cControlled || smokingActive || bisphosphonate === 'oral') {
      const steps: string[] = [];
      if (!hba1cControlled) steps.push('Control HbA1c ≤ 7.0%');
      if (smokingActive) steps.push('Smoking Cessation Protocol');
      if (bisphosphonate === 'oral') steps.push('Oral Bisphosphonate Consult');
      return {
        status: 'protocol' as const,
        titleEn: 'Proceed with Protocol',
        reasonEn:
          'Surgery may proceed only after completing the targeted medical optimization steps below:',
        protocolEn: !hba1cControlled
          ? 'HbA1c ≤ 7.0%'
          : smokingActive
            ? 'Smoking Cessation Protocol'
            : 'Oral Bisphosphonates',
        protocolLabel: steps.join(' · '),
      };
    }
    return {
      status: 'cleared' as const,
      titleEn: 'Cleared for Surgery',
      reasonEn:
        'No systemic red flags detected. Patient is medically cleared for standard implant placement.',
      protocolEn: 'Standard Surgical Protocol',
      protocolLabel: 'Standard Surgical Protocol',
    };
  }, [hba1cControlled, smokingActive, bisphosphonate]);

  return (
    <div dir="ltr" className="space-y-5">
      {/* Animated Status Badge Cards: Absolute (Red Pulsing Shield) & Relative (Amber Animated Gauge) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Absolute Contraindications */}
        <div className="bg-[#0F172A] border border-[#EF4444]/45 rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <svg viewBox="0 0 56 56" className="w-12 h-12 shrink-0" aria-hidden="true">
                <circle
                  cx="28"
                  cy="28"
                  r="24"
                  fill="none"
                  stroke="#EF4444"
                  strokeWidth="2"
                  className="animate-shield-pulse"
                />
                <path
                  d="M28 8L43 14.5V27C43 36.2 36.6 44.3 28 47C19.4 44.3 13 36.2 13 27V14.5L28 8Z"
                  fill="#450A0A"
                  stroke="#EF4444"
                  strokeWidth="2.2"
                />
                <path
                  d="M23 23L33 33M33 23L23 33"
                  stroke="#FCA5A5"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-sm sm:text-base font-bold text-[#FCA5A5]">
                    Absolute Contraindications
                  </h4>
                  <button
                    type="button"
                    onClick={() => speakAnatomyTerm('Absolute Contraindications', true, 0.9)}
                    aria-label="Pronounce Absolute Contraindications"
                    className="btn-press p-1 rounded-lg bg-[#1E293B] text-[#EF4444] hover:text-white"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-xs text-slate-300 mt-0.5">
                  Do not place elective implants. Tap any item for details.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <InteractiveTermChip
              term="IV Bisphosphonates"
              speakText="Intravenous Bisphosphonates"
              accent="red"
              onInspectDetail={onInspectDetail}
            />
            <InteractiveTermChip
              term="Recent MI <6m"
              speakText="Recent Myocardial Infarction less than 6 months"
              accent="red"
              onInspectDetail={onInspectDetail}
            />
            <InteractiveTermChip
              term="Head/Neck Radiotherapy"
              speakText="Head and Neck Radiotherapy"
              accent="red"
              onInspectDetail={onInspectDetail}
            />
          </div>
        </div>

        {/* Relative Contraindications */}
        <div className="bg-[#0F172A] border border-amber-500/45 rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <svg viewBox="0 0 56 56" className="w-12 h-12 shrink-0" aria-hidden="true">
                <path
                  d="M10 36 A 18 18 0 0 1 46 36"
                  fill="none"
                  stroke="#334155"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <path
                  d="M10 36 A 18 18 0 0 1 40 21"
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth="5"
                  strokeLinecap="round"
                  className="animate-glow-dash"
                />
                <circle cx="28" cy="36" r="3.5" fill="#FBBF24" />
                <line
                  x1="28"
                  y1="36"
                  x2="38"
                  y2="23"
                  stroke="#FDE68A"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              </svg>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-sm sm:text-base font-bold text-amber-300">
                    Relative Contraindications
                  </h4>
                  <button
                    type="button"
                    onClick={() => speakAnatomyTerm('Relative Contraindications', true, 0.9)}
                    aria-label="Pronounce Relative Contraindications"
                    className="btn-press p-1 rounded-lg bg-[#1E293B] text-amber-400 hover:text-white"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-xs text-slate-300 mt-0.5">
                  Requires medical stabilization or protocol before surgery.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <InteractiveTermChip
              term="HbA1c ≤ 7.0%"
              speakText="Hemoglobin A1C less than or equal to 7.0 percent"
              accent="amber"
              onInspectDetail={onInspectDetail}
            />
            <InteractiveTermChip
              term="Smoking Cessation Protocol"
              accent="amber"
              onInspectDetail={onInspectDetail}
            />
            <InteractiveTermChip
              term="Oral Bisphosphonates"
              accent="amber"
              onInspectDetail={onInspectDetail}
            />
          </div>
        </div>
      </div>

      {/* 3-Toggle Interactive "Quick Patient Check" Widget */}
      <div className="bg-[#0F172A] border border-[#334155] rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h4 className="text-sm sm:text-base font-bold text-white">
              Quick Patient Check (Interactive Triage)
            </h4>
            <button
              type="button"
              onClick={() => speakAnatomyTerm('Quick Patient Check', true, 0.9)}
              aria-label="Pronounce Quick Patient Check"
              className="btn-press p-1 rounded-lg bg-[#1E293B] text-[#38BDF8]"
            >
              <Volume2 className="w-3.5 h-3.5" />
            </button>
          </div>
          <span className="text-xs text-slate-400">
            Toggle parameters for instant surgical verdict
          </span>
        </div>

        {/* 3 Toggles */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Toggle 1: HbA1c */}
          <div className="bg-[#1E293B] border border-[#334155] rounded-xl p-3 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-200">
              <span>HbA1c Level</span>
              <button
                type="button"
                onClick={() => speakAnatomyTerm('HbA1c Level', true, 0.9)}
                aria-label="Pronounce HbA1c Level"
                className="text-[#38BDF8] hover:text-white"
              >
                <Volume2 className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setHba1cControlled(true)}
                className={`btn-press min-h-[36px] px-2 rounded-lg text-xs font-bold transition-colors ${
                  hba1cControlled
                    ? 'bg-[#10B981] text-[#0F172A]'
                    : 'bg-[#0F172A] text-slate-300 border border-[#334155]'
                }`}
              >
                ≤ 7.0%
              </button>
              <button
                type="button"
                onClick={() => setHba1cControlled(false)}
                className={`btn-press min-h-[36px] px-2 rounded-lg text-xs font-bold transition-colors ${
                  !hba1cControlled
                    ? 'bg-amber-400 text-[#0F172A]'
                    : 'bg-[#0F172A] text-slate-300 border border-[#334155]'
                }`}
              >
                &gt; 7.0%
              </button>
            </div>
          </div>

          {/* Toggle 2: Smoking */}
          <div className="bg-[#1E293B] border border-[#334155] rounded-xl p-3 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-200">
              <span>Smoking Status</span>
              <button
                type="button"
                onClick={() => speakAnatomyTerm('Smoking Status', true, 0.9)}
                aria-label="Pronounce Smoking Status"
                className="text-[#38BDF8] hover:text-white"
              >
                <Volume2 className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setSmokingActive(false)}
                className={`btn-press min-h-[36px] px-2 rounded-lg text-xs font-bold transition-colors ${
                  !smokingActive
                    ? 'bg-[#10B981] text-[#0F172A]'
                    : 'bg-[#0F172A] text-slate-300 border border-[#334155]'
                }`}
              >
                Non-Smoker
              </button>
              <button
                type="button"
                onClick={() => setSmokingActive(true)}
                className={`btn-press min-h-[36px] px-2 rounded-lg text-xs font-bold transition-colors ${
                  smokingActive
                    ? 'bg-amber-400 text-[#0F172A]'
                    : 'bg-[#0F172A] text-slate-300 border border-[#334155]'
                }`}
              >
                Smoker
              </button>
            </div>
          </div>

          {/* Toggle 3: Bisphosphonates */}
          <div className="bg-[#1E293B] border border-[#334155] rounded-xl p-3 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-200">
              <span>Bisphosphonate Type</span>
              <button
                type="button"
                onClick={() => speakAnatomyTerm('Bisphosphonate Type', true, 0.9)}
                aria-label="Pronounce Bisphosphonate Type"
                className="text-[#38BDF8] hover:text-white"
              >
                <Volume2 className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {(['none', 'oral', 'iv'] as const).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setBisphosphonate(opt)}
                  className={`btn-press min-h-[36px] px-2 rounded-lg text-xs font-bold uppercase transition-colors ${
                    bisphosphonate === opt
                      ? opt === 'iv'
                        ? 'bg-[#EF4444] text-white'
                        : opt === 'oral'
                          ? 'bg-amber-400 text-[#0F172A]'
                          : 'bg-[#10B981] text-[#0F172A]'
                      : 'bg-[#0F172A] text-slate-300 border border-[#334155]'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Animated Clinical Verdict Output */}
        <div
          className={`rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all duration-200 ${
            verdict.status === 'contraindicated'
              ? 'bg-[#450A0A]/60 border-[#EF4444] text-red-100'
              : verdict.status === 'protocol'
                ? 'bg-amber-500/15 border-amber-400 text-amber-100'
                : 'bg-[#064E3B]/50 border-[#10B981] text-emerald-100'
          }`}
        >
          <div className="flex items-start gap-3">
            {verdict.status === 'contraindicated' ? (
              <ShieldAlert className="w-6 h-6 text-[#EF4444] shrink-0 mt-0.5 animate-pulse" />
            ) : verdict.status === 'protocol' ? (
              <AlertTriangle className="w-6 h-6 text-amber-400 shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="w-6 h-6 text-[#10B981] shrink-0 mt-0.5" />
            )}
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-sm sm:text-base font-extrabold text-white">
                  {verdict.titleEn}
                </span>
                <button
                  type="button"
                  onClick={() => speakAnatomyTerm(verdict.titleEn, true, 0.9)}
                  aria-label={`Pronounce ${verdict.titleEn}`}
                  className="btn-press p-1 rounded-lg bg-[#0F172A]/60 text-white hover:text-[#38BDF8]"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-xs leading-relaxed opacity-95">{verdict.reasonEn}</p>
            </div>
          </div>

          <InteractiveTermChip
            term={verdict.protocolLabel}
            lookupKey={verdict.protocolEn}
            accent={
              verdict.status === 'contraindicated'
                ? 'red'
                : verdict.status === 'protocol'
                  ? 'amber'
                  : 'emerald'
            }
            onInspectDetail={onInspectDetail}
          />
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * LESSON 2: Clinical Space Rules (Animated SVG Mesiodistal & Vertical Diagram)
 * ========================================================================== */
export const Lesson2ClinicalSpaceWidget: React.FC<Stage2WidgetProps> = ({
  onInspectDetail,
}) => {
  const [diagramMode, setDiagramMode] = useState<'single' | 'dual'>('single');

  return (
    <div dir="ltr" className="bg-[#0F172A] border border-[#334155] rounded-2xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h4 className="text-sm sm:text-base font-bold text-white">
              Mesiodistal &amp; Vertical Space Ruler
            </h4>
            <button
              type="button"
              onClick={() =>
                speakAnatomyTerm('Mesiodistal and Vertical Space Ruler', true, 0.9)
              }
              aria-label="Pronounce Mesiodistal and Vertical Space Ruler"
              className="btn-press p-1 rounded-lg bg-[#1E293B] text-[#38BDF8]"
            >
              <Volume2 className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Switch between Single Implant and Adjacent Implants spacing zones, or tap any rule badge below
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-[#1E293B] border border-[#334155] p-1 gap-1">
          <button
            type="button"
            onClick={() => setDiagramMode('single')}
            className={`btn-press min-h-[34px] px-3 rounded-lg text-xs font-bold transition-colors ${
              diagramMode === 'single'
                ? 'bg-[#38BDF8] text-[#0F172A]'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            1.5 mm + 7.0 mm Rule
          </button>
          <button
            type="button"
            onClick={() => setDiagramMode('dual')}
            className={`btn-press min-h-[34px] px-3 rounded-lg text-xs font-bold transition-colors ${
              diagramMode === 'dual'
                ? 'bg-[#38BDF8] text-[#0F172A]'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            3.0 mm Inter-Implant
          </button>
        </div>
      </div>

      {/* Custom Animated SVG Mesiodistal & Interocclusal Diagram */}
      <div className="bg-[#0B1120] border border-[#334155] rounded-xl p-2 sm:p-4 overflow-hidden">
        <svg
          viewBox="0 0 640 310"
          className="w-full h-auto max-h-[320px] select-none"
          role="img"
          aria-label="Mesiodistal and vertical dental implant spacing diagram"
        >
          {/* Opposing Antagonist Occlusal Plane at Top */}
          <path
            d="M70 30 Q 150 52 220 38 Q 320 50 420 38 Q 490 52 570 30 L 570 8 L 70 8 Z"
            fill="#1E293B"
            stroke="#475569"
            strokeWidth="1.5"
          />
          <text x="320" y="24" textAnchor="middle" fill="#94A3B8" fontSize="11" fontWeight="600">
            Opposing Occlusal Plane
          </text>

          {/* Alveolar Bone Crest */}
          <path
            d="M40 165 L 600 165 L 600 300 L 40 300 Z"
            fill="#172554"
            fillOpacity="0.35"
            stroke="#334155"
            strokeWidth="1.5"
          />
          {/* Soft Tissue / Gingiva Band */}
          <path
            d="M40 140 Q 160 132 230 144 Q 320 146 410 144 Q 480 132 600 140 L 600 165 L 40 165 Z"
            fill="#9F1239"
            fillOpacity="0.35"
          />

          {/* Left Natural Tooth (Crown + Root) */}
          <g>
            <path
              d="M95 142 C 92 108, 100 84, 130 84 C 160 84, 168 108, 165 142 Z"
              fill="#E2E8F0"
              stroke="#94A3B8"
              strokeWidth="1.5"
            />
            <path
              d="M110 142 L 118 265 Q 130 278 142 265 L 152 142 Z"
              fill="#CBD5E1"
              stroke="#64748B"
              strokeWidth="1.5"
            />
            <text x="130" y="118" textAnchor="middle" fill="#0F172A" fontSize="11" fontWeight="700">
              Tooth
            </text>
          </g>

          {/* Right Natural Tooth (Crown + Root) */}
          <g>
            <path
              d="M475 142 C 472 108, 480 84, 510 84 C 540 84, 548 108, 545 142 Z"
              fill="#E2E8F0"
              stroke="#94A3B8"
              strokeWidth="1.5"
            />
            <path
              d="M488 142 L 498 265 Q 510 278 522 265 L 530 142 Z"
              fill="#CBD5E1"
              stroke="#64748B"
              strokeWidth="1.5"
            />
            <text x="510" y="118" textAnchor="middle" fill="#0F172A" fontSize="11" fontWeight="700">
              Tooth
            </text>
          </g>

          {diagramMode === 'single' ? (
            <>
              <g>
                <rect
                  x="294"
                  y="164"
                  width="52"
                  height="104"
                  rx="6"
                  fill="#38BDF8"
                  fillOpacity="0.22"
                  stroke="#38BDF8"
                  strokeWidth="2"
                />
                {[178, 192, 206, 220, 234, 248].map((yPos) => (
                  <line
                    key={yPos}
                    x1="292"
                    y1={yPos}
                    x2="348"
                    y2={yPos + 4}
                    stroke="#7DD3FC"
                    strokeWidth="2"
                  />
                ))}
                <rect x="302" y="146" width="36" height="18" rx="3" fill="#94A3B8" />
              </g>

              <rect
                x="165"
                y="156"
                width="129"
                height="114"
                fill="#10B981"
                fillOpacity="0.08"
              />
              <line
                x1="168"
                y1="196"
                x2="291"
                y2="196"
                stroke="#10B981"
                strokeWidth="2.5"
                className="animate-glow-dash"
              />
              <rect x="198" y="176" width="64" height="20" rx="10" fill="#064E3B" stroke="#10B981" />
              <text x="230" y="190" textAnchor="middle" fill="#6EE7B7" fontSize="11" fontWeight="700">
                ≥ 1.5 mm
              </text>

              <rect
                x="346"
                y="156"
                width="129"
                height="114"
                fill="#10B981"
                fillOpacity="0.08"
              />
              <line
                x1="349"
                y1="196"
                x2="472"
                y2="196"
                stroke="#10B981"
                strokeWidth="2.5"
                className="animate-glow-dash"
              />
              <rect x="378" y="176" width="64" height="20" rx="10" fill="#064E3B" stroke="#10B981" />
              <text x="410" y="190" textAnchor="middle" fill="#6EE7B7" fontSize="11" fontWeight="700">
                ≥ 1.5 mm
              </text>

              <line
                x1="166"
                y1="286"
                x2="474"
                y2="286"
                stroke="#38BDF8"
                strokeWidth="2.8"
                className="animate-glow-dash"
              />
              <line x1="166" y1="274" x2="166" y2="296" stroke="#38BDF8" strokeWidth="2" />
              <line x1="474" y1="274" x2="474" y2="296" stroke="#38BDF8" strokeWidth="2" />
              <rect x="242" y="274" width="156" height="22" rx="11" fill="#0F172A" stroke="#38BDF8" />
              <text x="320" y="289" textAnchor="middle" fill="#38BDF8" fontSize="11" fontWeight="800">
                7.0 mm Total Width
              </text>

              <line
                x1="320"
                y1="48"
                x2="320"
                y2="144"
                stroke="#F59E0B"
                strokeWidth="2.6"
                className="animate-glow-dash"
              />
              <line x1="304" y1="48" x2="336" y2="48" stroke="#F59E0B" strokeWidth="2" />
              <line x1="304" y1="144" x2="336" y2="144" stroke="#F59E0B" strokeWidth="2" />
              <rect x="245" y="84" width="150" height="22" rx="11" fill="#0F172A" stroke="#F59E0B" />
              <text x="320" y="99" textAnchor="middle" fill="#FCD34D" fontSize="11" fontWeight="800">
                7–8 mm Interocclusal
              </text>
            </>
          ) : (
            <>
              {[235, 365].map((xStart, idx) => (
                <g key={idx}>
                  <rect
                    x={xStart}
                    y="164"
                    width="42"
                    height="102"
                    rx="5"
                    fill="#38BDF8"
                    fillOpacity="0.22"
                    stroke="#38BDF8"
                    strokeWidth="2"
                  />
                  {[178, 192, 206, 220, 234, 248].map((yPos) => (
                    <line
                      key={yPos}
                      x1={xStart - 2}
                      y1={yPos}
                      x2={xStart + 44}
                      y2={yPos + 4}
                      stroke="#7DD3FC"
                      strokeWidth="1.8"
                    />
                  ))}
                  <rect x={xStart + 6} y="146" width="30" height="18" rx="3" fill="#94A3B8" />
                </g>
              ))}

              <line
                x1="168"
                y1="210"
                x2="232"
                y2="210"
                stroke="#10B981"
                strokeWidth="2.4"
                className="animate-glow-dash"
              />
              <rect x="171" y="186" width="58" height="19" rx="9" fill="#064E3B" stroke="#10B981" />
              <text x="200" y="199" textAnchor="middle" fill="#6EE7B7" fontSize="10" fontWeight="700">
                1.5 mm
              </text>

              <line
                x1="410"
                y1="210"
                x2="474"
                y2="210"
                stroke="#10B981"
                strokeWidth="2.4"
                className="animate-glow-dash"
              />
              <rect x="413" y="186" width="58" height="19" rx="9" fill="#064E3B" stroke="#10B981" />
              <text x="442" y="199" textAnchor="middle" fill="#6EE7B7" fontSize="10" fontWeight="700">
                1.5 mm
              </text>

              <line
                x1="280"
                y1="210"
                x2="362"
                y2="210"
                stroke="#38BDF8"
                strokeWidth="3"
                className="animate-glow-dash"
              />
              <rect x="282" y="184" width="78" height="22" rx="11" fill="#0F172A" stroke="#38BDF8" />
              <text x="321" y="199" textAnchor="middle" fill="#38BDF8" fontSize="11" fontWeight="800">
                ≥ 3.0 mm
              </text>

              <text x="320" y="289" textAnchor="middle" fill="#7DD3FC" fontSize="11" fontWeight="700">
                Minimum 3.0 mm Implant-to-Implant Spacing
              </text>

              <line
                x1="320"
                y1="48"
                x2="320"
                y2="144"
                stroke="#F59E0B"
                strokeWidth="2.5"
                className="animate-glow-dash"
              />
              <rect x="245" y="84" width="150" height="22" rx="11" fill="#0F172A" stroke="#F59E0B" />
              <text x="320" y="99" textAnchor="middle" fill="#FCD34D" fontSize="11" fontWeight="800">
                7–8 mm Interocclusal
              </text>
            </>
          )}
        </svg>
      </div>

      {/* Quick Tap-to-Inspect Badges */}
      <div className="flex flex-wrap gap-2">
        <InteractiveTermChip
          term="1.5 mm Tooth-to-Implant"
          lookupKey="Tooth-to-Implant Safety Zone"
          accent="emerald"
          onInspectDetail={onInspectDetail}
        />
        <InteractiveTermChip
          term="3.0 mm Inter-Implant"
          lookupKey="Implant-to-Implant Spacing"
          accent="cyan"
          onInspectDetail={onInspectDetail}
        />
        <InteractiveTermChip
          term="7.0 mm Total Width"
          lookupKey="Total Mesiodistal Width"
          accent="cyan"
          onInspectDetail={onInspectDetail}
        />
        <InteractiveTermChip
          term="7–8 mm Interocclusal"
          lookupKey="Interocclusal Clearance"
          accent="amber"
          onInspectDetail={onInspectDetail}
        />
      </div>
    </div>
  );
};

/* ============================================================================
 * LESSON 3: CBCT Safety Margins & D1–D4 Bone Density (Interactive Jaw Cross-Section SVG)
 * ========================================================================== */
type BoneDensityKey = 'D1' | 'D2' | 'D3' | 'D4';

const BONE_DENSITY_DATA: Record<
  BoneDensityKey,
  {
    label: string;
    hu: string;
    location: string;
    corticalThickness: number;
    trabecularDots: number;
    trabecularOpacity: number;
    drillModEn: string;
    drillLookupKey: string;
    drillModSummary: string;
    color: string;
  }
> = {
  D1: {
    label: 'D1 Dense Cortical',
    hu: '> 1250 HU',
    location: 'Anterior Mandible',
    corticalThickness: 18,
    trabecularDots: 26,
    trabecularOpacity: 0.9,
    drillModEn: 'Countersink + Tap',
    drillLookupKey: 'Countersink + Tap',
    drillModSummary:
      'Dense cortical bone generates high friction heat and > 50 Ncm seating torque. Relieve crest with Countersink and pre-thread with Bone Tap.',
    color: '#38BDF8',
  },
  D2: {
    label: 'D2 Porous Cortical & Coarse Trabecular',
    hu: '850–1250 HU',
    location: 'Posterior Mandible / Anterior Maxilla',
    corticalThickness: 12,
    trabecularDots: 20,
    trabecularOpacity: 0.72,
    drillModEn: 'Standard Sequential Drilling',
    drillLookupKey: 'Primary Stability',
    drillModSummary:
      'Ideal bone quality balancing cortical stability and vascular trabeculae. Follow standard sequential drilling under full saline irrigation.',
    color: '#10B981',
  },
  D3: {
    label: 'D3 Thin Cortical & Fine Trabecular',
    hu: '350–850 HU',
    location: 'Anterior / Posterior Maxilla',
    corticalThickness: 7,
    trabecularDots: 13,
    trabecularOpacity: 0.48,
    drillModEn: 'Avoid Countersink · Gentle Final Drill',
    drillLookupKey: 'Countersink',
    drillModSummary:
      'Thin crestal cortex provides key initial engagement. Skip the Countersink drill to preserve crestal primary stability.',
    color: '#F59E0B',
  },
  D4: {
    label: 'D4 Fine Trabecular Only',
    hu: '< 350 HU',
    location: 'Posterior Maxillary Tuberosity',
    corticalThickness: 3.5,
    trabecularDots: 7,
    trabecularOpacity: 0.28,
    drillModEn: 'Undersized Osteotomy (-0.5 mm)',
    drillLookupKey: 'Undersized Osteotomy (-0.5 mm)',
    drillModSummary:
      'Soft spongy bone risks low torque. Undersize final twist drill by 0.5 mm or use CCW Osseodensification to compact trabeculae.',
    color: '#EF4444',
  },
};

const TRABECULAR_POINTS: Array<[number, number]> = [
  [120, 95], [150, 92], [180, 96], [135, 118], [165, 116],
  [112, 138], [142, 140], [176, 138], [126, 162], [168, 160],
  [110, 182], [146, 184], [182, 182], [128, 202], [166, 204],
  [104, 114], [190, 118], [102, 160], [192, 158], [148, 76],
  [124, 78], [174, 78], [116, 222], [180, 220], [148, 218], [148, 100],
];

export const Lesson3CbctBoneDensityWidget: React.FC<Stage2WidgetProps> = ({
  onInspectDetail,
}) => {
  const [selectedDensity, setSelectedDensity] = useState<BoneDensityKey>('D2');
  const spec = BONE_DENSITY_DATA[selectedDensity];
  const visibleDots = TRABECULAR_POINTS.slice(0, spec.trabecularDots);

  return (
    <div dir="ltr" className="bg-[#0F172A] border border-[#334155] rounded-2xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h4 className="text-sm sm:text-base font-bold text-white">
              CBCT Cross-Section &amp; D1–D4 Bone Density Simulator
            </h4>
            <button
              type="button"
              onClick={() =>
                speakAnatomyTerm('CBCT Cross Section and Bone Density', true, 0.9)
              }
              aria-label="Pronounce CBCT Cross Section"
              className="btn-press p-1 rounded-lg bg-[#1E293B] text-[#38BDF8]"
            >
              <Volume2 className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Tap D1–D4 to animate trabecular density, 2.0 mm IAN safety margin, and drilling modification
          </p>
        </div>

        {/* D1 - D4 Selector Tabs */}
        <div className="grid grid-cols-4 gap-1.5 bg-[#1E293B] border border-[#334155] p-1 rounded-xl">
          {(['D1', 'D2', 'D3', 'D4'] as const).map((d) => {
            const active = selectedDensity === d;
            return (
              <button
                key={d}
                type="button"
                onClick={() => {
                  setSelectedDensity(d);
                  speakAnatomyTerm(BONE_DENSITY_DATA[d].label, true, 0.9);
                }}
                className={`btn-press min-h-[38px] px-3 rounded-lg font-mono-num text-xs font-extrabold transition-colors ${
                  active
                    ? 'bg-[#38BDF8] text-[#0F172A]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {d}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        {/* Interactive CBCT Jaw Cross-Section Animated SVG */}
        <div className="lg:col-span-6 bg-[#0B1120] border border-[#334155] rounded-xl p-3">
          <svg
            viewBox="0 0 300 320"
            className="w-full h-auto max-h-[300px] select-none"
            role="img"
            aria-label={`CBCT cross section showing ${spec.label} and 2.0 mm Inferior Alveolar Canal safety zone`}
          >
            <path
              d="M110 42 C 122 30, 178 30, 190 42 C 216 70, 224 148, 214 225 C 206 276, 178 296, 150 296 C 122 296, 94 276, 86 225 C 76 148, 84 70, 110 42 Z"
              fill="#1E293B"
              stroke="#E2E8F0"
              strokeWidth={spec.corticalThickness}
              style={{ transition: 'stroke-width 0.35s ease' }}
            />

            <path
              d="M116 54 C 126 44, 174 44, 184 54 C 204 78, 210 148, 202 220 C 195 262, 172 280, 150 280 C 128 280, 105 262, 98 220 C 90 148, 96 78, 116 54 Z"
              fill="#0F172A"
            />

            <g
              style={{
                opacity: spec.trabecularOpacity,
                transition: 'opacity 0.35s ease',
              }}
            >
              {visibleDots.map(([cx, cy], i) => (
                <g key={i}>
                  <circle cx={cx} cy={cy} r={selectedDensity === 'D1' ? 4.2 : 3.2} fill={spec.color} />
                  {i > 0 && (
                    <line
                      x1={cx}
                      y1={cy}
                      x2={visibleDots[i - 1][0]}
                      y2={visibleDots[i - 1][1]}
                      stroke={spec.color}
                      strokeOpacity="0.4"
                      strokeWidth="1.2"
                    />
                  )}
                </g>
              ))}
            </g>

            <g>
              <rect
                x="132"
                y="42"
                width="36"
                height="136"
                rx="4"
                fill="#38BDF8"
                fillOpacity="0.28"
                stroke="#38BDF8"
                strokeWidth="2"
              />
              {[58, 76, 94, 112, 130, 148, 164].map((yPos) => (
                <line
                  key={yPos}
                  x1="130"
                  y1={yPos}
                  x2="170"
                  y2={yPos + 4}
                  stroke="#7DD3FC"
                  strokeWidth="2"
                />
              ))}
            </g>

            <rect
              x="112"
              y="180"
              width="76"
              height="38"
              rx="6"
              fill="#EF4444"
              className="animate-safety-pulse"
            />
            <line
              x1="150"
              y1="181"
              x2="150"
              y2="217"
              stroke="#FEE2E2"
              strokeWidth="2"
              strokeDasharray="3 3"
            />
            <rect x="92" y="188" width="116" height="20" rx="10" fill="#450A0A" stroke="#EF4444" />
            <text x="150" y="202" textAnchor="middle" fill="#FCA5A5" fontSize="10.5" fontWeight="800">
              2.0 mm Safety Zone
            </text>

            <circle
              cx="150"
              cy="242"
              r="20"
              fill="#7F1D1D"
              stroke="#EF4444"
              strokeWidth="2.5"
            />
            <circle cx="150" cy="242" r="9" fill="#FCA5A5" fillOpacity="0.85" />
            <text x="150" y="278" textAnchor="middle" fill="#FCA5A5" fontSize="10" fontWeight="700">
              Inferior Alveolar Canal
            </text>
          </svg>
        </div>

        {/* Dynamic Bone Density & Drilling Modification Panel */}
        <div className="lg:col-span-6 space-y-3.5">
          <div className="bg-[#1E293B] border border-[#334155] rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-bold text-white">{spec.label}</span>
              <span className="px-2.5 py-0.5 rounded-lg bg-[#0F172A] border border-[#334155] font-mono-num text-xs font-bold text-[#38BDF8]">
                {spec.hu}
              </span>
            </div>

            <div className="text-xs text-slate-300 flex items-center justify-between">
              <span>
                Common Site: <strong className="text-white">{spec.location}</strong>
              </span>
              <button
                type="button"
                onClick={() => speakAnatomyTerm(spec.location, true, 0.9)}
                aria-label={`Pronounce ${spec.location}`}
                className="text-[#38BDF8] hover:text-white"
              >
                <Volume2 className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Matching Drilling Modification Callout */}
            <div className="bg-[#0F172A] border border-[#38BDF8]/40 rounded-xl p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-400">
                  Drilling Modification
                </span>
                <InteractiveTermChip
                  term={spec.drillModEn}
                  lookupKey={spec.drillLookupKey}
                  accent="emerald"
                  onInspectDetail={onInspectDetail}
                />
              </div>
              <p className="text-xs text-slate-200 leading-relaxed">
                {spec.drillModSummary}
              </p>
            </div>

            {/* 2.0 mm Canal Safety Margin Reminder */}
            <div className="bg-[#450A0A]/35 border border-[#EF4444]/45 rounded-xl p-3 space-y-2">
              <InteractiveTermChip
                term="Inferior Alveolar Canal · 2.0 mm Margin"
                lookupKey="Inferior Alveolar Canal"
                speakText="Inferior Alveolar Canal 2.0 millimeter safety margin"
                accent="red"
                onInspectDetail={onInspectDetail}
              />
              <p className="text-xs text-red-100 leading-relaxed">
                Always leave at least <span className="font-mono-num font-bold">2.0 mm</span> of bone above the nerve canal roof to prevent lip paresthesia.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * LESSON 4: Pre-op Protocol (Interactive Pre-op Timeline with Animated Checkmarks)
 * ========================================================================== */
const PREOP_TIMELINE_STEPS = [
  {
    id: 'preop-1h',
    timingEn: '1 Hour Before',
    actionEn: '2g Amoxicillin',
    speakPhrase: '1 Hour Before surgery: 2 grams Amoxicillin prophylactic antibiotic',
    enNote:
      'Oral loading dose 1 hour before incision reaches peak blood levels (or 600 mg Clindamycin if allergic).',
  },
  {
    id: 'preop-1m',
    timingEn: '1 Minute Before',
    actionEn: '0.12% Chlorhexidine Rinse',
    speakPhrase: '1 Minute Before surgery: 0.12 percent Chlorhexidine Rinse for 60 seconds',
    enNote:
      '60-second pre-incision mouth rinse reduces intraoral bacterial counts by over 90%.',
  },
  {
    id: 'preop-guide',
    timingEn: 'Pre-Incision Check',
    actionEn: 'Surgical Guide Verification',
    speakPhrase: 'Surgical Guide Verification through inspection windows',
    enNote:
      'Confirm rock-free seating through every buccal inspection window before starting osteotomy.',
  },
];

export const Lesson4PreopProtocolWidget: React.FC<Stage2WidgetProps> = ({
  onInspectDetail,
}) => {
  const [verifiedIds, setVerifiedIds] = useState<Record<string, boolean>>({});

  const completedCount = PREOP_TIMELINE_STEPS.filter((s) => verifiedIds[s.id]).length;
  const allDone = completedCount === PREOP_TIMELINE_STEPS.length;

  const toggleStep = (id: string) => {
    setVerifiedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div dir="ltr" className="bg-[#0F172A] border border-[#334155] rounded-2xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h4 className="text-sm sm:text-base font-bold text-white">
              Interactive Pre-op Surgical Timeline
            </h4>
            <button
              type="button"
              onClick={() =>
                speakAnatomyTerm('Interactive Preoperative Surgical Timeline', true, 0.9)
              }
              aria-label="Pronounce Preoperative Surgical Timeline"
              className="btn-press p-1 rounded-lg bg-[#1E293B] text-[#38BDF8]"
            >
              <Volume2 className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Tap each milestone circle to check off, or tap the info button for simplified clinical detail
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="font-mono-num text-xs font-bold text-[#10B981]">
            {completedCount} / {PREOP_TIMELINE_STEPS.length}
          </span>
          {completedCount > 0 && (
            <button
              type="button"
              onClick={() => setVerifiedIds({})}
              className="btn-press min-h-[32px] px-2.5 rounded-lg bg-[#1E293B] border border-[#334155] text-xs text-slate-300 hover:text-white inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Sequential Interactive Timeline */}
      <div className="space-y-3">
        {PREOP_TIMELINE_STEPS.map((step, idx) => {
          const isChecked = !!verifiedIds[step.id];
          const isLast = idx === PREOP_TIMELINE_STEPS.length - 1;

          return (
            <div key={step.id} className="relative flex items-stretch gap-3">
              <div className="flex flex-col items-center shrink-0 pt-3">
                <button
                  type="button"
                  onClick={() => toggleStep(step.id)}
                  aria-label={`Verify ${step.actionEn}`}
                  className={`btn-press w-9 h-9 rounded-full border-2 flex items-center justify-center transition-colors ${
                    isChecked
                      ? 'bg-[#10B981] border-[#10B981] text-[#0F172A] animate-check-pop'
                      : 'bg-[#1E293B] border-[#38BDF8]/70 text-[#38BDF8] hover:border-[#38BDF8]'
                  }`}
                >
                  {isChecked ? (
                    <Check className="w-5 h-5 stroke-[3]" />
                  ) : (
                    <Clock className="w-4 h-4" />
                  )}
                </button>
                {!isLast && (
                  <div
                    className={`w-0.5 flex-1 my-1 rounded-full transition-colors duration-300 ${
                      isChecked ? 'bg-[#10B981]' : 'bg-[#334155]'
                    }`}
                  />
                )}
              </div>

              <div
                onClick={() => toggleStep(step.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggleStep(step.id);
                  }
                }}
                className={`flex-1 rounded-xl border p-3.5 sm:p-4 cursor-pointer transition-colors space-y-2 ${
                  isChecked
                    ? 'bg-[#064E3B]/35 border-[#10B981]'
                    : 'bg-[#1E293B] border-[#334155] hover:border-[#38BDF8]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-lg bg-[#0F172A] border border-[#334155] font-mono-num text-[11px] font-bold text-[#38BDF8]">
                      {step.timingEn}
                    </span>
                    <span className="text-sm font-bold text-white">{step.actionEn}</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onInspectDetail(
                          resolveClinicalTermDetail(step.actionEn, {
                            badge: step.timingEn,
                            detail: step.enNote,
                            categoryLabel: 'Stage 2 · Pre-op Protocol',
                          })
                        );
                      }}
                      aria-label={`Inspect ${step.actionEn}`}
                      title="Tap for simplified explanation"
                      className="btn-press min-h-[32px] px-2.5 flex items-center gap-1 rounded-lg bg-[#0F172A] border border-[#334155] text-xs font-semibold text-slate-200 hover:border-[#38BDF8]"
                    >
                      <Info className="w-3.5 h-3.5 text-[#38BDF8]" />
                      <span className="hidden sm:inline">Explain</span>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        speakAnatomyTerm(step.speakPhrase, true, 0.9);
                      }}
                      aria-label={`Pronounce ${step.actionEn}`}
                      className="btn-press min-h-[32px] min-w-[32px] flex items-center justify-center rounded-lg bg-[#0F172A] border border-[#334155] text-[#38BDF8] hover:border-[#38BDF8]"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">{step.enNote}</p>
              </div>
            </div>
          );
        })}
      </div>

      {allDone && (
        <div className="animate-check-pop rounded-xl bg-[#064E3B]/50 border border-[#10B981] px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-[#10B981] shrink-0" />
            <span className="text-xs sm:text-sm font-extrabold text-white">
              Surgical Readiness Confirmed — Patient Ready for Incision
            </span>
          </div>
          <button
            type="button"
            onClick={() => speakAnatomyTerm('Surgical Readiness Confirmed', true, 0.9)}
            aria-label="Pronounce Surgical Readiness Confirmed"
            className="btn-press p-1.5 rounded-lg bg-[#0F172A] text-[#10B981]"
          >
            <Volume2 className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
