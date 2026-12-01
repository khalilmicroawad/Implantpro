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
    <div dir="ltr" className="space-y-6 text-left">
      {/* Phase Selector Header */}
      <section className="bg-[#0F3460] border border-[#F5EFE6]/15 rounded-2xl p-4 sm:p-5 space-y-4 text-white">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-white">
              Surgical Checklists &amp; Emergency Protocols
            </h1>
            <p className="text-xs sm:text-sm text-white/80 mt-1">
              Chairside safety verification across Pre-Op, Intra-Op, and Post-Op phases.
            </p>
          </div>

          {activeChecklist && (
            <button
              type="button"
              onClick={() =>
                onResetChecklist(activeChecklist.items.map((item) => item.id))
              }
              className="btn-press min-h-[40px] inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#1E2229] border border-[#F5EFE6]/15 text-xs font-semibold text-white hover:border-[#F5EFE6]/50 self-start"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Checklist</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              { phase: 'preop', en: 'Pre-Op' },
              { phase: 'intraop', en: 'Intra-Op' },
              { phase: 'postop', en: 'Post-Op & Prosthetic' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.phase}
              type="button"
              onClick={() => setActivePhase(tab.phase)}
              className={`btn-press min-h-[42px] px-4 py-2 rounded-xl border text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
                activePhase === tab.phase
                  ? 'bg-[#F5EFE6] border-[#F5EFE6] text-[#1E2229]'
                  : 'bg-[#1E2229] border-[#F5EFE6]/15 text-white hover:border-[#F5EFE6]/50'
              }`}
            >
              {tab.en}
            </button>
          ))}
        </div>
      </section>

      {/* Active Checklist Items */}
      {activeChecklist && (
        <section className="bg-[#F5EFE6] border border-[#0F3460]/20 rounded-2xl p-4 sm:p-5 space-y-4 text-[#1E2229]">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#0F3460]/20">
            <div>
              <h2 className="text-base font-bold text-[#1E2229]">
                {pickText(activeChecklist.title, 'en')}
              </h2>
              <p className="text-xs text-[#1E2229]/75">
                {pickText(activeChecklist.subtitle, 'en')}
              </p>
            </div>
            <div className="text-xs font-mono-num text-[#0F3460] bg-[#DBEAFE] px-2.5 py-1 rounded-lg font-bold tabular-nums">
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
                  className={`btn-press w-full min-h-[52px] text-start p-3.5 rounded-xl border flex items-start justify-between gap-3 transition-colors ${
                    isFocused
                      ? 'bg-[#DBEAFE] border-[#0F3460] text-[#0F3460] ring-2 ring-[#0F3460]/30'
                      : checked
                        ? 'bg-[#D1FAE5] border-[#059669] text-[#065F46]'
                        : 'bg-white border-[#0F3460]/20 text-[#1E2229] hover:border-[#0F3460]'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {checked ? (
                      <CheckSquare className="w-5 h-5 text-[#059669] shrink-0 mt-0.5" />
                    ) : (
                      <Square className="w-5 h-5 text-[#0F3460]/55 shrink-0 mt-0.5" />
                    )}
                    <span className={`text-xs sm:text-sm leading-relaxed ${checked ? 'line-through opacity-80' : ''}`}>
                      {pickText(item.text, 'en')}
                    </span>
                  </div>
                  {item.criticalSpec && (
                    <span className="font-mono-num text-[11px] bg-[#DBEAFE] text-[#0F3460] px-2 py-0.5 rounded font-bold shrink-0 mt-0.5">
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
          <div className="flex items-center gap-2 text-[#FEE2E2] text-xs font-bold">
            <AlertOctagon className="w-4 h-4 text-[#DC2626]" />
            <span>Emergency Intra-Op Troubleshooting</span>
          </div>
          <h2 className="text-lg font-bold text-[#F5EFE6] mt-0.5">
            &quot;What If...?&quot; Emergency Clinical Guide
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {EMERGENCY_SCENARIOS.map((emg) => (
            <div
              key={emg.id}
              className="bg-[#F5EFE6] border-2 border-[#DC2626]/70 rounded-2xl p-5 flex flex-col justify-between gap-4 text-[#1E2229]"
            >
              <div className="space-y-3">
                <h3 className="text-sm sm:text-base font-bold text-[#991B1B]">
                  {pickText(emg.title, 'en')}
                </h3>
                <p className="text-xs text-[#1E2229]/80 leading-relaxed">
                  <strong className="text-[#1E2229] me-1">Trigger:</strong>
                  {pickText(emg.trigger, 'en')}
                </p>

                <ul className="space-y-2 text-xs sm:text-sm text-[#1E2229] leading-relaxed">
                  {emg.immediateActions.map((act, i) => (
                    <li key={i} className="bg-white border border-[#0F3460]/20 rounded-lg px-3 py-2">
                      {pickText(act, 'en')}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-[#FEE2E2] border border-[#DC2626] rounded-xl p-3 text-xs text-[#991B1B] leading-relaxed">
                <strong className="font-extrabold me-1">Red Flag:</strong>
                {pickText(emg.redFlagWarning, 'en')}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
