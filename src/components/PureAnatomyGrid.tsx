import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Gamepad2, Maximize2, Tag } from 'lucide-react';
import type { AnatomyDiagram, Lang, PureAnatomyCategory } from '../types/implant';
import { PureAnatomyDualViewerModal } from './PureAnatomyDualViewerModal';
import { PureAnatomyImage } from './PureAnatomyImage';

interface PureAnatomyGridProps {
  diagrams: AnatomyDiagram[];
  lang: Lang;
  focusedDiagramId?: string | null;
  onClearFocusedDiagram?: () => void;
}

type FilterTab = 'all' | PureAnatomyCategory;

export const PureAnatomyGrid: React.FC<PureAnatomyGridProps> = ({
  diagrams,
  lang,
  focusedDiagramId,
  onClearFocusedDiagram,
}) => {
  const [activeCategory, setActiveCategory] = useState<FilterTab>('all');
  const [selectedDiagram, setSelectedDiagram] = useState<AnatomyDiagram | null>(null);

  useEffect(() => {
    if (!focusedDiagramId) return;
    const match = diagrams.find((d) => d.id === focusedDiagramId);
    if (match) {
      setActiveCategory(match.category);
      setSelectedDiagram(match);
    }
  }, [focusedDiagramId, diagrams]);

  const counts = useMemo(() => {
    return {
      all: diagrams.length,
      bones: diagrams.filter((d) => d.category === 'bones').length,
      muscles: diagrams.filter((d) => d.category === 'muscles').length,
      nerves_vessels: diagrams.filter((d) => d.category === 'nerves_vessels').length,
      teeth_tongue: diagrams.filter((d) => d.category === 'teeth_tongue').length,
    };
  }, [diagrams]);

  const filteredDiagrams = useMemo(() => {
    const sorted = [...diagrams].sort((a, b) => a.order_index - b.order_index);
    if (activeCategory === 'all') return sorted;
    return sorted.filter((d) => d.category === activeCategory);
  }, [diagrams, activeCategory]);

  const tabs: Array<{
    id: FilterTab;
    emoji: string;
    ar: string;
    en: string;
    count: number;
  }> = [
    { id: 'all', emoji: '', ar: 'الكل (All)', en: 'All', count: counts.all },
    { id: 'bones', emoji: '🦴', ar: 'العظام (Bones)', en: 'Bones', count: counts.bones },
    { id: 'muscles', emoji: '💪', ar: 'العضلات (Muscles)', en: 'Muscles', count: counts.muscles },
    {
      id: 'nerves_vessels',
      emoji: '🩸',
      ar: 'الأعصاب والأوعية (Nerves & Vessels)',
      en: 'Nerves & Vessels',
      count: counts.nerves_vessels,
    },
    {
      id: 'teeth_tongue',
      emoji: '🦷',
      ar: 'الأسنان واللسان (Teeth & Tongue)',
      en: 'Teeth & Tongue',
      count: counts.teeth_tongue,
    },
  ];

  const categoryLabel = (cat: PureAnatomyCategory) => {
    if (cat === 'bones') return lang === 'ar' ? '🦴 العظام' : '🦴 Bones';
    if (cat === 'muscles') return lang === 'ar' ? '💪 العضلات' : '💪 Muscles';
    if (cat === 'nerves_vessels') return lang === 'ar' ? '🩸 الأعصاب والأوعية' : '🩸 Nerves & Vessels';
    return lang === 'ar' ? '🦷 الأسنان واللسان' : '🦷 Teeth & Tongue';
  };

  return (
    <section className="bg-[#1E293B] border border-[#334155] rounded-2xl p-4 sm:p-5 space-y-4">
      {/* Header + 5 Category Filter Pills */}
      <div className="flex flex-col gap-3 pb-3 border-b border-[#334155]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#38BDF8] font-semibold">
              <BookOpen className="w-4 h-4" />
              <span>·</span>
              <Gamepad2 className="w-4 h-4 text-[#10B981]" />
              <span>
                {lang === 'ar'
                  ? 'التشريح التفاعلي عالي الدقة · وضع الدراسة ووضع اللعبة'
                  : 'Pure Anatomy Interactive Atlas · Study & Drag-Drop Game'}
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-bold text-white mt-0.5">
              {lang === 'ar'
                ? 'أطلس الصور التشريحية (Pure Anatomy)'
                : 'Pure Anatomy Diagrams & Interactive Labeling'}
            </h2>
          </div>

          <div className="text-xs font-mono-num text-slate-400">
            {filteredDiagrams.length} {lang === 'ar' ? 'لوحات تشريحية' : 'diagrams'}
          </div>
        </div>

        <div
          className="flex flex-wrap items-center gap-1.5"
          role="tablist"
          aria-label={lang === 'ar' ? 'تصنيفات التشريح' : 'Pure Anatomy Categories'}
        >
          {tabs.map((tab) => {
            const active = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCategory(tab.id)}
                className={`btn-press min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#38BDF8] border-[#38BDF8] text-[#0F172A]'
                    : 'bg-[#0F172A] border-[#334155] text-slate-300 hover:border-[#38BDF8] hover:text-white'
                }`}
              >
                {tab.emoji && <span aria-hidden="true">{tab.emoji}</span>}
                <span>{lang === 'ar' ? tab.ar : tab.en}</span>
                <span
                  className={`font-mono-num text-[11px] ${
                    active ? 'text-[#0F172A]/80' : 'text-slate-400'
                  }`}
                >
                  ({tab.count})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Thumbnail Cards Grid */}
      {filteredDiagrams.length === 0 ? (
        <div className="bg-[#0F172A] border border-[#334155] rounded-xl p-8 text-center space-y-1.5">
          <p className="text-sm font-semibold text-white">
            {lang === 'ar'
              ? 'لا توجد لوحات في هذا التصنيف حالياً'
              : 'No diagrams in this category yet'}
          </p>
          <p className="text-xs text-slate-400">
            {lang === 'ar'
              ? 'يمكنك إضافة لوحة تشريحية جديدة من لوحة الإدارة (رمز القفل) عبر تبويب Anatomy Builder.'
              : 'Add a new diagram from the Admin Panel (Lock icon) → Anatomy Builder tab.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredDiagrams.map((diagram) => (
            <button
              key={diagram.id}
              type="button"
              onClick={() => setSelectedDiagram(diagram)}
              className="btn-press group text-start bg-[#0F172A] border border-[#334155] hover:border-[#38BDF8] rounded-xl overflow-hidden flex flex-col justify-between transition-colors"
            >
              {/* ImageKit w-400 Thumbnail */}
              <div className="relative w-full aspect-[16/10] bg-[#0B1120] overflow-hidden border-b border-[#334155]">
                <PureAnatomyImage
                  slug={diagram.slug}
                  mode="thumb"
                  alt={lang === 'ar' ? diagram.title_ar : diagram.title_en}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                />
                <div className="absolute top-2.5 start-2.5 px-2 py-0.5 rounded-md bg-[#0F172A]/90 border border-[#334155] text-[11px] font-semibold text-slate-200">
                  {categoryLabel(diagram.category)}
                </div>
                <div className="absolute bottom-2.5 end-2.5 px-2 py-0.5 rounded-md bg-[#0F172A]/90 border border-[#334155] text-[11px] font-mono-num text-[#38BDF8] inline-flex items-center gap-1">
                  <Maximize2 className="w-3 h-3" />
                  <span>{lang === 'ar' ? 'فتح العارض' : 'Open'}</span>
                </div>
              </div>

              {/* Titles (Arabic + English) & Label Count */}
              <div className="p-3.5 space-y-2 w-full">
                <div>
                  <h3 className="text-sm font-bold text-white group-hover:text-[#38BDF8] transition-colors leading-snug">
                    {diagram.title_ar}
                  </h3>
                  <div className="text-xs text-slate-400 mt-0.5 truncate">
                    {diagram.title_en}
                  </div>
                </div>

                <div className="pt-2 border-t border-[#334155]/70 flex items-center justify-between text-[11px] text-slate-400">
                  <span className="inline-flex items-center gap-1 font-mono-num">
                    <Tag className="w-3 h-3 text-[#38BDF8]" />
                    {diagram.labels.length}{' '}
                    {lang === 'ar' ? 'تسميات تشريحية' : 'labels'}
                  </span>
                  <span className="text-[#10B981] font-semibold">
                    {lang === 'ar' ? 'دراسة 📖 · لعبة 🎮' : 'Study · Game'}
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Full-Screen Dual-Mode Viewer */}
      <PureAnatomyDualViewerModal
        diagram={selectedDiagram}
        onClose={() => {
          setSelectedDiagram(null);
          onClearFocusedDiagram?.();
        }}
        lang={lang}
      />
    </section>
  );
};
