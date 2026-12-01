import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CheckSquare,
  Info,
  Lightbulb,
  ListChecks,
  Maximize2,
  RotateCcw,
  Square,
  Volume2,
} from 'lucide-react';
import {
  resolveClinicalTermDetail,
  type ClinicalDetailPayload,
} from '../lib/clinicalGlossary';
import {
  CLINICAL_ROADMAP_STAGES,
  IMPLANT_MODULE_CATEGORIES,
  buildClinicalStepsFromPoints,
  extractClinicalMeasurements,
  extractEnglishClinicalTerms,
} from '../lib/clinicalTextParser';
import { speakAnatomyTerm } from '../lib/speech';
import type {
  ClinicalStageNumber,
  ClinicalStepItem,
  ImplantModule,
  Lang,
  StageNumber,
} from '../types/implant';
import { ClinicalDetailModal, getSeverityStyle } from './ClinicalDetailModal';
import { Stage2 } from './Stage2';

interface StageLessonsViewProps {
  stageNumber: ClinicalStageNumber;
  modules: ImplantModule[];
  completedModuleIds: string[];
  onMarkModuleComplete: (moduleId: string) => void;
  onToggleModuleComplete: (moduleId: string) => void;
  onSelectStage: (stage: StageNumber) => void;
  onBackToRoadmap: () => void;
  lang: Lang;
}

const CHECK_STORAGE_KEY = 'implantpro_module_checklist_steps_v1';

