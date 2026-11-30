import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  CheckSquare,
  Info,
  Layers,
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
import {
  Lesson1ContraindicationsWidget,
  Lesson2ClinicalSpaceWidget,
  Lesson3CbctBoneDensityWidget,
  Lesson4PreopProtocolWidget,
} from './Stage2InteractiveWidgets';
import { Stage2MindMap } from './Stage2MindMap';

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

  const [stage2Mode, setStage2Mode] = useState<'mindmap' | 'lessons'>('mindmap');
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
    if (stageNumber === 2) {
      setStage2Mode('mindmap');
    }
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

  const isStage2InteractiveLesson =
    activeLesson?.id === 'seed-stage2-contraindications' ||
    activeLesson?.id === 'seed-stage2-space-rules' ||
    activeLesson?.id === 'seed-stage2-cbct-density' ||
    activeLesson?.id === 'seed-stage2-preop-protocol';

  const renderStage2Visual = (lessonId: string) => {
    switch (lessonId) {
      case 'seed-stage2-contraindications':
        return <Lesson1ContraindicationsWidget onInspectDetail={setActiveDetail} />;
      case 'seed-stage2-space-rules':
        return <Lesson2ClinicalSpaceWidget onInspectDetail={setActiveDetail} />;
      case 'seed-stage2-cbct-density':
        return <Lesson3CbctBoneDensityWidget onInspectDetail={setActiveDetail} />;
      case 'seed-stage2-preop-protocol':
        return <Lesson4PreopProtocolWidget onInspectDetail={setActiveDetail} />;
      default:
        return null;
    }
  };

  const categoryMeta = activeLesson
    ? IMPLANT_MODULE_CATEGORIES.find((c) => c.id === activeLesson.category)
    : null;

  return (
    <section dir="ltr" className="space-y-5 text-left">
      {/* Stage Top Header + Back + Stage Progress Bar (100% English Clinical UI) */}
      <div className="bg-[#1E293B] border border-[#334155] rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onBackToRoadmap}
              className="btn-press min-h-[38px] px-3.5 rounded-xl bg-[#0F172A] border border-[#334155] hover:border-[#38BDF8] text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4 text-[#38BDF8]" />
              <span>Roadmap</span>
            </button>

            <span className="font-mono-num text-xs font-bold text-[#38BDF8]">
              Stage {stageNumber} / 6
            </span>
          </div>

          <div className="min-w-[180px] space-y-1.5">
            <div className="flex items-center justify-between text-xs font-mono-num tabular-nums">
              <span className="text-slate-300">
                {completedInStage} / {stageLessons.length} Completed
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
            {stageMeta.title_en}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            {stageMeta.subtitle_en}
          </p>
        </div>

        {/* Stage 2 Mode Switcher: Interactive Mind Map vs Step-by-Step Lessons */}
        {stageNumber === 2 && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setStage2Mode('mindmap');
                setActiveDetail(null);
              }}
              className={`btn-press min-h-[40px] px-4 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-2 transition-colors ${
                stage2Mode === 'mindmap'
                  ? 'bg-[#38BDF8] border-[#38BDF8] text-[#0F172A]'
                  : 'bg-[#0F172A] border-[#334155] text-slate-200 hover:border-[#38BDF8]'
              }`}
            >
              <BrainCircuit className="w-4 h-4 shrink-0" />
              <span>Interactive Mind Map</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setStage2Mode('lessons');
                setActiveDetail(null);
              }}
              className={`btn-press min-h-[40px] px-4 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-2 transition-colors ${
                stage2Mode === 'lessons'
                  ? 'bg-[#38BDF8] border-[#38BDF8] text-[#0F172A]'
                  : 'bg-[#0F172A] border-[#334155] text-slate-200 hover:border-[#38BDF8]'
              }`}
            >
              <Layers className="w-4 h-4 shrink-0" />
              <span>Lesson Cards &amp; Checklist ({stageLessons.length})</span>
            </button>
          </div>
        )}

        {/* Step-by-Step Lesson Tabs within this Stage */}
        {stageLessons.length > 0 && (stageNumber !== 2 || stage2Mode === 'lessons') && (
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
                      ? 'bg-[#38BDF8] border-[#38BDF8] text-[#0F172A]'
                      : isDone
                        ? 'bg-[#064E3B]/35 border-[#10B981]/60 text-emerald-100 hover:border-[#10B981]'
                        : 'bg-[#0F172A] border-[#334155] text-slate-200 hover:border-[#38BDF8]'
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

      {/* Stage 2 Interactive Clinical Mind Map View */}
      {stageNumber === 2 && stage2Mode === 'mindmap' ? (
        <div className="space-y-5">
          <Stage2MindMap onInspectDetail={setActiveDetail} />

          <div className="bg-[#1E293B] border border-[#334155] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setStage2Mode('lessons');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="btn-press min-h-[48px] px-5 py-2.5 rounded-xl bg-[#0F172A] border border-[#334155] hover:border-[#38BDF8] text-xs sm:text-sm font-bold text-white inline-flex items-center justify-center gap-2"
            >
              <Layers className="w-4 h-4 text-[#38BDF8]" />
              <span>Open Lesson Cards &amp; Checklist ({stageLessons.length})</span>
            </button>

            {nextStageMeta && (
              <button
                type="button"
                onClick={() => {
                  onSelectStage(nextStageMeta.stage_number);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="btn-press min-h-[48px] px-6 py-2.5 rounded-xl bg-[#38BDF8] hover:bg-[#7DD3FC] text-[#0F172A] text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2"
              >
                <span>Next Stage: Stage {nextStageMeta.stage_number}</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            )}
          </div>
        </div>
      ) : !activeLesson ? (
        <div className="bg-[#1E293B] border border-[#334155] rounded-2xl p-8 text-center text-sm text-slate-400">
          No clinical lessons in this stage yet. Use the Admin Panel to paste and publish textbook lessons for this stage.
        </div>
      ) : (
        <article className="bg-[#1E293B] border border-[#334155] rounded-2xl p-5 sm:p-6 space-y-5">
          {/* Lesson Title + Category + Pronunciation + Simplified English Summary */}
          <div className="space-y-3 pb-4 border-b border-[#334155]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span className="font-mono-num font-bold text-[#38BDF8]">
                  Step {safeIndex + 1} of {stageLessons.length}
                </span>
                {categoryMeta && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-slate-300">{categoryMeta.titleEn}</span>
                  </>
                )}
              </div>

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
                  <span>Checklist Mode</span>
                </button>

                {checklistMode && (
                  <button
                    type="button"
                    onClick={() => resetLessonSteps(activeLesson)}
                    className="btn-press min-h-[36px] px-2.5 rounded-xl bg-[#0F172A] border border-[#334155] text-xs text-slate-300 hover:text-white inline-flex items-center gap-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-start justify-between gap-3">
              <h2 className="text-lg sm:text-xl font-bold text-white leading-snug">
                {activeLesson.title_en}
              </h2>
              <button
                type="button"
                onClick={() => speakAnatomyTerm(activeLesson.title_en, true, 0.9)}
                aria-label={`Pronounce ${activeLesson.title_en}`}
                title={`Pronounce: ${activeLesson.title_en}`}
                className="btn-press min-h-[40px] min-w-[40px] shrink-0 flex items-center justify-center rounded-xl bg-[#0F172A] border border-[#334155] text-[#38BDF8] hover:border-[#38BDF8]"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>

            {activeLesson.summary_en && (
              <p className="text-sm text-slate-200 leading-relaxed bg-[#0F172A] border border-[#334155] rounded-xl px-4 py-3">
                {activeLesson.summary_en}
              </p>
            )}
          </div>

          {/* Stage 2 Animated SVG Visuals at Top */}
          {isStage2InteractiveLesson && renderStage2Visual(activeLesson.id)}

          {/* High-Yield Interactive Clinical Cards (Stage 2 and Beyond) */}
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
                  className="bg-[#0F172A] border border-[#334155] rounded-2xl p-4 sm:p-5 space-y-4"
                >
                  {/* Section Heading + Instant Pronunciation */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <h3 className="text-sm sm:text-base font-bold text-[#38BDF8]">
                        {sec.heading}
                      </h3>
                      {sec.summary_en && (
                        <p className="text-xs text-slate-400 leading-relaxed">
                          {sec.summary_en}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => speakAnatomyTerm(sec.heading, true, 0.9)}
                      aria-label={`Pronounce ${sec.heading}`}
                      className="btn-press min-h-[36px] min-w-[36px] shrink-0 flex items-center justify-center rounded-lg bg-[#1E293B] border border-[#334155] text-[#38BDF8] hover:border-[#38BDF8]"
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
                                ? 'bg-[#064E3B]/25 border-[#10B981]/60'
                                : `bg-[#1E293B] border-[#334155] ${sevStyle.cardHover}`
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
                                      className="btn-press mt-0.5 shrink-0 text-slate-300 hover:text-[#10B981]"
                                    >
                                      {isChecked ? (
                                        <CheckSquare className="w-4 h-4 text-[#10B981]" />
                                      ) : (
                                        <Square className="w-4 h-4 text-slate-400" />
                                      )}
                                    </button>
                                  )}
                                  <h4
                                    className={`text-sm font-bold leading-snug ${
                                      isChecked && checklistMode
                                        ? 'line-through text-slate-400'
                                        : 'text-white group-hover:text-[#7DD3FC]'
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
                                  className="btn-press min-h-[34px] min-w-[34px] shrink-0 flex items-center justify-center rounded-lg bg-[#0F172A] border border-[#334155] text-[#38BDF8] hover:border-[#38BDF8]"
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
                            <div className="flex items-center justify-between pt-2 border-t border-[#334155]/70 text-[11px] font-medium text-slate-400 group-hover:text-[#38BDF8] transition-colors">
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

                  {/* Interactive Key Term Chips (Tap to Open Detail Popup) */}
                  {terms.length > 0 && (
                    <div className="space-y-2 pt-1">
                      <div className="text-xs font-semibold text-slate-400">
                        Key Clinical Terms (Tap term for explanation)
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {terms.map((term) => (
                          <div
                            key={term}
                            className="inline-flex items-center rounded-xl bg-[#1E293B] border border-[#334155] hover:border-[#38BDF8] transition-colors"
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
                              className="btn-press min-h-[34px] px-3 py-1 text-xs font-semibold text-white inline-flex items-center gap-1.5"
                            >
                              <span>{term}</span>
                              <Info className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
                            </button>
                            <button
                              type="button"
                              onClick={() => speakAnatomyTerm(term, true, 0.9)}
                              aria-label={`Pronounce ${term}`}
                              className="btn-press min-h-[34px] px-2 border-l border-[#334155] text-[#38BDF8] hover:text-white flex items-center justify-center"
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
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
                      <span className="font-semibold text-slate-400">Key Values:</span>
                      {measurements.map((meas) => (
                        <button
                          key={meas}
                          type="button"
                          onClick={() => speakAnatomyTerm(meas, true, 0.9)}
                          className="btn-press px-2.5 py-1 rounded-lg bg-[#38BDF8]/12 border border-[#38BDF8]/40 text-[#38BDF8] font-mono-num text-[11px] font-bold inline-flex items-center gap-1.5 hover:bg-[#38BDF8]/20"
                        >
                          <span>{meas}</span>
                          <Volume2 className="w-3 h-3 shrink-0" />
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Simplified Clinical Tip Callout */}
                  {sec.clinical_tip && (
                    <div className="flex items-start justify-between gap-2.5 rounded-xl bg-[#1E293B] border border-emerald-500/35 px-3.5 py-3 text-xs text-emerald-100 leading-relaxed">
                      <div className="flex items-start gap-2">
                        <Lightbulb className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
                        <span>{sec.clinical_tip}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakAnatomyTerm(sec.clinical_tip || '', true, 0.9)}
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

          {/* Bottom Lesson Completion + Next Step Navigation */}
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
                  ? 'Lesson Completed ✓'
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
