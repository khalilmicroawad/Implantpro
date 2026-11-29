import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Gamepad2 } from 'lucide-react';
import type { AnatomyDiagram, AnatomyLoadError, Lang } from '../types/implant';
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
}

export const PureAnatomyGrid: React.FC<PureAnatomyGridProps> = ({
  diagrams,
  lang,
  loading = false,
  focusedDiagramId,
  onClearFocusedDiagram,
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

  return (
    <section className="space-y-5">
      {/* Clean Calm Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 dir="ltr" className="text-lg sm:text-xl font-bold text-white">
            Anatomy of Head
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            {lang === 'ar'
              ? 'اختر أي لوحة للدراسة المركّزة أو اختبار التسميات التفاعلي'
              : 'Select any diagram for clean study or interactive labeling'}
          </p>
        </div>

        <div className="text-xs font-mono-num text-slate-400 shrink-0">
          {sortedDiagrams.length} {lang === 'ar' ? 'لوحات' : 'Diagrams'}
        </div>
      </div>

      {/* Loading State / Clean Decluttered Thumbnail Grid */}
      {loading && sortedDiagrams.length === 0 ? (
        <div className="bg-[#1E293B] border border-[#334155] rounded-2xl p-10 text-center">
          <p className="text-sm font-medium text-slate-300">
            {lang === 'ar' ? 'جارٍ تحميل اللوحات التشريحية...' : 'Loading anatomy diagrams...'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {sortedDiagrams.map((diagram) => (
            <article
              key={diagram.id}
              className="bg-[#1E293B] border border-[#334155] hover:border-[#38BDF8]/70 rounded-2xl overflow-hidden flex flex-col justify-between transition-colors"
            >
              {/* Crisp Thumbnail */}
              <button
                type="button"
                onClick={() => setViewerState({ diagram, mode: 'study' })}
                className="group relative w-full aspect-[16/10] bg-[#0F172A] overflow-hidden focus:outline-none"
                aria-label={`Study ${diagram.title_en}`}
              >
                <PureAnatomyImage
                  slug={diagram.slug}
                  mode="thumb"
                  alt={diagram.title_en}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                />
              </button>

              {/* Card Body: Bold English Title, Label Count Pill, Study & Play Buttons */}
              <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                <div dir="ltr" className="flex items-start justify-between gap-2">
                  <h3 className="text-sm sm:text-base font-bold text-white leading-snug">
                    {diagram.title_en}
                  </h3>
                  <span className="shrink-0 px-2.5 py-0.5 rounded-full bg-[#0F172A] text-[11px] font-mono-num font-medium text-slate-300">
                    {diagram.labels.length} Labels
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setViewerState({ diagram, mode: 'study' })}
                    className="btn-press min-h-[44px] px-3 rounded-xl bg-[#0F172A] border border-[#334155] hover:border-[#38BDF8] text-xs font-semibold text-slate-100 inline-flex items-center justify-center gap-1.5"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-[#38BDF8]" />
                    <span>Study</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setViewerState({ diagram, mode: 'play' })}
                    disabled={diagram.labels.length === 0}
                    className="btn-press min-h-[44px] px-3 rounded-xl bg-[#10B981] hover:bg-emerald-400 text-[#0F172A] text-xs font-bold inline-flex items-center justify-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <Gamepad2 className="w-3.5 h-3.5" />
                    <span>Play</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Full-Screen Dual-Mode Viewer */}
      <PureAnatomyDualViewerModal
        diagram={viewerState?.diagram ?? null}
        initialMode={viewerState?.mode ?? 'study'}
        onClose={() => {
          setViewerState(null);
          onClearFocusedDiagram?.();
        }}
        lang={lang}
      />
    </section>
  );
};

