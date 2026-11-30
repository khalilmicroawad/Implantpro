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
        badgeClass: 'bg-rose-500/20 border-rose-400/60 text-rose-200',
        cardHover: 'hover:border-rose-400/75',
        iconColor: 'text-rose-400',
        Icon: ShieldAlert,
      };
    case 'caution':
      return {
        badgeClass: 'bg-[#FBB836]/20 border-[#FBB836]/60 text-[#FBB836]',
        cardHover: 'hover:border-[#FBB836]/75',
        iconColor: 'text-[#FBB836]',
        Icon: AlertTriangle,
      };
    case 'safe':
      return {
        badgeClass: 'bg-[#FBB836]/20 border-[#FBB836]/60 text-[#FBB836]',
        cardHover: 'hover:border-[#FBB836]/75',
        iconColor: 'text-[#FBB836]',
        Icon: CheckCircle2,
      };
    case 'info':
    default:
      return {
        badgeClass: 'bg-white/10 border-white/25 text-white',
        cardHover: 'hover:border-white/50',
        iconColor: 'text-white',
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
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#1D2733]/85 backdrop-blur-sm p-0 sm:p-4"
      onClick={handleClose}
    >
      <div
        className="w-full sm:max-w-lg bg-[#0A4366] border border-white/15 rounded-t-3xl sm:rounded-2xl shadow-2xl p-5 sm:p-6 space-y-5 max-h-[88vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Row: Category Label + Close Button */}
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-semibold text-white/75">
            {detail.categoryLabel || 'Clinical Protocol'}
          </span>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close detail popup"
            className="btn-press min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-[#1D2733] border border-white/15 text-white/80 hover:text-white hover:border-[#FBB836]"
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
            className="btn-press min-h-[44px] min-w-[44px] shrink-0 flex items-center justify-center rounded-xl bg-[#FBB836] border border-[#FBB836] text-[#1D2733] hover:opacity-90 transition-opacity"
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
        <div className="bg-[#1D2733] border border-white/15 rounded-xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#FBB836]">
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
                className="btn-press min-h-[34px] px-3 py-1 rounded-lg bg-[#0A4366] border border-white/15 hover:border-[#FBB836] text-xs font-semibold text-white inline-flex items-center gap-1.5"
              >
                <Volume2 className="w-3.5 h-3.5 text-[#FBB836]" />
                <span>Listen to Explanation</span>
              </button>
              <button
                type="button"
                onClick={stopAnatomySpeech}
                aria-label="Stop audio playback"
                title="Stop audio"
                className="btn-press min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg bg-[#0A4366] border border-white/15 hover:border-[#FBB836] text-white/75 hover:text-white"
              >
                <VolumeX className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <p className="text-sm sm:text-[15px] text-white leading-relaxed">
            {detail.detail}
          </p>
        </div>

        {/* 4. Clear "Got it / Close" Action */}
        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={handleClose}
            className="btn-press w-full sm:w-auto min-h-[48px] px-6 py-2.5 rounded-xl bg-[#FBB836] hover:opacity-90 text-[#1D2733] text-sm font-extrabold transition-opacity"
          >
            Got it / Close
          </button>
        </div>
      </div>
    </div>
  );
};
