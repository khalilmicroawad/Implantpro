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
    <div>
      <div className="flex items-center justify-between gap-2 mb-3">
        <h4 className="text-sm font-semibold text-white">
          {lang === 'ar'
            ? 'بطاقات الأدوات والمثاقب ثلاثية الأبعاد (انقر لقلب البطاقة)'
            : '3D Instrument & Landmark Flashcards (Tap to Flip)'}
        </h4>
        <span className="text-xs font-mono-num text-slate-400">
          {cards.length} {lang === 'ar' ? 'بطاقات' : 'cards'}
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
              className="card-flip-perspective snap-start shrink-0 w-[280px] sm:w-[300px] h-[240px] text-start focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] rounded-xl"
            >
              <div className={`card-flip-inner ${isFlipped ? 'is-flipped' : ''}`}>
                {/* Front Face */}
                <div className="card-flip-face bg-[#1E293B] border border-[#334155] rounded-xl p-4 flex flex-col justify-between">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono-num text-[#38BDF8] font-semibold">
                      {card.diameter}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                      <RotateCw className="w-3 h-3" />
                      {lang === 'ar' ? 'اقلب' : 'Flip'}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 my-2">
                    <div className="w-14 h-14 rounded-xl bg-[#0F172A] border border-[#334155] flex items-center justify-center shrink-0">
                      <ClinicalIcon type={card.iconType} className="w-10 h-10" />
                    </div>
                    <div className="min-w-0">
                      <h5 className="text-sm font-bold text-white leading-snug line-clamp-2">
                        {pickText(card.title, lang)}
                      </h5>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                        {pickText(card.subtitle, lang)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-400 pt-2.5 border-t border-[#334155]">
                    <span className="font-mono-num">{card.rpm}</span>
                    <span className="font-mono-num text-[#10B981]">{card.torque}</span>
                  </div>
                </div>

                {/* Back Face */}
                <div className="card-flip-face card-flip-back bg-[#0F172A] border border-[#38BDF8] rounded-xl p-4 flex flex-col justify-between overflow-y-auto">
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#334155]">
                    <span className="text-xs font-bold text-[#38BDF8] truncate">
                      {pickText(card.title, lang)}
                    </span>
                    <span className="font-mono-num text-[11px] text-[#10B981] shrink-0">
                      {card.rpm} · {card.torque}
                    </span>
                  </div>

                  <div className="space-y-2 my-2 text-xs leading-relaxed">
                    <div>
                      <div className="text-[11px] font-semibold text-slate-400">
                        {lang === 'ar' ? 'قاعدة التبريد / الحماية:' : 'Irrigation / Safety Rule:'}
                      </div>
                      <p className="text-slate-200">{pickText(card.irrigation, lang)}</p>
                    </div>
                    <div>
                      <div className="text-[11px] font-semibold text-slate-400">
                        {lang === 'ar' ? 'الاستخدام السريري:' : 'Clinical Usage:'}
                      </div>
                      <p className="text-slate-300">{pickText(card.clinicalUsage, lang)}</p>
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
