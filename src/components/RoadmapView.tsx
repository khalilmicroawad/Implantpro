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
      <section className="bg-[#0F3460] border border-[#F5EFE6]/15 rounded-2xl p-5 sm:p-6 text-white">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F5EFE6]/85">
              <Compass className="w-3.5 h-3.5" />
              <span>Progressive 6-Stage Clinical Dental Implantology Roadmap</span>
            </div>

            <h1 className="text-xl sm:text-2xl font-bold text-white leading-snug">
              Clinical Dental Implantology Roadmap
            </h1>

            <p className="text-xs sm:text-sm text-[#F5EFE6]/85 leading-relaxed">
              Step-by-step surgical learning pathway from foundation head anatomy to medically compromised patient triage, 3D CBCT planning, drilling protocols, insertion, and prosthetics.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3.5 shrink-0">
            <div className="flex items-center gap-3 bg-[#1E2229] border border-[#F5EFE6]/15 rounded-xl px-4 py-3">
              <svg className="w-12 h-12 -rotate-90" viewBox="0 0 48 48" aria-hidden="true">
                <circle cx="24" cy="24" r="20" stroke="rgba(245,239,230,0.2)" strokeWidth="4" fill="none" />
                <circle
                  cx="24"
                  cy="24"
                  r="20"
                  stroke="#F5EFE6"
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
                <div className="text-xs text-[#F5EFE6]/80 tabular-nums">
                  {totalCompleted}/{totalItems} Completed
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onSelectStage(1)}
              className="btn-press min-h-[48px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F5EFE6] hover:bg-white text-[#0F3460] text-xs sm:text-sm font-extrabold whitespace-nowrap shrink-0"
            >
              <Scan className="w-4 h-4" />
              <span>Start Stage 1: Anatomy</span>
            </button>
          </div>
        </div>
      </section>

      {/* Vertical 6-Stage Progression Stepper */}
      <section aria-label="6 Clinical Stages" className="relative">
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
                      isCompleted || isStage1
                        ? 'bg-[#0F3460] border-[#F5EFE6] text-white'
                        : 'bg-[#F5EFE6] border-[#0F3460]/35 text-[#0F3460] hover:bg-[#0F3460] hover:text-white'
                    }`}
                  >
                    {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : stage.stage_number}
                  </button>

                  {!isLast && (
                    <div
                      aria-hidden="true"
                      className={`w-0.5 flex-1 my-1.5 rounded-full ${
                        isCompleted ? 'bg-[#0F3460]' : 'bg-[#F5EFE6]/20'
                      }`}
                    />
                  )}
                </div>

                {/* Stage Progression Card (#F5EFE6 Light Beige + #1E2229 Dark Grey text) */}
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
                  className="flex-1 bg-[#F5EFE6] border border-[#0F3460]/20 hover:border-[#0F3460] text-[#1E2229] rounded-2xl p-4 sm:p-5 cursor-pointer transition-colors"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-2 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono-num text-xs font-extrabold text-[#0F3460]">
                          Stage {stage.stage_number}
                        </span>

                        {stage.badge_en && (
                          <span className="px-2.5 py-0.5 rounded-full bg-[#DBEAFE] border border-[#0F3460]/30 text-[#0F3460] text-[11px] font-bold">
                            {stage.badge_en}
                          </span>
                        )}

                        {isCompleted && (
                          <span className="px-2.5 py-0.5 rounded-full bg-[#D1FAE5] border border-[#059669] text-[#065F46] text-[11px] font-bold">
                            Completed
                          </span>
                        )}
                      </div>

                      <div>
                        <h2 dir="ltr" className="text-base sm:text-lg font-bold text-[#1E2229] leading-snug">
                          {stage.title_en}
                        </h2>
                        {stage.stage_number === 2 && (
                          <p dir="ltr" className="text-xs font-medium text-[#1E2229]/70 mt-0.5">
                            Every dentist must know
                          </p>
                        )}
                      </div>

                      <p dir="ltr" className="text-xs sm:text-sm text-[#1E2229]/80 leading-relaxed">
                        {stage.subtitle_en}
                      </p>

                      {/* Key English Topic Tags */}
                      <div dir="ltr" className="flex flex-wrap gap-1.5 pt-0.5">
                        {stage.topics_en.map((topic) => (
                          <span
                            key={topic}
                            className="px-2.5 py-0.5 rounded-lg bg-white/80 border border-[#0F3460]/20 text-[11px] font-medium text-[#1E2229]"
                          >
                            {topic}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Stage Completion Progress Bar & Action CTA */}
                    <div className="md:w-[220px] shrink-0 flex flex-col gap-3">
                      <div className="bg-white/80 border border-[#0F3460]/20 rounded-xl p-3 space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-mono-num">
                          <span className="text-[#1E2229]/80 inline-flex items-center gap-1">
                            {isStage1 ? (
                              <Scan className="w-3.5 h-3.5 text-[#0F3460]" />
                            ) : (
                              <Layers className="w-3.5 h-3.5 text-[#0F3460]" />
                            )}
                            <span>
                              {stat.completed} / {stat.total}{' '}
                              {isStage1 ? 'Plates' : 'Lessons'}
                            </span>
                          </span>
                          <span className="font-bold text-[#0F3460]">{stat.pct}%</span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-[#0F3460]/15 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#0F3460] transition-all duration-300"
                            style={{ width: `${stat.pct}%` }}
                          />
                        </div>
                      </div>

                      <div className="min-h-[44px] px-4 rounded-xl bg-[#0F3460] hover:bg-[#0F3460]/90 text-xs font-bold text-white flex items-center justify-between gap-2 transition-colors">
                        <span>{isStage1 ? 'Open Anatomy Plates' : 'Open Stage'}</span>
                        <ArrowIcon className="w-4 h-4 text-white" />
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
