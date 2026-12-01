import React from 'react';
import { FileText, X } from 'lucide-react';
import type { Lang, LocalizedText, PocketProtocol } from '../types/implant';
import { pickText } from '../types/implant';

interface PocketProtocolModalProps {
  open: boolean;
  onClose: () => void;
  lessonTitle: LocalizedText;
  protocol: PocketProtocol;
  lang: Lang;
}

export const PocketProtocolModal: React.FC<PocketProtocolModalProps> = ({
  open,
  onClose,
  lessonTitle,
  protocol,
  lang,
}) => {
  if (!open) return null;

  return (
    <div
      dir="ltr"
      className="fixed inset-0 z-50 bg-[#1E2229]/85 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 text-left"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full sm:max-w-lg bg-[#F5EFE6] border border-[#0F3460]/20 rounded-t-2xl sm:rounded-2xl max-h-[88dvh] flex flex-col overflow-hidden text-[#1E2229]">
        <div className="flex items-center justify-between gap-3 px-5 py-4 bg-[#0F3460] text-white border-b border-[#F5EFE6]/15">
          <div className="flex items-center gap-2.5 min-w-0">
            <FileText className="w-5 h-5 text-[#DBEAFE] shrink-0" />
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-bold text-white truncate">
                Pocket Clinical Protocol
              </h3>
              <p className="text-xs text-white/75 truncate">{pickText(lessonTitle, 'en')}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="btn-press min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg bg-[#1E2229] border border-[#F5EFE6]/15 text-white/85 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto text-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-white border border-[#0F3460]/20 rounded-xl p-3.5">
              <div className="text-xs text-[#1E2229]/70">Speed (RPM)</div>
              <div className="text-sm font-mono-num font-bold text-[#0F3460] mt-1">
                {protocol.rpmRange}
              </div>
            </div>
            <div className="bg-white border border-[#0F3460]/20 rounded-xl p-3.5">
              <div className="text-xs text-[#1E2229]/70">Insertion Torque</div>
              <div className="text-sm font-mono-num font-bold text-[#0F3460] mt-1">
                {protocol.insertionTorque}
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#0F3460]/20 rounded-xl p-3.5">
            <div className="text-xs font-semibold text-[#0F3460] mb-2">
              Critical Safety Distances
            </div>
            <ul className="space-y-1.5 text-xs sm:text-sm text-[#1E2229]">
              {protocol.safetyDistances.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-[#0F3460] font-bold">•</span>
                  <span>{pickText(item, 'en')}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white border border-[#0F3460]/20 rounded-xl p-3.5">
            <div className="text-xs font-semibold text-[#0F3460] mb-1">
              Irrigation Rule
            </div>
            <p className="text-xs sm:text-sm text-[#1E2229] leading-relaxed">
              {pickText(protocol.irrigationRule, 'en')}
            </p>
          </div>

          <div className="bg-[#DBEAFE] border border-[#0F3460]/30 rounded-xl p-3.5">
            <div className="text-xs font-semibold text-[#0F3460] mb-1">
              Procedural Sequence
            </div>
            <p className="text-xs sm:text-sm font-mono-num text-[#0F3460] font-semibold leading-relaxed">
              {pickText(protocol.drillingSequence, 'en')}
            </p>
          </div>
        </div>

        <div className="p-4 border-t border-[#0F3460]/20 bg-[#F5EFE6]">
          <button
            type="button"
            onClick={onClose}
            className="btn-press w-full min-h-[44px] rounded-xl bg-[#0F3460] text-white font-bold text-sm hover:opacity-90"
          >
            Close Protocol
          </button>
        </div>
      </div>
    </div>
  );
};
