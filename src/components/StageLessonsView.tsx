import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CheckSquare,
  Lightbulb,
  ListChecks,
  RotateCcw,
  Square,
  Volume2,
} from 'lucide-react';
import {
  CLINICAL_ROADMAP_STAGES,
  extractClinicalMeasurements,
  extractEnglishClinicalTerms,
} from '../lib/clinicalTextParser';
import { speakAnatomyTerm } from '../lib/speech';
import type {
  ClinicalStageNumber,
  ImplantModule,
  Lang,
  StageNumber,
} from '../types/implant';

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

function renderHighlightedLine(text: string): React.ReactNode {
  const regex =
    /((?:[≥≤><~±]\s*)?\d+(?:\.\d+)?(?:\s*[–-]\s*\d+(?:\.\d+)?)?\s*(?:mm|cm|rpm|ncm|n·cm|degrees?|deg|°|%|weeks?|months?|days?|hours?|gauge|ga)\b|\b[2-7]-0\b|\bD[1-4](?:\s*[–-]\s*D[1-4])?\b)/gi;

  const parts = text.split(regex);
  if (parts.length <= 1) return text;

  return parts.map((part, idx) => {
    if (!part) return null;
    const isMeasurement = new RegExp(`^(${regex.source})$`, 'i').test(part);
    if (isMeasurement) {
      return (
        <span
          key={idx}
          className="inline-block px-1.5 py-0.5 mx-0.5 rounded bg-[#38BDF8]/15 border border-[#38BDF8]/40 text-[#38BDF8] font-mono-num text-[11px] font-bold"
        >
          {part}
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const StageLessonsView: React.FC<StageLessonsViewProps> = ({
  stageNumber,
  modules,
  completedModuleIds,
  onMarkModuleComplete,
  onToggleModuleComplete,
  onSelectStage,
  onBackToRoadmap,
  lang,
}) => {
  const stageMeta = CLINICAL_ROADMAP_STAGES.find((s) => s.stage_number === stageNumber)!;

  const stageLessons = useMemo(() => {
    return modules
      .filter((m) => m.stage_number === stageNumber)
      .sort((a, b) => a.order_index - b.order_index);
  }, [modules, stageNumber]);

  const [activeLessonIndex, setActiveLessonIndex] = useState(0);
  const [checklistMode, setChecklistMode] = useState(false);
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>(() => {
    try {
      return JSON.parse(localStorage.getItem(CHECK_STORAGE_KEY) || '{}');
    } catch {
      return {};
    }
  });

  useEffect(() => {
    setActiveLessonIndex(0);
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
        sec.key_points.forEach((_, pIdx) => {
          delete next[`${mod.id}-${sIdx}-${pIdx}`];
        });
      });
      try {
        localStorage.setItem(CHECK_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const BackIcon = lang === 'ar' ? ArrowRight : ArrowLeft;
  const NextIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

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

  return (
    <section className="space-y-5">
      {/* Stage Top Header + Back + Stage Progress Bar */}
      <div className="bg-[#1E293B] border border-[#334155] rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onBackToRoadmap}
              className="btn-press min-h-[38px] px-3 rounded-xl bg-[#0F172A] border border-[#334155] hover:border-[#38BDF8] text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5"
            >
              <BackIcon className="w-4 h-4 text-[#38BDF8]" />
              <span>{lang === 'ar' ? 'خريطة المراحل' : 'Roadmap'}</span>
            </button>

            <span className="px-2.5 py-1 rounded-full bg-[#38BDF8]/15 border border-[#38BDF8]/40 text-[#38BDF8] font-mono-num text-xs font-bold">
              Stage {stageNumber} / 6
            </span>
          </div>

          <div className="min-w-[180px] space-y-1.5">
            <div className="flex items-center justify-between text-xs font-mono-num">
              <span className="text-slate-300">
                {completedInStage} / {stageLessons.length}{' '}
                {lang === 'ar' ? 'دروس مكتملة' : 'Completed'}
              </span>
              <span className="text-[#10B981] font-bold">{stagePct}%</span>
            </div>
            <div className="h-2 w-full rounded-full bg-[#0F172A] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#10B981] transition-all duration-300"
                style={{ width: `${stagePct}%` }}
              />
            </div>
          </div>
        </div>

        <div className="space-y-1">
          <h1 className="text-lg sm:text-xl font-bold text-white leading-snug">
            {lang === 'ar' ? stageMeta.title_ar : stageMeta.title_en}
          </h1>
          <p dir="ltr" className="text-xs font-semibold text-[#38BDF8]">
            {stageMeta.title_en}
          </p>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            {lang === 'ar' ? stageMeta.subtitle_ar : stageMeta.subtitle_en}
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
                  onClick={() => setActiveLessonIndex(idx)}
                  className={`btn-press min-h-[40px] px-3.5 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-2 transition-colors ${
                    isSelected
                      ? 'bg-[#38BDF8] border-[#38BDF8] text-[#0F172A]'
                      : isDone
                        ? 'bg-[#064E3B]/35 border-[#10B981]/60 text-emerald-100 hover:border-[#10B981]'
                        : 'bg-[#0F172A] border-[#334155] text-slate-200 hover:border-[#38BDF8]'
                  }`}
                >
                  <span className="font-mono-num font-bold">
                    {isDone && !isSelected ? '✓' : `${idx + 1}.`}
                  </span>
                  <span dir="ltr" className="truncate max-w-[230px]">
                    {lesson.title_en}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Active Clinical Lesson Workspace */}
      {!activeLesson ? (
        <div className="bg-[#1E293B] border border-[#334155] rounded-2xl p-8 text-center text-sm text-slate-400">
          {lang === 'ar'
            ? 'لا توجد دروس مضافة لهذه المرحلة بعد. يمكنك لصق نص من الكتب واختيار هذه المرحلة من لوحة الإدارة.'
            : 'No clinical lessons in this stage yet. Use the Admin Panel to paste and publish textbook lessons for this stage.'}
        </div>
      ) : (
        <article className="bg-[#1E293B] border border-[#334155] rounded-2xl p-5 sm:p-6 space-y-5">
          {/* Lesson Title + Pronunciation + Arabic Clinical Context + Checklist Mode Toggle */}
          <div className="space-y-3 pb-4 border-b border-[#334155]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono-num text-xs font-semibold text-[#38BDF8]">
                {lang === 'ar'
                  ? `الخطوة ${safeIndex + 1} من ${stageLessons.length}`
                  : `Step ${safeIndex + 1} of ${stageLessons.length}`}
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setChecklistMode((prev) => !prev)}
                  className={`btn-press min-h-[36px] px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                    checklistMode
                      ? 'bg-[#10B981]/20 border-[#10B981] text-[#10B981]'
                      : 'bg-[#0F172A] border-[#334155] text-slate-300 hover:border-[#38BDF8]'
                  }`}
                >
                  <ListChecks className="w-3.5 h-3.5" />
                  <span>{lang === 'ar' ? 'وضع الخطوات التفاعلي' : 'Checklist Mode'}</span>
                </button>

                {checklistMode && (
                  <button
                    type="button"
                    onClick={() => resetLessonSteps(activeLesson)}
                    className="btn-press min-h-[36px] px-2.5 rounded-xl bg-[#0F172A] border border-[#334155] text-xs text-slate-300 hover:text-white inline-flex items-center gap-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{lang === 'ar' ? 'إعادة' : 'Reset'}</span>
                  </button>
                )}
              </div>
            </div>

            <div dir="ltr" className="flex items-start justify-between gap-3">
              <h2 className="text-lg sm:text-xl font-bold text-white leading-snug">
                {activeLesson.title_en}
              </h2>
              <button
                type="button"
                onClick={() => speakAnatomyTerm(activeLesson.title_en)}
                aria-label={`Pronounce ${activeLesson.title_en}`}
                title={`Pronounce: ${activeLesson.title_en}`}
                className="btn-press min-h-[40px] min-w-[40px] shrink-0 flex items-center justify-center rounded-xl bg-[#0F172A] border border-[#334155] text-[#38BDF8] hover:border-[#38BDF8]"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>

            {activeLesson.summary_ar && (
              <p
                dir="rtl"
                className="text-sm text-slate-200 leading-relaxed bg-[#0F172A] border border-[#334155] rounded-xl px-4 py-3"
              >
                {activeLesson.summary_ar}
              </p>
            )}
          </div>

          {/* High-Yield Clinical Step Cards inside the Lesson */}
          <div className="space-y-5">
            {activeLesson.structured_content.map((sec, sIdx) => {
              const sectionText = [sec.heading, ...sec.key_points, sec.clinical_tip ?? ''].join(' ');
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

              return (
                <div
                  key={`${activeLesson.id}-sec-${sIdx}`}
                  className="bg-[#0F172A] border border-[#334155] rounded-2xl p-4 sm:p-5 space-y-4"
                >
                  {/* Section Heading + Instant Pronunciation */}
                  <div dir="ltr" className="flex items-center justify-between gap-3">
                    <h3 className="text-sm sm:text-base font-bold text-[#38BDF8]">
                      {sec.heading}
                    </h3>
                    <button
                      type="button"
                      onClick={() => speakAnatomyTerm(sec.heading)}
                      aria-label={`Pronounce ${sec.heading}`}
                      className="btn-press min-h-[34px] min-w-[34px] shrink-0 flex items-center justify-center rounded-lg bg-[#1E293B] border border-[#334155] text-[#38BDF8] hover:border-[#38BDF8]"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Arabic Explanatory Context */}
                  {sec.context_ar && (
                    <p dir="rtl" className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      {sec.context_ar}
                    </p>
                  )}

                  {/* Strictly English Surgical / Clinical Terms with Speaker Buttons */}
                  {terms.length > 0 && (
                    <div dir="ltr" className="space-y-1.5">
                      <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
                        Clinical Terminology (Tap to Pronounce)
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {terms.map((term) => (
                          <button
                            key={term}
                            type="button"
                            onClick={() => speakAnatomyTerm(term)}
                            className="btn-press min-h-[34px] px-3 py-1 rounded-full bg-[#1E293B] border border-[#334155] hover:border-[#38BDF8] text-xs font-semibold text-white inline-flex items-center gap-1.5 transition-colors"
                          >
                            <span>{term}</span>
                            <Volume2 className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Critical Numeric Measurements */}
                  {measurements.length > 0 && (
                    <div dir="ltr" className="flex flex-wrap gap-1.5">
                      {measurements.map((meas) => (
                        <button
                          key={meas}
                          type="button"
                          onClick={() => speakAnatomyTerm(meas)}
                          className="btn-press px-2.5 py-1 rounded-full bg-[#38BDF8]/12 border border-[#38BDF8]/40 text-[#38BDF8] font-mono-num text-[11px] font-bold inline-flex items-center gap-1.5 hover:bg-[#38BDF8]/20"
                        >
                          <span>{meas}</span>
                          <Volume2 className="w-3 h-3 shrink-0" />
                        </button>
                      ))}
                    </div>
                  )}

                  {/* High-Yield Clinical Points (Bullets or Interactive Checkboxes) */}
                  <ul dir="ltr" className="space-y-2.5 pt-1">
                    {sec.key_points.map((point, pIdx) => {
                      const stepKey = `${activeLesson.id}-${sIdx}-${pIdx}`;
                      const isChecked = !!checkedSteps[stepKey];

                      if (checklistMode) {
                        return (
                          <li key={stepKey}>
                            <div
                              className={`flex items-start justify-between gap-2 rounded-xl border p-3 transition-colors ${
                                isChecked
                                  ? 'bg-[#064E3B]/30 border-[#10B981]/50'
                                  : 'bg-[#1E293B] border-[#334155]'
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => toggleStep(stepKey)}
                                className="flex-1 text-start flex items-start gap-2.5 min-h-[28px]"
                              >
                                {isChecked ? (
                                  <CheckSquare className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
                                ) : (
                                  <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                                )}
                                <span
                                  className={`text-xs sm:text-sm leading-relaxed ${
                                    isChecked ? 'line-through text-slate-400' : 'text-slate-100'
                                  }`}
                                >
                                  {renderHighlightedLine(point)}
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={() => speakAnatomyTerm(point)}
                                aria-label="Pronounce step"
                                className="btn-press min-h-[32px] min-w-[32px] shrink-0 flex items-center justify-center rounded-lg bg-[#0F172A] text-slate-300 hover:text-[#38BDF8]"
                              >
                                <Volume2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </li>
                        );
                      }

                      return (
                        <li
                          key={stepKey}
                          className="flex items-start justify-between gap-2.5 text-xs sm:text-sm text-slate-200 leading-relaxed"
                        >
                          <div className="flex items-start gap-2 flex-1">
                            <span className="text-[#38BDF8] font-bold mt-0.5">•</span>
                            <span>{renderHighlightedLine(point)}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => speakAnatomyTerm(point)}
                            aria-label="Pronounce clinical point"
                            className="btn-press min-h-[32px] min-w-[32px] shrink-0 flex items-center justify-center rounded-lg bg-[#1E293B] border border-[#334155] text-slate-300 hover:text-[#38BDF8] hover:border-[#38BDF8]"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        </li>
                      );
                    })}
                  </ul>

                  {/* Clinical Tip Callout */}
                  {sec.clinical_tip && (
                    <div
                      dir="ltr"
                      className="flex items-start justify-between gap-2.5 rounded-xl bg-[#1E293B] border border-emerald-500/35 px-3.5 py-3 text-xs text-emerald-100 leading-relaxed"
                    >
                      <div className="flex items-start gap-2">
                        <Lightbulb className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
                        <span>{renderHighlightedLine(sec.clinical_tip)}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakAnatomyTerm(sec.clinical_tip || '')}
                        aria-label="Pronounce clinical tip"
                        className="btn-press min-h-[30px] min-w-[30px] shrink-0 flex items-center justify-center rounded-lg bg-[#0F172A] text-emerald-300 hover:text-white"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Bottom Lesson Completion + "Next Step / الخطوة التالية" Navigation */}
          <footer className="pt-4 border-t border-[#334155] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onToggleModuleComplete(activeLesson.id)}
              className={`btn-press min-h-[48px] px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors ${
                completedSet.has(activeLesson.id)
                  ? 'bg-[#10B981]/15 border-[#10B981] text-[#10B981]'
                  : 'bg-[#0F172A] border-[#334155] text-slate-200 hover:border-[#38BDF8]'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                {completedSet.has(activeLesson.id)
                  ? lang === 'ar'
                    ? 'تم إكمال الدرس ✓'
                    : 'Lesson Completed ✓'
                  : lang === 'ar'
                    ? 'تحديد الدرس كمكتمل'
                    : 'Mark Lesson Complete'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleNextStep}
              className="btn-press min-h-[48px] px-6 py-2.5 rounded-xl bg-[#38BDF8] hover:bg-[#7DD3FC] text-[#0F172A] text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2"
            >
              <span>
                {hasNextLessonInStage
                  ? lang === 'ar'
                    ? 'الخطوة التالية / Next Step'
                    : 'Next Step / الخطوة التالية'
                  : nextStageMeta
                    ? lang === 'ar'
                      ? `الخطوة التالية: المرحلة ${nextStageMeta.stage_number}`
                      : `Next Step: Stage ${nextStageMeta.stage_number}`
                    : lang === 'ar'
                      ? 'الخطوة التالية: العودة للخريطة'
                      : 'Next Step: Finish Roadmap'}
              </span>
              <NextIcon className="w-4 h-4 shrink-0" />
            </button>
          </footer>
        </article>
      )}
    </section>
  );
};
