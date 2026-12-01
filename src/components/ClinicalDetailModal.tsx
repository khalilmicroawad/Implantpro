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
        badgeClass: 'bg-[#FEE2E2] border-[#DC2626] text-[#991B1B]',
        cardHover: 'hover:border-[#DC2626]',
        iconColor: 'text-[#DC2626]',
        Icon: ShieldAlert,
      };
    case 'caution':
      return {
        badgeClass: 'bg-[#FEF3C7] border-[#D97706] text-[#92400E]',
        cardHover: 'hover:border-[#D97706]',
        iconColor: 'text-[#D97706]',
        Icon: AlertTriangle,
      };
    case 'safe':
      return {
        badgeClass: 'bg-[#D1FAE5] border-[#059669] text-[#065F46]',
        cardHover: 'hover:border-[#059669]',
        iconColor: 'text-[#059669]',
        Icon: CheckCircle2,
      };
    case 'info':
    default:
      return {
        badgeClass: 'bg-[#DBEAFE] border-[#0F3460] text-[#0F3460]',
        cardHover: 'hover:border-[#0F3460]',
        iconColor: 'text-[#0F3460]',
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
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#1E2229]/85 backdrop-blur-sm p-0 sm:p-4"
      onClick={handleClose}
    >
      <div
        className="w-full sm:max-w-lg bg-[#F5EFE6] border border-[#0F3460]/20 rounded-t-3xl sm:rounded-2xl shadow-2xl p-5 sm:p-6 space-y-5 max-h-[88vh] overflow-y-auto text-[#1E2229]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Row: Category Label + Close Button */}
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-semibold text-[#0F3460]">
            {detail.categoryLabel || 'Clinical Protocol'}
          </span>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close detail popup"
            className="btn-press min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-white border border-[#0F3460]/20 text-[#1E2229] hover:bg-[#0F3460] hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 1. Large Clear English Heading + Instant Audio Pronunciation Button */}
        <div className="flex items-start justify-between gap-3">
          <h3
            id="clinical-detail-heading"
            className="text-xl sm:text-2xl font-bold text-[#1E2229] leading-snug"
          >
            {detail.heading}
          </h3>
          <button
            type="button"
            onClick={() => speakAnatomyTerm(detail.speakTerm || detail.heading, true, 0.9)}
            aria-label={`Pronounce ${detail.heading}`}
            title="Pronounce term"
            className="btn-press min-h-[44px] min-w-[44px] shrink-0 flex items-center justify-center rounded-xl bg-[#0F3460] border border-[#0F3460] text-white hover:opacity-90 transition-opacity"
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
        <div className="bg-white border border-[#0F3460]/20 rounded-xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#0F3460]">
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
                className="btn-press min-h-[34px] px-3 py-1 rounded-lg bg-[#0F3460] text-xs font-semibold text-white hover:opacity-90 inline-flex items-center gap-1.5"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Listen to Explanation</span>
              </button>
              <button
                type="button"
                onClick={stopAnatomySpeech}
                aria-label="Stop audio playback"
                title="Stop audio"
                className="btn-press min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg bg-[#F5EFE6] border border-[#0F3460]/20 text-[#1E2229] hover:bg-[#0F3460] hover:text-white"
              >
                <VolumeX className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <p className="text-sm sm:text-[15px] text-[#1E2229] leading-relaxed">
            {detail.detail}
          </p>
        </div>

        {/* 4. Clear "Got it / Close" Action */}
        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={handleClose}
            className="btn-press w-full sm:w-auto min-h-[48px] px-6 py-2.5 rounded-xl bg-[#0F3460] hover:opacity-90 text-white text-sm font-extrabold transition-opacity"
          >
            Got it / Close
          </button>
        </div>
      </div>
    </div>
  );
};
