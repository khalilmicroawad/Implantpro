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
      className="fixed inset-0 z-50 bg-black/75 flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full sm:max-w-lg bg-[#1E293B] border border-[#334155] rounded-t-2xl sm:rounded-2xl max-h-[88dvh] flex flex-col">
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-[#334155]">
          <div className="flex items-center gap-2.5 min-w-0">
            <FileText className="w-5 h-5 text-[#38BDF8] shrink-0" />
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-bold text-white truncate">
                {lang === 'ar' ? 'بروتوكول الجيب السريري (Pocket Protocol)' : 'Pocket Clinical Protocol'}
              </h3>
              <p className="text-xs text-slate-400 truncate">{pickText(lessonTitle, lang)}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'ar' ? 'إغلاق' : 'Close'}
            className="btn-press min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg bg-[#0F172A] border border-[#334155] text-slate-300 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto text-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-[#0F172A] border border-[#334155] rounded-xl p-3.5">
              <div className="text-xs text-slate-400">
                {lang === 'ar' ? 'سرعة الدوران (RPM)' : 'Speed (RPM)'}
              </div>
              <div className="text-sm font-mono-num font-bold text-[#38BDF8] mt-1">
                {protocol.rpmRange}
              </div>
            </div>
            <div className="bg-[#0F172A] border border-[#334155] rounded-xl p-3.5">
              <div className="text-xs text-slate-400">
                {lang === 'ar' ? 'عزم الإدخال (Insertion Torque)' : 'Insertion Torque'}
              </div>
              <div className="text-sm font-mono-num font-bold text-[#10B981] mt-1">
                {protocol.insertionTorque}
              </div>
            </div>
          </div>

          <div className="bg-[#0F172A] border border-[#334155] rounded-xl p-3.5">
            <div className="text-xs font-semibold text-slate-300 mb-2">
              {lang === 'ar' ? 'مسافات الأمان الحرجة (Safety Margins)' : 'Critical Safety Distances'}
            </div>
            <ul className="space-y-1.5 text-xs sm:text-sm text-slate-200">
              {protocol.safetyDistances.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-[#10B981] font-bold">•</span>
                  <span>{pickText(item, lang)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-[#0F172A] border border-[#334155] rounded-xl p-3.5">
            <div className="text-xs font-semibold text-slate-300 mb-1">
              {lang === 'ar' ? 'بروتوكول التبريد (Irrigation)' : 'Irrigation Rule'}
            </div>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              {pickText(protocol.irrigationRule, lang)}
            </p>
          </div>

          <div className="bg-[#0F172A] border border-[#334155] rounded-xl p-3.5">
            <div className="text-xs font-semibold text-slate-300 mb-1">
              {lang === 'ar' ? 'تسلسل العمل (Sequence)' : 'Procedural Sequence'}
            </div>
            <p className="text-xs sm:text-sm font-mono-num text-[#38BDF8] leading-relaxed">
              {pickText(protocol.drillingSequence, lang)}
            </p>
          </div>
        </div>

        <div className="p-4 border-t border-[#334155]">
          <button
            type="button"
            onClick={onClose}
            className="btn-press w-full min-h-[44px] rounded-xl bg-[#38BDF8] text-[#0F172A] font-bold text-sm hover:bg-[#7DD3FC]"
          >
            {lang === 'ar' ? 'تم الفهم' : 'Close Protocol'}
          </button>
        </div>
      </div>
    </div>
  );
};
