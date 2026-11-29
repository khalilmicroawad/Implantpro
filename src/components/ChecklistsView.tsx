import React, { useEffect, useState } from 'react';
import { AlertOctagon, CheckSquare, RotateCcw, Square } from 'lucide-react';
import { EMERGENCY_SCENARIOS } from '../data/seedData';
import type { Lang, SurgicalChecklist } from '../types/implant';
import { pickText } from '../types/implant';

interface ChecklistsViewProps {
  checklists: SurgicalChecklist[];
  checkedIds: Record<string, boolean>;
  onToggleItem: (itemId: string) => void;
  onResetChecklist: (itemIds: string[]) => void;
  lang: Lang;
  focusedPhase?: 'preop' | 'intraop' | 'postop' | null;
  focusedItemId?: string | null;
}

export const ChecklistsView: React.FC<ChecklistsViewProps> = ({
  checklists,
  checkedIds,
  onToggleItem,
  onResetChecklist,
  lang,
  focusedPhase,
  focusedItemId,
}) => {
  const [activePhase, setActivePhase] = useState<'preop' | 'intraop' | 'postop'>(
    focusedPhase ?? 'preop'
  );

  useEffect(() => {
    if (focusedPhase) {
      setActivePhase(focusedPhase);
    }
  }, [focusedPhase]);

  useEffect(() => {
    if (!focusedItemId) return;
    const el = document.getElementById(`checklist-item-${focusedItemId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [focusedItemId, activePhase]);

  const activeChecklist =
    checklists.find((c) => c.phase === activePhase) ?? checklists[0];

  const completedInActive = activeChecklist
    ? activeChecklist.items.filter((i) => !!checkedIds[i.id]).length
    : 0;

  return (
    <div className="space-y-6">
      {/* Phase Selector Header */}
      <section className="bg-[#1E293B] border border-[#334155] rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-white">
              {lang === 'ar'
                ? 'قوائم التحقق الجراحية وبروتوكولات الطوارئ'
                : 'Surgical Checklists & Emergency Protocols'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              {lang === 'ar'
                ? 'مرجع غرف العمليات قبل وأثناء وبعد الجراحة مع دليل تدبير المضاعفات الفوري.'
                : 'Chairside safety verification across Pre-Op, Intra-Op, and Post-Op phases.'}
            </p>
          </div>

          {activeChecklist && (
            <button
              type="button"
              onClick={() =>
                onResetChecklist(activeChecklist.items.map((item) => item.id))
              }
              className="btn-press min-h-[40px] inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#0F172A] border border-[#334155] text-xs font-semibold text-slate-200 hover:border-[#38BDF8] self-start"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'تصفير القائمة' : 'Reset Checklist'}</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              { phase: 'preop', ar: 'ما قبل الجراحة (Pre-Op)', en: 'Pre-Op' },
              { phase: 'intraop', ar: 'أثناء الجراحة (Intra-Op)', en: 'Intra-Op' },
              { phase: 'postop', ar: 'بعد الجراحة والتركيب (Post-Op)', en: 'Post-Op & Prosthetic' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.phase}
              type="button"
              onClick={() => setActivePhase(tab.phase)}
              className={`btn-press min-h-[42px] px-4 py-2 rounded-xl border text-xs font-semibold whitespace-nowrap shrink-0 ${
                activePhase === tab.phase
                  ? 'bg-[#38BDF8] border-[#38BDF8] text-[#0F172A]'
                  : 'bg-[#0F172A] border-[#334155] text-slate-300 hover:text-white'
              }`}
            >
              {lang === 'ar' ? tab.ar : tab.en}
            </button>
          ))}
        </div>
      </section>

      {/* Active Checklist Items */}
      {activeChecklist && (
        <section className="bg-[#1E293B] border border-[#334155] rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#334155]">
            <div>
              <h2 className="text-base font-bold text-white">
                {pickText(activeChecklist.title, lang)}
              </h2>
              <p className="text-xs text-slate-400">
                {pickText(activeChecklist.subtitle, lang)}
              </p>
            </div>
            <div className="text-xs font-mono-num text-[#10B981] font-bold tabular-nums">
              {completedInActive}/{activeChecklist.items.length}
            </div>
          </div>

          <div className="space-y-2.5">
            {activeChecklist.items.map((item) => {
              const checked = !!checkedIds[item.id];
              const isFocused = focusedItemId === item.id;
              return (
                <button
                  key={item.id}
                  id={`checklist-item-${item.id}`}
                  type="button"
                  onClick={() => onToggleItem(item.id)}
                  className={`btn-press w-full min-h-[52px] text-start p-3.5 rounded-xl border flex items-start justify-between gap-3 ${
                    isFocused
                      ? 'bg-[#38BDF8]/15 border-[#38BDF8] text-white ring-2 ring-[#38BDF8]/40'
                      : checked
                        ? 'bg-[#10B981]/10 border-[#10B981]/60 text-slate-300'
                        : 'bg-[#0F172A] border-[#334155] text-slate-100 hover:border-[#38BDF8]'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {checked ? (
                      <CheckSquare className="w-5 h-5 text-[#10B981] shrink-0 mt-0.5" />
                    ) : (
                      <Square className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                    )}
                    <span className={`text-xs sm:text-sm leading-relaxed ${checked ? 'line-through opacity-75' : ''}`}>
                      {pickText(item.text, lang)}
                    </span>
                  </div>
                  {item.criticalSpec && (
                    <span className="font-mono-num text-[11px] text-[#38BDF8] shrink-0 mt-0.5">
                      {item.criticalSpec}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* "What If...?" Emergency Troubleshooting Guide */}
      <section className="space-y-4">
        <div>
          <div className="flex items-center gap-2 text-[#EF4444] text-xs font-bold">
            <AlertOctagon className="w-4 h-4" />
            <span>{lang === 'ar' ? 'دليل الطوارئ والمضاعفات الجراحية' : 'Emergency Intra-Op Troubleshooting'}</span>
          </div>
          <h2 className="text-lg font-bold text-white mt-0.5">
            {lang === 'ar' ? 'ماذا لو...؟ (بروتوكولات التدخل الفوري)' : '"What If...?" Emergency Clinical Guide'}
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {EMERGENCY_SCENARIOS.map((emg) => (
            <div
              key={emg.id}
              className="bg-[#1E293B] border border-[#334155] rounded-2xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <h3 className="text-sm sm:text-base font-bold text-white">
                  {pickText(emg.title, lang)}
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  <strong className="text-slate-300 me-1">
                    {lang === 'ar' ? 'المؤشر:' : 'Trigger:'}
                  </strong>
                  {pickText(emg.trigger, lang)}
                </p>

                <ul className="space-y-2 text-xs sm:text-sm text-slate-200 leading-relaxed">
                  {emg.immediateActions.map((act, i) => (
                    <li key={i} className="bg-[#0F172A] border border-[#334155] rounded-lg px-3 py-2">
                      {pickText(act, lang)}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-[#450A0A]/40 border border-[#EF4444]/60 rounded-xl p-3 text-xs text-red-100 leading-relaxed">
                <strong className="text-[#EF4444] me-1">
                  {lang === 'ar' ? 'تحذير حرج:' : 'Red Flag:'}
                </strong>
                {pickText(emg.redFlagWarning, lang)}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
