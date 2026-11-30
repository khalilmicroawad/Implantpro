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
      <section className="bg-[#0A4366] border border-white/15 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-white">
              {lang === 'ar'
                ? 'قوائم التحقق الجراحية وبروتوكولات الطوارئ'
                : 'Surgical Checklists & Emergency Protocols'}
            </h1>
            <p className="text-xs sm:text-sm text-white/80 mt-1">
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
              className="btn-press min-h-[40px] inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#1D2733] border border-white/15 text-xs font-semibold text-white hover:border-[#FBB836] self-start"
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
              className={`btn-press min-h-[42px] px-4 py-2 rounded-xl border text-xs font-bold whitespace-nowrap shrink-0 ${
                activePhase === tab.phase
                  ? 'bg-[#FBB836] border-[#FBB836] text-[#1D2733]'
                  : 'bg-[#1D2733] border-white/15 text-white hover:border-[#FBB836]'
              }`}
            >
              {lang === 'ar' ? tab.ar : tab.en}
            </button>
          ))}
        </div>
      </section>

      {/* Active Checklist Items */}
      {activeChecklist && (
        <section className="bg-[#0A4366] border border-white/15 rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/15">
            <div>
              <h2 className="text-base font-bold text-white">
                {pickText(activeChecklist.title, lang)}
              </h2>
              <p className="text-xs text-white/75">
                {pickText(activeChecklist.subtitle, lang)}
              </p>
            </div>
            <div className="text-xs font-mono-num text-[#FBB836] font-bold tabular-nums">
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
                      ? 'bg-[#1D2733] border-[#FBB836] text-white ring-2 ring-[#FBB836]/45'
                      : checked
                        ? 'bg-[#1D2733]/80 border-[#FBB836]/70 text-white/75'
                        : 'bg-[#1D2733] border-white/15 text-white hover:border-[#FBB836]'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {checked ? (
                      <CheckSquare className="w-5 h-5 text-[#FBB836] shrink-0 mt-0.5" />
                    ) : (
                      <Square className="w-5 h-5 text-white/60 shrink-0 mt-0.5" />
                    )}
                    <span className={`text-xs sm:text-sm leading-relaxed ${checked ? 'line-through opacity-75' : ''}`}>
                      {pickText(item.text, lang)}
                    </span>
                  </div>
                  {item.criticalSpec && (
                    <span className="font-mono-num text-[11px] text-[#FBB836] shrink-0 mt-0.5">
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
          <div className="flex items-center gap-2 text-rose-400 text-xs font-bold">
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
              className="bg-[#0A4366] border border-white/15 rounded-2xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <h3 className="text-sm sm:text-base font-bold text-white">
                  {pickText(emg.title, lang)}
                </h3>
                <p className="text-xs text-white/75 leading-relaxed">
                  <strong className="text-white me-1">
                    {lang === 'ar' ? 'المؤشر:' : 'Trigger:'}
                  </strong>
                  {pickText(emg.trigger, lang)}
                </p>

                <ul className="space-y-2 text-xs sm:text-sm text-white/90 leading-relaxed">
                  {emg.immediateActions.map((act, i) => (
                    <li key={i} className="bg-[#1D2733] border border-white/15 rounded-lg px-3 py-2">
                      {pickText(act, lang)}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-rose-500/20 border border-rose-400/60 rounded-xl p-3 text-xs text-rose-100 leading-relaxed">
                <strong className="text-rose-300 me-1">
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
