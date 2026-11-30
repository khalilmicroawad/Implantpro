import React, { useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  Layers,
  Scan,
} from 'lucide-react';
import { CLINICAL_ROADMAP_STAGES } from '../lib/clinicalTextParser';
import type {
  AnatomyDiagram,
  AnatomyLoadError,
  ClinicalStageNumber,
  ImplantModule,
  Lang,
  StageNumber,
} from '../types/implant';
import { PureAnatomyGrid } from './PureAnatomyGrid';
import { StageLessonsView } from './StageLessonsView';

interface RoadmapViewProps {
  selectedStage: StageNumber | null;
  onSelectStage: (stage: StageNumber | null) => void;
  anatomyDiagrams: AnatomyDiagram[];
  anatomyLoading: boolean;
  anatomyLocalMode: boolean;
  anatomyError: AnatomyLoadError | null;
  onRetryAnatomy: () => void;
  implantModules: ImplantModule[];
  completedDiagramIds: string[];
  completedModuleIds: string[];
  onToggleDiagramComplete: (diagramId: string) => void;
  onMarkDiagramComplete: (diagramId: string) => void;
  onToggleModuleComplete: (moduleId: string) => void;
  onMarkModuleComplete: (moduleId: string) => void;
  lang: Lang;
}

export const RoadmapView: React.FC<RoadmapViewProps> = ({
  selectedStage,
  onSelectStage,
  anatomyDiagrams,
  anatomyLoading,
  anatomyLocalMode,
  anatomyError,
  onRetryAnatomy,
  implantModules,
  completedDiagramIds,
  completedModuleIds,
  onToggleDiagramComplete,
  onMarkDiagramComplete,
  onToggleModuleComplete,
  onMarkModuleComplete,
  lang,
}) => {
  const completedDiagSet = useMemo(() => new Set(completedDiagramIds), [completedDiagramIds]);
  const completedModSet = useMemo(() => new Set(completedModuleIds), [completedModuleIds]);

  // Compute progress per stage
  const stageStats = useMemo(() => {
    return CLINICAL_ROADMAP_STAGES.map((stage) => {
      if (stage.stage_number === 1) {
        const total = anatomyDiagrams.length || 20;
        const completed = anatomyDiagrams.filter((d) => completedDiagSet.has(d.id)).length;
        const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
        return { stageNumber: stage.stage_number, completed, total, pct };
      }

      const stageMods = implantModules.filter(
        (m) => m.stage_number === stage.stage_number
      );
      const total = stageMods.length;
      const completed = stageMods.filter((m) => completedModSet.has(m.id)).length;
      const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
      return { stageNumber: stage.stage_number, completed, total, pct };
    });
  }, [anatomyDiagrams, implantModules, completedDiagSet, completedModSet]);

  const totalItems = stageStats.reduce((sum, s) => sum + s.total, 0);
  const totalCompleted = stageStats.reduce((sum, s) => sum + s.completed, 0);
  const overallPercent = totalItems > 0 ? Math.round((totalCompleted / totalItems) * 100) : 0;

  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  // Stage 1 Active View (Surgical Anatomy — 20 Interactive Plates)
  if (selectedStage === 1) {
    return (
      <PureAnatomyGrid
        diagrams={anatomyDiagrams}
        loading={anatomyLoading}
        localMode={anatomyLocalMode}
        error={anatomyError}
        onRetry={onRetryAnatomy}
        lang={lang}
        completedDiagramIds={completedDiagramIds}
        onToggleDiagramComplete={onToggleDiagramComplete}
        onMarkDiagramComplete={onMarkDiagramComplete}
        onBackToRoadmap={() => onSelectStage(null)}
        onGoToNextStage={() => onSelectStage(2)}
      />
    );
  }

  // Stages 2–6 Active View (Step-by-Step Clinical Lessons)
  if (selectedStage !== null && selectedStage >= 2) {
    return (
      <StageLessonsView
        stageNumber={selectedStage as ClinicalStageNumber}
        modules={implantModules}
        completedModuleIds={completedModuleIds}
        onMarkModuleComplete={onMarkModuleComplete}
        onToggleModuleComplete={onToggleModuleComplete}
        onSelectStage={(next) => onSelectStage(next)}
        onBackToRoadmap={() => onSelectStage(null)}
        lang={lang}
      />
    );
  }

  // Home Screen: 6-Stage Vertical Clinical Learning Roadmap
  return (
    <div className="space-y-6">
      {/* Compact Clinical Curriculum Banner + Overall Progress Ring */}
      <section className="bg-[#1E293B] border border-[#334155] rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#38BDF8]">
              <Compass className="w-3.5 h-3.5" />
              <span>
                {lang === 'ar'
                  ? 'المسار السريري المتدرج لزراعة الأسنان · 6 مراحل'
                  : 'Progressive 6-Stage Clinical Dental Implantology Roadmap'}
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-bold text-white leading-snug">
              {lang === 'ar'
                ? 'خارطة طريق زراعة الأسنان السريرية'
                : 'Clinical Dental Implantology Roadmap'}
            </h1>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {lang === 'ar'
                ? 'مسار تعليمي عملي خطوة بخطوة للأطباء: يبدأ بالتشريح الجراحي الأساسي ثم التخطيط ثلاثي الأبعاد والأدوات والحفر والتثبيت والتركيبات.'
                : 'Step-by-step surgical learning pathway from foundation head anatomy to 3D CBCT planning, drilling protocols, insertion, and prosthetics.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3.5 shrink-0">
            <div className="flex items-center gap-3 bg-[#0F172A] border border-[#334155] rounded-xl px-4 py-3">
              <svg className="w-12 h-12 -rotate-90" viewBox="0 0 48 48" aria-hidden="true">
                <circle cx="24" cy="24" r="20" stroke="#334155" strokeWidth="4" fill="none" />
                <circle
                  cx="24"
                  cy="24"
                  r="20"
                  stroke="#10B981"
                  strokeWidth="4"
                  fill="none"
                  strokeDasharray={125.6}
                  strokeDashoffset={125.6 - (125.6 * overallPercent) / 100}
                  strokeLinecap="round"
                />
              </svg>
              <div>
                <div className="text-lg font-mono-num font-bold text-white tabular-nums">
                  {overallPercent}%
                </div>
                <div className="text-xs text-slate-400 tabular-nums">
                  {totalCompleted}/{totalItems}{' '}
                  {lang === 'ar' ? 'مكتمل' : 'Completed'}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onSelectStage(1)}
              className="btn-press min-h-[48px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#38BDF8] hover:bg-[#7DD3FC] text-[#0F172A] text-xs sm:text-sm font-extrabold whitespace-nowrap shrink-0"
            >
              <Scan className="w-4 h-4" />
              <span>{lang === 'ar' ? 'ابدأ من المرحلة 1: التشريح' : 'Start Stage 1: Anatomy'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Vertical 6-Stage Progression Stepper */}
      <section aria-label={lang === 'ar' ? 'مراحل التعلم الست' : '6 Clinical Stages'} className="relative">
        <div className="space-y-4">
          {CLINICAL_ROADMAP_STAGES.map((stage, idx) => {
            const stat = stageStats[idx];
            const isStage1 = stage.stage_number === 1;
            const isCompleted = stat.total > 0 && stat.completed >= stat.total;
            const isLast = idx === CLINICAL_ROADMAP_STAGES.length - 1;

            return (
              <div key={stage.stage_number} className="relative flex items-stretch gap-3 sm:gap-4">
                {/* Vertical Stepper Rail + Number Node */}
                <div className="flex flex-col items-center shrink-0 pt-5">
                  <button
                    type="button"
                    onClick={() => onSelectStage(stage.stage_number)}
                    aria-label={`Open Stage ${stage.stage_number}`}
                    className={`btn-press w-10 h-10 sm:w-11 sm:h-11 rounded-full border-2 font-mono-num text-sm font-extrabold flex items-center justify-center z-10 transition-colors ${
                      isCompleted
                        ? 'bg-[#10B981] border-[#10B981] text-[#0F172A]'
                        : isStage1
                          ? 'bg-[#38BDF8] border-[#38BDF8] text-[#0F172A]'
                          : 'bg-[#1E293B] border-[#38BDF8]/70 text-[#38BDF8] hover:bg-[#38BDF8] hover:text-[#0F172A]'
                    }`}
                  >
                    {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : stage.stage_number}
                  </button>

                  {!isLast && (
                    <div
                      aria-hidden="true"
                      className={`w-0.5 flex-1 my-1.5 rounded-full ${
                        isCompleted ? 'bg-[#10B981]/60' : 'bg-[#334155]'
                      }`}
                    />
                  )}
                </div>

                {/* Stage Progression Card (Always Unlocked for Free Navigation) */}
                <div
                  onClick={() => onSelectStage(stage.stage_number)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectStage(stage.stage_number);
                    }
                  }}
                  className={`flex-1 bg-[#1E293B] border rounded-2xl p-4 sm:p-5 cursor-pointer transition-colors ${
                    isCompleted
                      ? 'border-[#10B981]/60 hover:border-[#10B981]'
                      : isStage1
                        ? 'border-[#38BDF8]/60 hover:border-[#38BDF8]'
                        : 'border-[#334155] hover:border-[#38BDF8]'
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-2 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono-num text-xs font-bold text-[#38BDF8]">
                          Stage {stage.stage_number}
                        </span>

                        {stage.badge_ar && stage.badge_en && (
                          <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/45 text-amber-300 text-[11px] font-bold">
                            {stage.badge_ar} / {stage.badge_en}
                          </span>
                        )}

                        {isCompleted && (
                          <span className="px-2 py-0.5 rounded-full bg-[#10B981]/15 border border-[#10B981]/50 text-[#10B981] text-[11px] font-bold">
                            {lang === 'ar' ? 'مكتمل ✓' : 'Completed ✓'}
                          </span>
                        )}
                      </div>

                      <div>
                        <h2 dir={isStage1 ? undefined : 'ltr'} className="text-base sm:text-lg font-bold text-white leading-snug">
                          {isStage1 ? (lang === 'ar' ? stage.title_ar : stage.title_en) : stage.title_en}
                        </h2>
                        {isStage1 && (
                          <p dir="ltr" className="text-xs font-semibold text-slate-300 mt-0.5">
                            {stage.title_en}
                          </p>
                        )}
                      </div>

                      <p dir={isStage1 ? undefined : 'ltr'} className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                        {isStage1 ? (lang === 'ar' ? stage.subtitle_ar : stage.subtitle_en) : stage.subtitle_en}
                      </p>

                      {/* Key English Topic Tags */}
                      <div dir="ltr" className="flex flex-wrap gap-1.5 pt-0.5">
                        {stage.topics_en.map((topic) => (
                          <span
                            key={topic}
                            className="px-2.5 py-0.5 rounded-lg bg-[#0F172A] border border-[#334155] text-[11px] font-medium text-slate-300"
                          >
                            {topic}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Stage Completion Progress Bar & Action CTA */}
                    <div className="md:w-[220px] shrink-0 flex flex-col gap-3">
                      <div className="bg-[#0F172A] border border-[#334155] rounded-xl p-3 space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-mono-num">
                          <span className="text-slate-300 inline-flex items-center gap-1">
                            {isStage1 ? (
                              <Scan className="w-3.5 h-3.5 text-[#38BDF8]" />
                            ) : (
                              <Layers className="w-3.5 h-3.5 text-[#38BDF8]" />
                            )}
                            <span>
                              {stat.completed} / {stat.total}{' '}
                              {isStage1
                                ? lang === 'ar'
                                  ? 'لوحة'
                                  : 'Plates'
                                : lang === 'ar'
                                  ? 'دروس'
                                  : 'Lessons'}
                            </span>
                          </span>
                          <span className="font-bold text-[#10B981]">{stat.pct}%</span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-[#1E293B] overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              isCompleted ? 'bg-[#10B981]' : 'bg-[#38BDF8]'
                            }`}
                            style={{ width: `${stat.pct}%` }}
                          />
                        </div>
                      </div>

                      <div className="min-h-[44px] px-4 rounded-xl bg-[#0F172A] border border-[#334155] hover:border-[#38BDF8] text-xs font-bold text-white flex items-center justify-between gap-2">
                        <span>
                          {isStage1
                            ? lang === 'ar'
                              ? 'فتح التشريح (20 لوحة)'
                              : 'Open Anatomy Plates'
                            : lang === 'ar'
                              ? 'بدء المرحلة'
                              : 'Open Stage'}
                        </span>
                        <ArrowIcon className="w-4 h-4 text-[#38BDF8]" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