export const StageLessonsView: React.FC<StageLessonsViewProps> = ({
  stageNumber,
  modules,
  completedModuleIds,
  onMarkModuleComplete,
  onToggleModuleComplete,
  onSelectStage,
  onBackToRoadmap,
}) => {
  const stageMeta = CLINICAL_ROADMAP_STAGES.find((s) => s.stage_number === stageNumber)!;

  const stageLessons = useMemo(() => {
    return modules
      .filter((m) => m.stage_number === stageNumber)
      .sort((a, b) => a.order_index - b.order_index);
  }, [modules, stageNumber]);

  const [activeLessonIndex, setActiveLessonIndex] = useState(0);
  const [checklistMode, setChecklistMode] = useState(false);
  const [activeDetail, setActiveDetail] = useState<ClinicalDetailPayload | null>(null);
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>(() => {
    try {
      return JSON.parse(localStorage.getItem(CHECK_STORAGE_KEY) || '{}');
    } catch {
      return {};
    }
  });

  useEffect(() => {
    setActiveLessonIndex(0);
    setActiveDetail(null);
  }, [stageNumber]);

  const safeIndex =
    stageLessons.length > 0 ? Math.min(activeLessonIndex, stageLessons.length - 1) : 0;
  const activeLesson = stageLessons[safeIndex] ?? null;

  const completedSet = useMemo(() => new Set(completedModuleIds), [completedModuleIds]);
  const completedInStage = stageLessons.filter((m) => completedSet.has(m.id)).length;
  const stagePct =
    stageLessons.length > 0 ? Math.round((completedInStage / stageLessons.length) * 100) : 0;

  const toggleStep = (stepKey: string) => {
    setCheckedSteps((prev) => {
      const next = { ...prev, [stepKey]: !prev[stepKey] };
      try {
        localStorage.setItem(CHECK_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const resetLessonSteps = (mod: ImplantModule) => {
    setCheckedSteps((prev) => {
      const next = { ...prev };
      mod.structured_content.forEach((sec, sIdx) => {
        const count = sec.clinical_steps?.length ?? sec.key_points.length;
        for (let pIdx = 0; pIdx < count; pIdx++) {
          delete next[`${mod.id}-${sIdx}-${pIdx}`];
        }
      });
      try {
        localStorage.setItem(CHECK_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const hasNextLessonInStage = safeIndex < stageLessons.length - 1;
  const hasNextStage = stageNumber < 6;

  const handleNextStep = () => {
    if (activeLesson) {
      onMarkModuleComplete(activeLesson.id);
    }
    if (hasNextLessonInStage) {
      setActiveLessonIndex(safeIndex + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (hasNextStage) {
      onSelectStage((stageNumber + 1) as StageNumber);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      onBackToRoadmap();
    }
  };

  const nextStageMeta = hasNextStage
    ? CLINICAL_ROADMAP_STAGES.find((s) => s.stage_number === stageNumber + 1)
    : null;

  const categoryMeta = activeLesson
    ? IMPLANT_MODULE_CATEGORIES.find((c) => c.id === activeLesson.category)
    : null;

  if (stageNumber === 2) {
    return (
      <section dir="ltr" className="space-y-4 text-left">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackToRoadmap}
            className="btn-press min-h-[38px] px-3.5 rounded-xl bg-[#F5EFE6] border border-[#0F3460]/20 hover:border-[#0F3460] text-xs font-semibold text-[#1E2229] inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4 text-[#0F3460]" />
            <span>Roadmap</span>
          </button>

          {nextStageMeta && (
            <button
              type="button"
              onClick={() => onSelectStage(nextStageMeta.stage_number)}
              className="btn-press min-h-[38px] px-4 rounded-xl bg-[#0F3460] hover:opacity-90 text-white text-xs font-extrabold inline-flex items-center gap-1.5"
            >
              <span>Next: Stage {nextStageMeta.stage_number}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>

        <Stage2 />
      </section>
    );
  }

  return (
    <section dir="ltr" className="space-y-5 text-left">
      {/* Stage Top Header + Back + Stage Progress Bar */}
      <div className="bg-[#0F3460] border border-[#F5EFE6]/15 rounded-2xl p-4 sm:p-5 space-y-4 text-white">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onBackToRoadmap}
              className="btn-press min-h-[38px] px-3.5 rounded-xl bg-[#1E2229] border border-[#F5EFE6]/15 hover:border-[#F5EFE6]/45 text-xs font-semibold text-white inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4 text-[#DBEAFE]" />
              <span>Roadmap</span>
            </button>

            <span className="font-mono-num text-xs font-bold text-[#DBEAFE]">
              Stage {stageNumber} / 6
            </span>
          </div>

          <div className="min-w-[180px] space-y-1.5">
            <div className="flex items-center justify-between text-xs font-mono-num tabular-nums">
              <span className="text-white/80">
                {completedInStage} / {stageLessons.length} Completed
              </span>
              <span className="text-[#DBEAFE] font-bold">{stagePct}%</span>
            </div>
            <div className="h-2 w-full rounded-full bg-[#1E2229] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#F5EFE6] transition-all duration-300"
                style={{ width: `${stagePct}%` }}
              />
            </div>
          </div>
        </div>

        <div className="space-y-1">
          <h1 className="text-lg sm:text-xl font-bold text-white leading-snug">
            {stageMeta.title_en}
          </h1>
          <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
            {stageMeta.subtitle_en}
          </p>
        </div>

        {/* Step-by-Step Lesson Tabs within this Stage */}
        {stageLessons.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {stageLessons.map((lesson, idx) => {
              const isSelected = idx === safeIndex;
              const isDone = completedSet.has(lesson.id);
              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => {
                    setActiveLessonIndex(idx);
                    setActiveDetail(null);
                  }}
                  className={`btn-press min-h-[40px] px-3.5 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-2 transition-colors ${
                    isSelected
                      ? 'bg-[#F5EFE6] border-[#F5EFE6] text-[#1E2229] font-bold'
                      : isDone
                        ? 'bg-[#D1FAE5] border-[#059669] text-[#065F46]'
                        : 'bg-[#1E2229] border-[#F5EFE6]/15 text-white/90 hover:border-[#F5EFE6]/50'
                  }`}
                >
                  <span className="font-mono-num font-bold">
                    {isDone && !isSelected ? '✓' : `${idx + 1}.`}
                  </span>
                  <span className="truncate max-w-[240px]">{lesson.title_en}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Active Clinical Lesson Workspace */}
      {!activeLesson ? (
        <div className="bg-[#F5EFE6] border border-[#0F3460]/20 rounded-2xl p-8 text-center text-sm text-[#1E2229]">
          No clinical lessons in this stage yet. Use the Admin Panel to paste and publish textbook lessons for this stage.
        </div>
      ) : (
        <article className="bg-[#F5EFE6] border border-[#0F3460]/20 rounded-2xl p-5 sm:p-6 space-y-5 text-[#1E2229]">
          {/* Lesson Title + Category + Pronunciation + Simplified English Summary */}
          <div className="space-y-3 pb-4 border-b border-[#0F3460]/20">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs text-[#1E2229]/75">
                <span className="font-mono-num font-bold text-[#0F3460]">
                  Step {safeIndex + 1} of {stageLessons.length}
                </span>
                {categoryMeta && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-[#1E2229]">{categoryMeta.titleEn}</span>
                  </>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setChecklistMode((prev) => !prev)}
                  className={`btn-press min-h-[36px] px-3 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
                    checklistMode
                      ? 'bg-[#0F3460] border-[#0F3460] text-white'
                      : 'bg-white border-[#0F3460]/20 text-[#1E2229] hover:border-[#0F3460]'
                  }`}
                >
                  <ListChecks className="w-3.5 h-3.5" />
                  <span>Checklist Mode</span>
                </button>

                {checklistMode && (
                  <button
                    type="button"
                    onClick={() => resetLessonSteps(activeLesson)}
                    className="btn-press min-h-[36px] px-2.5 rounded-xl bg-white border border-[#0F3460]/20 text-xs text-[#1E2229] hover:border-[#0F3460] inline-flex items-center gap-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-start justify-between gap-3">
              <h2 className="text-lg sm:text-xl font-bold text-[#1E2229] leading-snug">
                {activeLesson.title_en}
              </h2>
              <button
                type="button"
                onClick={() => speakAnatomyTerm(activeLesson.title_en, true, 0.9)}
                aria-label={`Pronounce ${activeLesson.title_en}`}
                title={`Pronounce: ${activeLesson.title_en}`}
                className="btn-press min-h-[40px] min-w-[40px] shrink-0 flex items-center justify-center rounded-xl bg-[#0F3460] text-white hover:opacity-90"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>

            {activeLesson.summary_en && (
              <p className="text-sm text-[#1E2229] leading-relaxed bg-white border border-[#0F3460]/20 rounded-xl px-4 py-3">
                {activeLesson.summary_en}
              </p>
            )}
          </div>

          {/* High-Yield Interactive Clinical Cards (Stages 3–6) */}
          <div className="space-y-5">
            {activeLesson.structured_content.map((sec, sIdx) => {
              const sectionText = [
                sec.heading,
                ...sec.key_points,
                sec.clinical_tip ?? '',
              ].join(' ');
              const terms =
                sec.key_terms_en && sec.key_terms_en.length > 0
                  ? sec.key_terms_en
                  : extractEnglishClinicalTerms(sectionText);
              const measurements = sec.measurements
                ? sec.measurements
                    .split('·')
                    .map((m) => m.trim())
                    .filter(Boolean)
                : extractClinicalMeasurements(sectionText);

              const clinicalSteps: ClinicalStepItem[] =
                sec.clinical_steps && sec.clinical_steps.length > 0
                  ? sec.clinical_steps
                  : buildClinicalStepsFromPoints(sec.key_points, sec.heading);

              return (
                <div
                  key={`${activeLesson.id}-sec-${sIdx}`}
                  className="bg-white border border-[#0F3460]/20 rounded-2xl p-4 sm:p-5 space-y-4"
                >
                  {/* Section Heading + Instant Pronunciation */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <h3 className="text-sm sm:text-base font-bold text-[#0F3460]">
                        {sec.heading}
                      </h3>
                      {sec.summary_en && (
                        <p className="text-xs text-[#1E2229]/75 leading-relaxed">
                          {sec.summary_en}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => speakAnatomyTerm(sec.heading, true, 0.9)}
                      aria-label={`Pronounce ${sec.heading}`}
                      className="btn-press min-h-[36px] min-w-[36px] shrink-0 flex items-center justify-center rounded-lg bg-[#F5EFE6] border border-[#0F3460]/20 text-[#0F3460] hover:bg-[#0F3460] hover:text-white transition-colors"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Interactive Click-to-Inspect Clinical Step Cards */}
                  {clinicalSteps.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {clinicalSteps.map((step, pIdx) => {
                        const stepKey = `${activeLesson.id}-${sIdx}-${pIdx}`;
                        const isChecked = !!checkedSteps[stepKey];
                        const sevStyle = getSeverityStyle(step.severity ?? 'info');
                        const SeverityIcon = sevStyle.Icon;

                        return (
                          <div
                            key={stepKey}
                            role="button"
                            tabIndex={0}
                            onClick={() =>
                              setActiveDetail({
                                heading: step.title,
                                badge: step.badge,
                                severity: step.severity ?? 'info',
                                detail: step.detail,
                                categoryLabel: `Stage ${stageNumber} · ${sec.heading}`,
                              })
                            }
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                setActiveDetail({
                                  heading: step.title,
                                  badge: step.badge,
                                  severity: step.severity ?? 'info',
                                  detail: step.detail,
                                  categoryLabel: `Stage ${stageNumber} · ${sec.heading}`,
                                });
                              }
                            }}
                            className={`group rounded-xl border p-4 cursor-pointer transition-all flex flex-col justify-between gap-3 ${
                              isChecked && checklistMode
                                ? 'bg-[#D1FAE5]/60 border-[#059669] ring-1 ring-[#059669]/40'
                                : `bg-[#F5EFE6] border-[#0F3460]/20 ${sevStyle.cardHover}`
                            }`}
                          >
                            <div className="space-y-2.5">
                              {/* Top Row: Optional Checklist Toggle + Title + Speaker Button */}
                              <div className="flex items-start justify-between gap-2.5">
                                <div className="flex items-start gap-2.5 min-w-0">
                                  {checklistMode && (
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        toggleStep(stepKey);
                                      }}
                                      aria-label={`Mark ${step.title} complete`}
                                      className="btn-press mt-0.5 shrink-0 text-[#0F3460]"
                                    >
                                      {isChecked ? (
                                        <CheckSquare className="w-4 h-4 text-[#059669]" />
                                      ) : (
                                        <Square className="w-4 h-4 text-[#1E2229]/50" />
                                      )}
                                    </button>
                                  )}
                                  <h4
                                    className={`text-sm font-bold leading-snug ${
                                      isChecked && checklistMode
                                        ? 'line-through text-[#1E2229]/55'
                                        : 'text-[#1E2229] group-hover:text-[#0F3460]'
                                    }`}
                                  >
                                    {step.title}
                                  </h4>
                                </div>

                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    speakAnatomyTerm(`${step.title}. ${step.badge}`, true, 0.9);
                                  }}
                                  aria-label={`Pronounce ${step.title}`}
                                  title="Pronounce clinical rule"
                                  className="btn-press min-h-[34px] min-w-[34px] shrink-0 flex items-center justify-center rounded-lg bg-white border border-[#0F3460]/20 text-[#0F3460] hover:bg-[#0F3460] hover:text-white transition-colors"
                                >
                                  <Volume2 className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              {/* Prominent Color-Coded Critical Value Badge */}
                              <div>
                                <span
                                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-bold font-mono-num ${sevStyle.badgeClass}`}
                                >
                                  <SeverityIcon className={`w-3.5 h-3.5 shrink-0 ${sevStyle.iconColor}`} />
                                  <span>{step.badge}</span>
                                </span>
                              </div>
                            </div>

                            {/* Tap-to-Inspect Footer Affordance */}
                            <div className="flex items-center justify-between pt-2 border-t border-[#0F3460]/15 text-[11px] font-medium text-[#1E2229]/70 group-hover:text-[#0F3460] transition-colors">
                              <span className="inline-flex items-center gap-1.5">
                                <Info className="w-3.5 h-3.5 shrink-0" />
                                <span>Tap for simplified explanation</span>
                              </span>
                              <Maximize2 className="w-3.5 h-3.5 shrink-0 opacity-80" />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Interactive Key Term Chips */}
                  {terms.length > 0 && (
                    <div className="space-y-2 pt-1">
                      <div className="text-xs font-semibold text-[#1E2229]/75">
                        Key Clinical Terms (Tap term for explanation)
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {terms.map((term) => (
                          <div
                            key={term}
                            className="inline-flex items-center rounded-xl bg-[#F5EFE6] border border-[#0F3460]/20 hover:border-[#0F3460] transition-colors"
                          >
                            <button
                              type="button"
                              onClick={() =>
                                setActiveDetail(
                                  resolveClinicalTermDetail(term, {
                                    badge: measurements[0] || sec.heading,
                                    categoryLabel: `Stage ${stageNumber} · Key Terminology`,
                                  })
                                )
                              }
                              className="btn-press min-h-[34px] px-3 py-1 text-xs font-semibold text-[#1E2229] inline-flex items-center gap-1.5"
                            >
                              <span>{term}</span>
                              <Info className="w-3.5 h-3.5 text-[#0F3460] shrink-0" />
                            </button>
                            <button
                              type="button"
                              onClick={() => speakAnatomyTerm(term, true, 0.9)}
                              aria-label={`Pronounce ${term}`}
                              className="btn-press min-h-[34px] px-2 border-l border-[#0F3460]/20 text-[#0F3460] hover:bg-[#0F3460] hover:text-white rounded-r-xl flex items-center justify-center transition-colors"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Critical Numeric Measurements */}
                  {measurements.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#1E2229]">
                      <span className="font-semibold text-[#1E2229]/75">Key Values:</span>
                      {measurements.map((meas) => (
                        <button
                          key={meas}
                          type="button"
                          onClick={() => speakAnatomyTerm(meas, true, 0.9)}
                          className="btn-press px-2.5 py-1 rounded-lg bg-[#DBEAFE] border border-[#0F3460]/30 text-[#0F3460] font-mono-num text-[11px] font-bold inline-flex items-center gap-1.5 hover:bg-[#0F3460] hover:text-white transition-colors"
                        >
                          <span>{meas}</span>
                          <Volume2 className="w-3 h-3 shrink-0" />
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Simplified Clinical Tip Callout */}
                  {sec.clinical_tip && (
                    <div className="flex items-start justify-between gap-2.5 rounded-xl bg-[#FEF3C7] border border-[#D97706] px-3.5 py-3 text-xs text-[#92400E] leading-relaxed">
                      <div className="flex items-start gap-2">
                        <Lightbulb className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
                        <span>{sec.clinical_tip}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakAnatomyTerm(sec.clinical_tip || '', true, 0.9)}
                        aria-label="Pronounce clinical tip"
                        className="btn-press min-h-[30px] min-w-[30px] shrink-0 flex items-center justify-center rounded-lg bg-white text-[#92400E] border border-[#D97706]/30 hover:bg-[#D97706] hover:text-white transition-colors"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Bottom Lesson Completion + Next Step Navigation */}
          <footer className="pt-4 border-t border-[#0F3460]/20 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onToggleModuleComplete(activeLesson.id)}
              className={`btn-press min-h-[48px] px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors ${
                completedSet.has(activeLesson.id)
                  ? 'bg-[#D1FAE5] border-[#059669] text-[#065F46]'
                  : 'bg-white border-[#0F3460]/25 text-[#1E2229] hover:border-[#0F3460]'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                {completedSet.has(activeLesson.id)
                  ? 'Lesson Completed ✓'
                  : 'Mark Lesson Complete'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleNextStep}
              className="btn-press min-h-[48px] px-6 py-2.5 rounded-xl bg-[#0F3460] hover:opacity-90 text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2"
            >
              <span>
                {hasNextLessonInStage
                  ? 'Next Step'
                  : nextStageMeta
                    ? `Next Stage: Stage ${nextStageMeta.stage_number}`
                    : 'Finish Roadmap'}
              </span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </footer>
        </article>
      )}

      {/* Elevated Click-to-Inspect Clinical Detail Modal / Bottom Sheet */}
      <ClinicalDetailModal detail={activeDetail} onClose={() => setActiveDetail(null)} />
    </section>
  );
};
