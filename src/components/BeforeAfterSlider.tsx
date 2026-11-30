import React, { useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';
import { CLINICAL_ASSETS } from '../data/seedData';
import type { Lang, LocalizedText } from '../types/implant';
import { pickText } from '../types/implant';

interface BeforeAfterSliderProps {
  beforeUrl: string;
  afterUrl: string;
  beforeLabel: LocalizedText;
  afterLabel: LocalizedText;
  lang: Lang;
}

export const BeforeAfterSlider: React.FC<BeforeAfterSliderProps> = ({
  beforeUrl,
  afterUrl,
  beforeLabel,
  afterLabel,
  lang,
}) => {
  const [position, setPosition] = useState(50);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  const updateFromClientX = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.max(5, Math.min(95, pct)));
  };

  return (
    <div className="bg-[#0A4366] border border-white/15 rounded-xl overflow-hidden">
      <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-white/15">
        <h4 className="text-sm font-semibold text-white">
          {lang === 'ar' ? 'مقارنة سريرية: قبل وبعد الإجراء' : 'Clinical Comparison: Pre-Op vs. Post-Op'}
        </h4>
        <span className="text-xs font-mono-num text-white/75 tabular-nums">
          {Math.round(position)}%
        </span>
      </div>

      {/* Split-screen comparison stage (force LTR geometry internally so left/right clip math is consistent) */}
      <div
        ref={containerRef}
        dir="ltr"
        onPointerDown={(e) => {
          draggingRef.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          updateFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (draggingRef.current) {
            updateFromClientX(e.clientX);
          }
        }}
        onPointerUp={() => {
          draggingRef.current = false;
        }}
        onPointerCancel={() => {
          draggingRef.current = false;
        }}
        className="relative w-full aspect-[4/3] max-h-[380px] bg-[#1D2733] select-none touch-none cursor-ew-resize overflow-hidden"
      >
        {/* Base Layer: After */}
        <img
          src={afterUrl || CLINICAL_ASSETS.postOpImplant}
          alt={pickText(afterLabel, lang)}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        />

        {/* Clipped Layer: Before */}
        <div
          className="absolute inset-0 overflow-hidden pointer-events-none"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <img
            src={beforeUrl || CLINICAL_ASSETS.preOpRidge}
            alt={pickText(beforeLabel, lang)}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>

        {/* Scrim Labels */}
        <div className="absolute top-3 left-3 bg-[#1D2733]/90 border border-white/15 rounded-md px-2.5 py-1 text-xs font-medium text-white pointer-events-none">
          {pickText(beforeLabel, lang)}
        </div>
        <div className="absolute top-3 right-3 bg-[#1D2733]/90 border border-[#FBB836]/60 rounded-md px-2.5 py-1 text-xs font-medium text-[#FBB836] pointer-events-none">
          {pickText(afterLabel, lang)}
        </div>

        {/* Divider Handle */}
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-[#FBB836] pointer-events-none"
          style={{ left: `${position}%` }}
        >
          <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#1D2733] border-2 border-[#FBB836] text-[#FBB836] flex items-center justify-center shadow-lg">
            <MoveHorizontal className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Accessible Slider Bar */}
      <div className="px-4 py-2.5 bg-[#1D2733] border-t border-white/15 flex items-center gap-3" dir="ltr">
        <span className="text-[11px] text-white/75 whitespace-nowrap">Pre-Op</span>
        <input
          type="range"
          min={5}
          max={95}
          value={Math.round(position)}
          onChange={(e) => setPosition(Number(e.target.value))}
          aria-label="Comparison slider"
          className="w-full accent-[#FBB836] cursor-pointer"
        />
        <span className="text-[11px] text-[#FBB836] whitespace-nowrap">Post-Op</span>
      </div>
    </div>
  );
};
