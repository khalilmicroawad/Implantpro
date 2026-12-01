import React, { useState } from 'react';
import { RotateCw } from 'lucide-react';
import type { ImplantFlashcard, Lang } from '../types/implant';
import { pickText } from '../types/implant';
import { ClinicalIcon } from './ClinicalIcons';

interface FlipFlashcardsDeckProps {
  cards: ImplantFlashcard[];
  lang: Lang;
}

export const FlipFlashcardsDeck: React.FC<FlipFlashcardsDeckProps> = ({ cards, lang }) => {
  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>({});

  if (cards.length === 0) return null;

  const toggleFlip = (id: string) => {
    setFlippedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div dir="ltr" className="text-left">
      <div className="flex items-center justify-between gap-2 mb-3">
        <h4 className="text-sm font-semibold text-[#1E2229]">
          3D Instrument &amp; Landmark Flashcards (Tap to Flip)
        </h4>
        <span className="text-xs font-mono-num text-[#0F3460] font-semibold">
          {cards.length} cards
        </span>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory no-scrollbar">
        {cards.map((card) => {
          const isFlipped = !!flippedIds[card.id];
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => toggleFlip(card.id)}
              aria-pressed={isFlipped}
              className="card-flip-perspective snap-start shrink-0 w-[280px] sm:w-[300px] h-[240px] text-start focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F3460] rounded-xl"
            >
              <div className={`card-flip-inner ${isFlipped ? 'is-flipped' : ''}`}>
                {/* Front Face */}
                <div className="card-flip-face bg-white border border-[#0F3460]/20 rounded-xl p-4 flex flex-col justify-between text-[#1E2229]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono-num text-[#0F3460] bg-[#DBEAFE] px-2 py-0.5 rounded font-semibold">
                      {card.diameter}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#1E2229]/70">
                      <RotateCw className="w-3 h-3" />
                      Flip
                    </span>
                  </div>

                  <div className="flex items-center gap-3 my-2">
                    <div className="w-14 h-14 rounded-xl bg-[#0F3460] flex items-center justify-center shrink-0">
                      <ClinicalIcon type={card.iconType} className="w-10 h-10" />
                    </div>
                    <div className="min-w-0">
                      <h5 className="text-sm font-bold text-[#1E2229] leading-snug line-clamp-2">
                        {pickText(card.title, 'en')}
                      </h5>
                      <p className="text-xs text-[#1E2229]/75 mt-1 line-clamp-2">
                        {pickText(card.subtitle, 'en')}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-[#1E2229]/80 pt-2.5 border-t border-[#0F3460]/15">
                    <span className="font-mono-num">{card.rpm}</span>
                    <span className="font-mono-num text-[#0F3460] font-semibold">{card.torque}</span>
                  </div>
                </div>

                {/* Back Face */}
                <div className="card-flip-face card-flip-back bg-[#0F3460] border-2 border-[#0F3460] rounded-xl p-4 flex flex-col justify-between overflow-y-auto text-white">
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#F5EFE6]/15">
                    <span className="text-xs font-bold text-[#DBEAFE] truncate">
                      {pickText(card.title, 'en')}
                    </span>
                    <span className="font-mono-num text-[11px] text-white shrink-0">
                      {card.rpm} · {card.torque}
                    </span>
                  </div>

                  <div className="space-y-2 my-2 text-xs leading-relaxed">
                    <div>
                      <div className="text-[11px] font-semibold text-[#DBEAFE]">
                        Irrigation / Safety Rule:
                      </div>
                      <p className="text-white">{pickText(card.irrigation, 'en')}</p>
                    </div>
                    <div>
                      <div className="text-[11px] font-semibold text-[#DBEAFE]">
                        Clinical Usage:
                      </div>
                      <p className="text-white/85">{pickText(card.clinicalUsage, 'en')}</p>
                    </div>
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
