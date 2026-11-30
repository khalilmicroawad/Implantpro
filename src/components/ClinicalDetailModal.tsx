import React, { useEffect } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  ShieldAlert,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { ClinicalDetailPayload } from '../lib/clinicalGlossary';
import { speakAnatomyTerm, stopAnatomySpeech } from '../lib/speech';
import type { ClinicalStepSeverity } from '../types/implant';

interface ClinicalDetailModalProps {
  detail: ClinicalDetailPayload | null;
  onClose: () => void;
}

export function getSeverityStyle(severity: ClinicalStepSeverity = 'info') {
  switch (severity) {
    case 'critical':
      return {
        badgeClass: 'bg-[#EF4444]/15 border-[#EF4444]/55 text-red-200',
        cardHover: 'hover:border-[#EF4444]/75',
        iconColor: 'text-[#EF4444]',
        Icon: ShieldAlert,
      };
    case 'caution':
      return {
        badgeClass: 'bg-amber-500/15 border-amber-400/55 text-amber-200',
        cardHover: 'hover:border-amber-400/75',
        iconColor: 'text-amber-400',
        Icon: AlertTriangle,
      };
    case 'safe':
      return {
        badgeClass: 'bg-[#10B981]/15 border-[#10B981]/55 text-emerald-200',
        cardHover: 'hover:border-[#10B981]/75',
        iconColor: 'text-[#10B981]',
        Icon: CheckCircle2,
      };
    case 'info':
    default:
      return {
        badgeClass: 'bg-[#38BDF8]/15 border-[#38BDF8]/55 text-sky-200',
        cardHover: 'hover:border-[#38BDF8]/75',
        iconColor: 'text-[#38BDF8]',
        Icon: Info,
      };
  }
}

export const ClinicalDetailModal: React.FC<ClinicalDetailModalProps> = ({
  detail,
  onClose,
}) => {
  useEffect(() => {
    if (!detail) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        stopAnatomySpeech();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [detail, onClose]);

  if (!detail) return null;

  const style = getSeverityStyle(detail.severity);
  const SeverityIcon = style.Icon;

  const handleClose = () => {
    stopAnatomySpeech();
    onClose();
  };

  return (
    <div
      dir="ltr"
      role="dialog"
      aria-modal="true"
      aria-labelledby="clinical-detail-heading"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/80 backdrop-blur-sm p-0 sm:p-4"
      onClick={handleClose}
    >
      <div
        className="w-full sm:max-w-lg bg-[#1E293B] border border-[#334155] rounded-t-3xl sm:rounded-2xl shadow-2xl p-5 sm:p-6 space-y-5 max-h-[88vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Row: Category Label + Close Button */}
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-semibold text-slate-400">
            {detail.categoryLabel || 'Clinical Protocol'}
          </span>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close detail popup"
            className="btn-press min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-[#0F172A] border border-[#334155] text-slate-300 hover:text-white hover:border-[#38BDF8]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 1. Large Clear English Heading + Instant Audio Pronunciation Button */}
        <div className="flex items-start justify-between gap-3">
          <h3
            id="clinical-detail-heading"
            className="text-xl sm:text-2xl font-bold text-white leading-snug"
          >
            {detail.heading}
          </h3>
          <button
            type="button"
            onClick={() => speakAnatomyTerm(detail.speakTerm || detail.heading, true, 0.9)}
            aria-label={`Pronounce ${detail.heading}`}
            title="Pronounce term"
            className="btn-press min-h-[44px] min-w-[44px] shrink-0 flex items-center justify-center rounded-xl bg-[#38BDF8]/15 border border-[#38BDF8]/50 text-[#38BDF8] hover:bg-[#38BDF8] hover:text-[#0F172A] transition-colors"
          >
            <Volume2 className="w-5 h-5" />
          </button>
        </div>

        {/* 2. Highlighted Clinical Rule / Number Badge */}
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl border text-xs sm:text-sm font-bold font-mono-num ${style.badgeClass}`}
          >
            <SeverityIcon className={`w-4 h-4 shrink-0 ${style.iconColor}`} />
            <span>{detail.badge}</span>
          </span>
        </div>

        {/* 3. Simplified Clinical Explanation + Audio Playback */}
        <div className="bg-[#0F172A] border border-[#334155] rounded-xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#38BDF8]">
              Simplified Clinical Explanation
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  speakAnatomyTerm(
                    `${detail.heading}. Rule: ${detail.badge}. ${detail.detail}`,
                    true,
                    0.9
                  )
                }
                className="btn-press min-h-[34px] px-3 py-1 rounded-lg bg-[#1E293B] border border-[#334155] hover:border-[#38BDF8] text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5"
              >
                <Volume2 className="w-3.5 h-3.5 text-[#38BDF8]" />
                <span>Listen to Explanation</span>
              </button>
              <button
                type="button"
                onClick={stopAnatomySpeech}
                aria-label="Stop audio playback"
                title="Stop audio"
                className="btn-press min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg bg-[#1E293B] border border-[#334155] hover:border-slate-400 text-slate-400 hover:text-white"
              >
                <VolumeX className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <p className="text-sm sm:text-[15px] text-slate-100 leading-relaxed">
            {detail.detail}
          </p>
        </div>

        {/* 4. Clear "Got it / Close" Action */}
        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={handleClose}
            className="btn-press w-full sm:w-auto min-h-[48px] px-6 py-2.5 rounded-xl bg-[#38BDF8] hover:bg-[#7DD3FC] text-[#0F172A] text-sm font-extrabold transition-colors"
          >
            Got it / Close
          </button>
        </div>
      </div>
    </div>
  );
};
