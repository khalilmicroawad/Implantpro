import React, { useEffect, useMemo, useState } from 'react';
import { Maximize2, MapPin } from 'lucide-react';
import { CLINICAL_ASSETS } from '../data/seedData';
import type { AnatomySystem, ImplantFlashcard, Lang, LessonHotspot } from '../types/implant';
import { pickText } from '../types/implant';
import { AnatomyInspectorModal } from './AnatomyInspectorModal';
import { ClinicalIcon } from './ClinicalIcons';

interface AnatomyGallerySectionProps {
  cards: ImplantFlashcard[];
  lang: Lang;
  focusedCardId?: string | null;
  onClearFocusedCard?: () => void;
  titleAr?: string;
  titleEn?: string;
}

type SystemFilter = 'all' | AnatomySystem;

export const AnatomyGallerySection: React.FC<AnatomyGallerySectionProps> = ({
  cards,
  lang,
  focusedCardId,
  onClearFocusedCard,
  titleAr = 'المعرض التشريحي التفاعلي (العظام، العضلات، الأوعية والأعصاب)',
  titleEn = 'Surgical Anatomy Gallery (Bones, Muscles, Vessels & Nerves)',
}) => {
  const [activeSystem, setActiveSystem] = useState<SystemFilter>('all');
  const [inspectedCard, setInspectedCard] = useState<ImplantFlashcard | null>(null);

  const anatomyCards = useMemo(
    () => cards.filter((c) => c.category === 'anatomy'),
    [cards]
  );

  // Open inspector automatically if navigated from Global Search
  useEffect(() => {
    if (!focusedCardId) return;
    const match = anatomyCards.find((c) => c.id === focusedCardId);
    if (match) {
      if (match.anatomy_system) {
        setActiveSystem(match.anatomy_system);
      }
      setInspectedCard(match);
    }
  }, [focusedCardId, anatomyCards]);

  const counts = useMemo(() => {
    return {
      all: anatomyCards.length,
      bones: anatomyCards.filter((c) => (c.anatomy_system ?? 'bones') === 'bones').length,
      muscles: anatomyCards.filter((c) => c.anatomy_system === 'muscles').length,
      neurovascular: anatomyCards.filter((c) => c.anatomy_system === 'neurovascular').length,
    };
  }, [anatomyCards]);

  const filteredCards = useMemo(() => {
    if (activeSystem === 'all') return anatomyCards;
    return anatomyCards.filter((c) => (c.anatomy_system ?? 'bones') === activeSystem);
  }, [anatomyCards, activeSystem]);

  if (anatomyCards.length === 0) return null;

  const filterTabs: Array<{
    id: SystemFilter;
    emoji: string;
    ar: string;
    en: string;
    count: number;
  }> = [
    { id: 'all', emoji: '', ar: 'الكل', en: 'All', count: counts.all },
    { id: 'bones', emoji: '🦴', ar: 'العظام', en: 'Bones', count: counts.bones },
    { id: 'muscles', emoji: '💪', ar: 'العضلات', en: 'Muscles', count: counts.muscles },
    {
      id: 'neurovascular',
      emoji: '🩸',
      ar: 'أوعية وأعصاب',
      en: 'Vessels & Nerves',
      count: counts.neurovascular,
    },
  ];

  const getSystemLabel = (sys?: AnatomySystem) => {
    if (sys === 'muscles') return lang === 'ar' ? 'العضلات' : 'Muscles';
    if (sys === 'neurovascular') return lang === 'ar' ? 'أوعية وأعصاب' : 'Vessels & Nerves';
    return lang === 'ar' ? 'العظام' : 'Bones';
  };

  const getFallbackHotspots = (card: ImplantFlashcard): LessonHotspot[] => {
    if (card.hotspots && card.hotspots.length > 0) return card.hotspots;
    return [
      {
        id: `auto-hs-${card.id}`,
        lesson_id: card.lesson_id || 'lesson-1-1',
        x_percent: 50,
        y_percent: 50,
        title: card.title,
        measurement: card.diameter,
        note: card.clinicalUsage,
        severity: card.anatomy_system === 'neurovascular' ? 'critical' : 'caution',
      },
    ];
  };

  const handleCloseModal = () => {
    setInspectedCard(null);
    onClearFocusedCard?.();
  };

  return (
    <section className="bg-[#1E293B] border border-[#334155] rounded-2xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-[#334155]">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-white">
            {lang === 'ar' ? titleAr : titleEn}
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            {lang === 'ar'
              ? 'اختر التصنيف التشريحي ثم انقر على أي بطاقة لفتح العارض التفاعلي المكبر والدبابيس المرقمة'
              : 'Filter by anatomical system and tap any card to open the full-screen Pan & Zoom hotspot inspector'}
          </p>
        </div>

        {/* 3-Category Filter Pills */}
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="tablist"
          aria-label={lang === 'ar' ? 'تصفية التشريح الجراحي' : 'Filter Surgical Anatomy'}
        >
          {filterTabs.map((tab) => {
            const active = activeSystem === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveSystem(tab.id)}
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

      {/* Filtered Anatomical Icon Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {filteredCards.map((card) => {
          const pinCount = card.hotspots?.length ?? 1;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => setInspectedCard(card)}
              className="btn-press group text-start bg-[#0F172A] border border-[#334155] hover:border-[#38BDF8] rounded-xl p-4 flex flex-col justify-between gap-3 transition-colors"
            >
              <div className="space-y-3 w-full">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-[#38BDF8] font-semibold">
                    {getSystemLabel(card.anatomy_system)}
                  </span>
                  <span className="font-mono-num text-[#10B981] font-medium truncate">
                    {card.diameter}
                  </span>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 rounded-xl bg-[#1E293B] border border-[#334155] flex items-center justify-center shrink-0">
                    <ClinicalIcon type={card.iconType} className="w-8 h-8" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-white group-hover:text-[#38BDF8] transition-colors leading-snug">
                      {pickText(card.title, lang)}
                    </h4>
                    <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                      {pickText(card.subtitle, lang)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="w-full pt-2.5 border-t border-[#334155] flex items-center justify-between gap-2 text-[11px] text-slate-400">
                <span className="inline-flex items-center gap-1 font-mono-num">
                  <MapPin className="w-3.5 h-3.5 text-[#38BDF8]" />
                  {pinCount} {lang === 'ar' ? 'نقاط تشريحية' : 'Pins'}
                </span>
                <span className="inline-flex items-center gap-1 text-[#38BDF8] font-semibold">
                  <Maximize2 className="w-3.5 h-3.5" />
                  {lang === 'ar' ? 'تكبير وفحص' : 'Pan & Zoom'}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Full-Screen Pan & Zoom Inspector */}
      {inspectedCard && (
        <AnatomyInspectorModal
          open={!!inspectedCard}
          onClose={handleCloseModal}
          title={inspectedCard.title}
          subtitle={inspectedCard.subtitle}
          system={inspectedCard.anatomy_system}
          safetyMetric={inspectedCard.diameter}
          irrigationNotes={inspectedCard.irrigation}
          clinicalNotes={inspectedCard.clinicalUsage}
          imageUrl={inspectedCard.imageUrl || CLINICAL_ASSETS.cbctMandible}
          hotspots={getFallbackHotspots(inspectedCard)}
          lang={lang}
        />
      )}
    </section>
  );
};
