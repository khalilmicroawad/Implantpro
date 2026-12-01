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
    en: string;
    count: number;
  }> = [
    { id: 'all', en: 'All', count: counts.all },
    { id: 'bones', en: 'Bones', count: counts.bones },
    { id: 'muscles', en: 'Muscles', count: counts.muscles },
    { id: 'neurovascular', en: 'Vessels & Nerves', count: counts.neurovascular },
  ];

  const getSystemLabel = (sys?: AnatomySystem) => {
    if (sys === 'muscles') return 'Muscles';
    if (sys === 'neurovascular') return 'Vessels & Nerves';
    return 'Bones';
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
    <section dir="ltr" className="bg-[#F5EFE6] border border-[#0F3460]/20 rounded-2xl overflow-hidden text-[#1E2229] text-left">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 p-4 sm:p-5 bg-[#0F3460] text-white border-b border-[#F5EFE6]/15">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-white">
            {titleEn}
          </h3>
          <p className="text-xs text-white/80 mt-0.5">
            Filter by anatomical system and tap any card to open the full-screen Pan &amp; Zoom hotspot inspector
          </p>
        </div>

        {/* 3-Category Filter Pills */}
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="tablist"
          aria-label="Filter Surgical Anatomy"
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
                className={`btn-press min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#F5EFE6] border-[#F5EFE6] text-[#1E2229]'
                    : 'bg-[#1E2229] border-[#F5EFE6]/15 text-white hover:border-[#F5EFE6]/50'
                }`}
              >
                <span>{tab.en}</span>
                <span
                  className={`font-mono-num text-[11px] ${
                    active ? 'text-[#0F3460]' : 'text-white/75'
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
      <div className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {filteredCards.map((card) => {
          const pinCount = card.hotspots?.length ?? 1;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => setInspectedCard(card)}
              className="btn-press group text-start bg-white border border-[#0F3460]/20 hover:border-[#0F3460] rounded-xl p-4 flex flex-col justify-between gap-3 transition-colors"
            >
              <div className="space-y-3 w-full">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-[#0F3460] font-semibold">
                    {getSystemLabel(card.anatomy_system)}
                  </span>
                  <span className="font-mono-num text-[#1E2229] bg-[#DBEAFE] px-2 py-0.5 rounded font-semibold truncate">
                    {card.diameter}
                  </span>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 rounded-xl bg-[#0F3460] flex items-center justify-center shrink-0">
                    <ClinicalIcon type={card.iconType} className="w-8 h-8" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-[#1E2229] group-hover:text-[#0F3460] transition-colors leading-snug">
                      {pickText(card.title, 'en')}
                    </h4>
                    <p className="text-xs text-[#1E2229]/75 mt-1 line-clamp-2 leading-relaxed">
                      {pickText(card.subtitle, 'en')}
                    </p>
                  </div>
                </div>
              </div>

              <div className="w-full pt-2.5 border-t border-[#0F3460]/15 flex items-center justify-between gap-2 text-[11px] text-[#1E2229]/75">
                <span className="inline-flex items-center gap-1 font-mono-num">
                  <MapPin className="w-3.5 h-3.5 text-[#0F3460]" />
                  {pinCount} Pins
                </span>
                <span className="inline-flex items-center gap-1 text-[#0F3460] font-semibold">
                  <Maximize2 className="w-3.5 h-3.5" />
                  Pan &amp; Zoom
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
