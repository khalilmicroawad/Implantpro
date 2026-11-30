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
      className="fixed inset-0 z-50 bg-[#1D2733]/85 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full sm:max-w-lg bg-[#0A4366] border border-white/15 rounded-t-2xl sm:rounded-2xl max-h-[88dvh] flex flex-col">
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-white/15">
          <div className="flex items-center gap-2.5 min-w-0">
            <FileText className="w-5 h-5 text-[#FBB836] shrink-0" />
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-bold text-white truncate">
                {lang === 'ar' ? 'بروتوكول الجيب السريري (Pocket Protocol)' : 'Pocket Clinical Protocol'}
              </h3>
              <p className="text-xs text-white/75 truncate">{pickText(lessonTitle, lang)}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'ar' ? 'إغلاق' : 'Close'}
            className="btn-press min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg bg-[#1D2733] border border-white/15 text-white/80 hover:text-white hover:border-[#FBB836]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto text-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-[#1D2733] border border-white/15 rounded-xl p-3.5">
              <div className="text-xs text-white/70">
                {lang === 'ar' ? 'سرعة الدوران (RPM)' : 'Speed (RPM)'}
              </div>
              <div className="text-sm font-mono-num font-bold text-[#FBB836] mt-1">
                {protocol.rpmRange}
              </div>
            </div>
            <div className="bg-[#1D2733] border border-white/15 rounded-xl p-3.5">
              <div className="text-xs text-white/70">
                {lang === 'ar' ? 'عزم الإدخال (Insertion Torque)' : 'Insertion Torque'}
              </div>
              <div className="text-sm font-mono-num font-bold text-[#FBB836] mt-1">
                {protocol.insertionTorque}
              </div>
            </div>
          </div>

          <div className="bg-[#1D2733] border border-white/15 rounded-xl p-3.5">
            <div className="text-xs font-semibold text-white mb-2">
              {lang === 'ar' ? 'مسافات الأمان الحرجة (Safety Margins)' : 'Critical Safety Distances'}
            </div>
            <ul className="space-y-1.5 text-xs sm:text-sm text-white/85">
              {protocol.safetyDistances.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-[#FBB836] font-bold">•</span>
                  <span>{pickText(item, lang)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-[#1D2733] border border-white/15 rounded-xl p-3.5">
            <div className="text-xs font-semibold text-white mb-1">
              {lang === 'ar' ? 'بروتوكول التبريد (Irrigation)' : 'Irrigation Rule'}
            </div>
            <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
              {pickText(protocol.irrigationRule, lang)}
            </p>
          </div>

          <div className="bg-[#1D2733] border border-white/15 rounded-xl p-3.5">
            <div className="text-xs font-semibold text-white mb-1">
              {lang === 'ar' ? 'تسلسل العمل (Sequence)' : 'Procedural Sequence'}
            </div>
            <p className="text-xs sm:text-sm font-mono-num text-[#FBB836] leading-relaxed">
              {pickText(protocol.drillingSequence, lang)}
            </p>
          </div>
        </div>

        <div className="p-4 border-t border-white/15">
          <button
            type="button"
            onClick={onClose}
            className="btn-press w-full min-h-[44px] rounded-xl bg-[#FBB836] text-[#1D2733] font-bold text-sm hover:opacity-90"
          >
            {lang === 'ar' ? 'تم الفهم' : 'Close Protocol'}
          </button>
        </div>
      </div>
    </div>
  );
};
