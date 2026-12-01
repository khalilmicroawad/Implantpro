import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Info, Maximize2, X, ZoomIn, ZoomOut } from 'lucide-react';
import { CLINICAL_ASSETS } from '../data/seedData';
import type { Lang, LessonHotspot } from '../types/implant';
import { pickText } from '../types/implant';
import { AnatomyInspectorModal } from './AnatomyInspectorModal';

interface HotspotExplorerProps {
  imageUrl: string;
  hotspots: LessonHotspot[];
  lang: Lang;
}

export const HotspotExplorer: React.FC<HotspotExplorerProps> = ({
  imageUrl,
  hotspots,
  lang,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(hotspots[0]?.id ?? null);
  const [zoom, setZoom] = useState<1 | 1.5 | 2.2>(1);
  const [fullScreenOpen, setFullScreenOpen] = useState(false);

  const selectedHotspot = hotspots.find((h) => h.id === selectedId) ?? null;

  const cycleZoom = () => {
    setZoom((z) => (z === 1 ? 1.5 : z === 1.5 ? 2.2 : 1));
  };

  const severityStyles = (severity: LessonHotspot['severity']) => {
    if (severity === 'critical') {
      return {
        pin: 'bg-[#DC2626] text-white border-white',
        badge: 'bg-[#FEE2E2] text-[#991B1B] border border-[#DC2626]',
        icon: <AlertTriangle className="w-4 h-4 text-[#DC2626] shrink-0" />,
        label: 'Critical Zone',
      };
    }
    if (severity === 'safe') {
      return {
        pin: 'bg-[#059669] text-white border-white',
        badge: 'bg-[#D1FAE5] text-[#065F46] border border-[#059669]',
        icon: <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0" />,
        label: 'Safe Spec',
      };
    }
    return {
      pin: 'bg-[#D97706] text-white border-white',
      badge: 'bg-[#FEF3C7] text-[#92400E] border border-[#D97706]',
      icon: <Info className="w-4 h-4 text-[#D97706] shrink-0" />,
      label: 'Clinical Caution',
    };
  };

  return (
    <div className="bg-[#F5EFE6] border border-[#0F3460]/20 rounded-xl overflow-hidden text-[#1E2229]">
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-2 px-4 py-3 bg-[#0F3460] text-white border-b border-[#0F3460]/20">
        <div className="min-w-0">
          <h4 className="text-sm font-semibold text-white">
            Interactive CBCT &amp; Anatomy Hotspot Explorer
          </h4>
          <p className="text-xs text-white/80">
            Tap numbered pins to inspect anatomical notes and safety margins
          </p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={cycleZoom}
            className="btn-press min-h-[38px] inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#1E2229] border border-[#F5EFE6]/25 text-xs font-medium text-white hover:border-white whitespace-nowrap"
          >
            {zoom === 1 ? <ZoomIn className="w-4 h-4 text-[#DBEAFE]" /> : <ZoomOut className="w-4 h-4 text-[#DBEAFE]" />}
            <span className="font-mono-num">{zoom}x</span>
          </button>
          <button
            type="button"
            onClick={() => setFullScreenOpen(true)}
            aria-label="Full-Screen Pan & Zoom"
            className="btn-press min-h-[38px] inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#1E2229] border border-[#F5EFE6]/25 text-xs font-medium text-white hover:border-white whitespace-nowrap"
          >
            <Maximize2 className="w-3.5 h-3.5 text-[#DBEAFE]" />
            <span className="hidden sm:inline">Expand</span>
          </button>
        </div>
      </div>

      {/* Interactive Image Canvas */}
      <div className="relative overflow-auto bg-[#1E2229] max-h-[420px]">
        <div
          className="relative mx-auto transition-transform duration-150 origin-center"
          style={{
            width: zoom === 1 ? '100%' : `${zoom * 100}%`,
            maxWidth: zoom === 1 ? '760px' : 'none',
          }}
        >
          <img
            src={imageUrl || CLINICAL_ASSETS.cbctMandible}
            alt="Interactive CBCT Clinical Diagram"
            loading="lazy"
            referrerPolicy="no-referrer"
            className="w-full h-auto block select-none"
          />

          {/* Interactive Hotspot Pins (no pulsing keyframes) */}
          {hotspots.map((spot, idx) => {
            const active = selectedId === spot.id;
            const styles = severityStyles(spot.severity);
            return (
              <button
                key={spot.id}
                type="button"
                onClick={() => setSelectedId(active ? null : spot.id)}
                style={{ left: `${spot.x_percent}%`, top: `${spot.y_percent}%` }}
                aria-label={pickText(spot.title, lang)}
                className={`btn-press absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full border-2 font-mono-num text-xs font-bold flex items-center justify-center shadow-md ${styles.pin} ${
                  active ? 'ring-4 ring-[#DBEAFE]/80 scale-110' : ''
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Pin Floating Clinical Card (Solid Surface) */}
      {selectedHotspot ? (
        <div className="p-4 bg-[#F5EFE6] border-t border-[#0F3460]/20">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5 min-w-0">
              {severityStyles(selectedHotspot.severity).icon}
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className={`px-2 py-0.5 rounded-full font-semibold ${severityStyles(selectedHotspot.severity).badge}`}>
                    {severityStyles(selectedHotspot.severity).label}
                  </span>
                  <span className="font-mono-num text-[#0F3460] font-semibold">
                    {selectedHotspot.measurement}
                  </span>
                </div>
                <h5 className="text-sm font-bold text-[#1E2229] mt-1.5">
                  {pickText(selectedHotspot.title, lang)}
                </h5>
                <p className="text-xs sm:text-sm text-[#1E2229]/85 mt-1 leading-relaxed">
                  {pickText(selectedHotspot.note, lang)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              aria-label="Close"
              className="btn-press min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg bg-[#0F3460] text-white hover:bg-[#0F3460]/90 shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="px-4 py-3 bg-[#F5EFE6] border-t border-[#0F3460]/20 text-xs text-[#1E2229]/80">
          Select any numbered landmark pin above to view clinical specifications.
        </div>
      )}

      <AnatomyInspectorModal
        open={fullScreenOpen}
        onClose={() => setFullScreenOpen(false)}
        title={{
          ar: 'CBCT & Surgical Anatomy High-Res Inspector',
          en: 'CBCT & Surgical Anatomy High-Res Inspector',
        }}
        imageUrl={imageUrl || CLINICAL_ASSETS.cbctMandible}
        hotspots={hotspots}
        lang={lang}
      />
    </div>
  );
};
