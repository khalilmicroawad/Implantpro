import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Gamepad2,
} from 'lucide-react';
import {
  getDiagramTitle,
  type AnatomyDiagram,
  type AnatomyLoadError,
  type Lang,
} from '../types/implant';
import { PureAnatomyDualViewerModal } from './PureAnatomyDualViewerModal';
import { PureAnatomyImage } from './PureAnatomyImage';

interface PureAnatomyGridProps {
  diagrams: AnatomyDiagram[];
  lang: Lang;
  loading?: boolean;
  localMode?: boolean;
  error?: AnatomyLoadError | null;
  onRetry?: () => void;
  focusedDiagramId?: string | null;
  onClearFocusedDiagram?: () => void;
  completedDiagramIds?: string[];
  onToggleDiagramComplete?: (diagramId: string) => void;
  onMarkDiagramComplete?: (diagramId: string) => void;
  onBackToRoadmap?: () => void;
  onGoToNextStage?: () => void;
}

export const PureAnatomyGrid: React.FC<PureAnatomyGridProps> = ({
  diagrams,
  lang,
  loading = false,
  focusedDiagramId,
  onClearFocusedDiagram,
  completedDiagramIds = [],
  onToggleDiagramComplete,
  onMarkDiagramComplete,
  onBackToRoadmap,
  onGoToNextStage,
}) => {
  const [viewerState, setViewerState] = useState<{
    diagram: AnatomyDiagram;
    mode: 'study' | 'play';
  } | null>(null);

  useEffect(() => {
    if (!focusedDiagramId) return;
    const match = diagrams.find((d) => d.id === focusedDiagramId);
    if (match) {
      setViewerState({ diagram: match, mode: 'study' });
    }
  }, [focusedDiagramId, diagrams]);

  const sortedDiagrams = useMemo(() => {
    return [...diagrams].sort((a, b) => a.order_index - b.order_index);
  }, [diagrams]);

  const completedSet = useMemo(() => new Set(completedDiagramIds), [completedDiagramIds]);
  const completedCount = sortedDiagrams.filter((d) => completedSet.has(d.id)).length;
  const totalCount = sortedDiagrams.length;
  const stagePct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const BackIcon = lang === 'ar' ? ArrowRight : ArrowLeft;
  const NextIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  return (
    <section className="space-y-5">
      {/* Stage 1 Breadcrumb & Progress Banner */}
      <div className="bg-[#0A4366] border border-white/15 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            {onBackToRoadmap && (
              <button
                type="button"
                onClick={onBackToRoadmap}
                className="btn-press min-h-[38px] px-3 rounded-xl bg-[#1D2733] border border-white/15 hover:border-[#FBB836] text-xs font-semibold text-white inline-flex items-center gap-1.5"
              >
                <BackIcon className="w-4 h-4 text-[#FBB836]" />
                <span>{lang === 'ar' ? 'خريطة المراحل' : 'Roadmap'}</span>
              </button>
            )}

            <span className="px-2.5 py-1 rounded-full bg-[#FBB836] text-[#1D2733] text-xs font-bold">
              {lang === 'ar' ? 'المرحلة 1 · الأساس الإلزامي' : 'Stage 1 · Foundation'}
            </span>
          </div>

          {onGoToNextStage && (
            <button
              type="button"
              onClick={onGoToNextStage}
              className="btn-press min-h-[38px] px-3.5 rounded-xl bg-[#1D2733] border border-[#FBB836]/60 hover:border-[#FBB836] text-xs font-bold text-[#FBB836] inline-flex items-center gap-1.5"
            >
              <span>
                {lang === 'ar' ? 'المرحلة 2: المرضى ذوو الحالات الخاصة' : 'Stage 2: Medically Compromised'}
              </span>
              <NextIcon className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 dir="ltr" className="text-lg sm:text-xl font-bold text-white">
              Anatomy of Head
            </h2>
            <p className="text-xs text-white/80 mt-0.5">
              {lang === 'ar'
                ? 'اختر أي لوحة للدراسة المركّزة أو اختبار التسميات التفاعلي (Pin & Drag)'
                : 'Select any diagram for clean study or interactive Pin & Drag labeling'}
            </p>
          </div>

          <div className="min-w-[180px] space-y-1.5">
            <div className="flex items-center justify-between text-xs font-mono-num">
              <span className="text-white/80">
                {completedCount} / {totalCount} {lang === 'ar' ? 'مكتمل' : 'Completed'}
              </span>
              <span className="text-[#FBB836] font-bold">{stagePct}%</span>
            </div>
            <div className="h-2 w-full rounded-full bg-[#1D2733] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#FBB836] transition-all duration-300"
                style={{ width: `${stagePct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Loading State / Clean Decluttered Thumbnail Grid */}
      {loading && sortedDiagrams.length === 0 ? (
        <div className="bg-[#0A4366] border border-white/15 rounded-2xl p-10 text-center">
          <p className="text-sm font-medium text-white/80">
            {lang === 'ar' ? 'جارٍ تحميل اللوحات التشريحية...' : 'Loading anatomy diagrams...'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {sortedDiagrams.map((diagram) => {
            const isCompleted = completedSet.has(diagram.id);
            const displayTitle = getDiagramTitle(diagram);
            return (
              <article
                key={diagram.id}
                className={`bg-[#0A4366] border rounded-2xl overflow-hidden flex flex-col justify-between transition-colors ${
                  isCompleted
                    ? 'border-[#FBB836]/80 hover:border-[#FBB836]'
                    : 'border-white/15 hover:border-[#FBB836]/75'
                }`}
              >
                {/* Crisp Thumbnail */}
                <button
                  type="button"
                  onClick={() => setViewerState({ diagram, mode: 'study' })}
                  className="group relative w-full aspect-[16/10] bg-[#1D2733] overflow-hidden focus:outline-none"
                  aria-label={`Study ${displayTitle}`}
                >
                  <PureAnatomyImage
                    diagram={diagram}
                    mode="thumb"
                    alt={displayTitle}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                  />
                </button>

                {/* Card Body: Bold English Title, Label Count Pill, Study & Play Buttons */}
                <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                  <div dir="ltr" className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm sm:text-base font-bold text-white leading-snug">
                        {displayTitle}
                      </h3>
                      <span className="shrink-0 px-2.5 py-0.5 rounded-full bg-[#1D2733] border border-white/15 text-[11px] font-mono-num font-medium text-white">
                        {diagram.labels.length} Labels
                      </span>
                    </div>

                    {onToggleDiagramComplete && (
                      <button
                        type="button"
                        onClick={() => onToggleDiagramComplete(diagram.id)}
                        className={`inline-flex items-center gap-1.5 text-[11px] font-semibold transition-colors ${
                          isCompleted
                            ? 'text-[#FBB836]'
                            : 'text-white/75 hover:text-white'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{isCompleted ? 'Completed' : 'Mark Studied'}</span>
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setViewerState({ diagram, mode: 'study' })}
                      className="btn-press min-h-[44px] px-3 rounded-xl bg-[#1D2733] border border-white/20 hover:border-[#FBB836] text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-[#FBB836]" />
                      <span>Study</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setViewerState({ diagram, mode: 'play' })}
                      disabled={diagram.labels.length === 0}
                      className="btn-press min-h-[44px] px-3 rounded-xl bg-[#FBB836] hover:bg-[#FBB836]/90 text-[#1D2733] text-xs font-bold inline-flex items-center justify-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <Gamepad2 className="w-3.5 h-3.5" />
                      <span>Play</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Full-Screen Dual-Mode Viewer */}
      <PureAnatomyDualViewerModal
        diagram={viewerState?.diagram ?? null}
        initialMode={viewerState?.mode ?? 'study'}
        onDiagramCompleted={(diagramId) => onMarkDiagramComplete?.(diagramId)}
        onClose={() => {
          setViewerState(null);
          onClearFocusedDiagram?.();
        }}
        lang={lang}
      />
    </section>
  );
};

