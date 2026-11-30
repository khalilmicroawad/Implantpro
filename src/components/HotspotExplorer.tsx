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
        pin: 'bg-rose-500 text-white border-white',
        badge: 'text-rose-300',
        icon: <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />,
        label: lang === 'ar' ? 'منطقة حرجة (Critical)' : 'Critical Zone',
      };
    }
    if (severity === 'safe') {
      return {
        pin: 'bg-[#FBB836] text-[#1D2733] border-white',
        badge: 'text-[#FBB836]',
        icon: <CheckCircle2 className="w-4 h-4 text-[#FBB836] shrink-0" />,
        label: lang === 'ar' ? 'معيار أمان (Safe Spec)' : 'Safe Spec',
      };
    }
    return {
      pin: 'bg-[#FBB836] text-[#1D2733] border-white',
      badge: 'text-[#FBB836]',
      icon: <Info className="w-4 h-4 text-[#FBB836] shrink-0" />,
      label: lang === 'ar' ? 'انتباه سريري (Caution)' : 'Clinical Caution',
    };
  };

  return (
    <div className="bg-[#0A4366] border border-white/15 rounded-xl overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-white/15">
        <div className="min-w-0">
          <h4 className="text-sm font-semibold text-white">
            {lang === 'ar' ? 'مستكشف المعالم التشريحية والتصوير المقطعي (CBCT)' : 'Interactive CBCT & Anatomy Hotspot Explorer'}
          </h4>
          <p className="text-xs text-white/75">
            {lang === 'ar' ? 'انقر على الدبابيس المرقمة لعرض القياسات المليمترية' : 'Tap numbered pins to inspect anatomical notes and safety margins'}
          </p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={cycleZoom}
            className="btn-press min-h-[38px] inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#1D2733] border border-white/15 text-xs font-medium text-white hover:border-[#FBB836] whitespace-nowrap"
          >
            {zoom === 1 ? <ZoomIn className="w-4 h-4 text-[#FBB836]" /> : <ZoomOut className="w-4 h-4 text-[#FBB836]" />}
            <span className="font-mono-num">{zoom}x</span>
          </button>
          <button
            type="button"
            onClick={() => setFullScreenOpen(true)}
            aria-label={lang === 'ar' ? 'عرض بملء الشاشة مع التحريك والتكبير' : 'Full-Screen Pan & Zoom'}
            className="btn-press min-h-[38px] inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#1D2733] border border-white/15 text-xs font-medium text-[#FBB836] hover:border-[#FBB836] whitespace-nowrap"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{lang === 'ar' ? 'ملء الشاشة' : 'Expand'}</span>
          </button>
        </div>
      </div>

      {/* Interactive Image Canvas */}
      <div className="relative overflow-auto bg-[#1D2733] max-h-[420px]">
        <div
          className="relative mx-auto transition-transform duration-150 origin-center"
          style={{
            width: zoom === 1 ? '100%' : `${zoom * 100}%`,
            maxWidth: zoom === 1 ? '760px' : 'none',
          }}
        >
          <img
            src={imageUrl || CLINICAL_ASSETS.cbctMandible}
            alt={lang === 'ar' ? 'مقطع تشريحي تفاعلي CBCT' : 'Interactive CBCT Clinical Diagram'}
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
                  active ? 'ring-4 ring-[#FBB836]/60 scale-110' : ''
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
        <div className="p-4 bg-[#1D2733] border-t border-white/15">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              {severityStyles(selectedHotspot.severity).icon}
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className={`font-semibold ${severityStyles(selectedHotspot.severity).badge}`}>
                    {severityStyles(selectedHotspot.severity).label}
                  </span>
                  <span aria-hidden="true" className="text-white/40">·</span>
                  <span className="font-mono-num text-white font-medium">
                    {selectedHotspot.measurement}
                  </span>
                </div>
                <h5 className="text-sm font-semibold text-white mt-1">
                  {pickText(selectedHotspot.title, lang)}
                </h5>
                <p className="text-xs sm:text-sm text-white/80 mt-1 leading-relaxed">
                  {pickText(selectedHotspot.note, lang)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              aria-label={lang === 'ar' ? 'إغلاق' : 'Close'}
              className="btn-press min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg bg-[#0A4366] border border-white/15 text-white/75 hover:text-white shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="px-4 py-3 bg-[#1D2733] border-t border-white/15 text-xs text-white/75">
          {lang === 'ar'
            ? 'اختر أي رقم على الصورة لعرض الملاحظات التشريحية والقياسات.'
            : 'Select any numbered landmark pin above to view clinical specifications.'}
        </div>
      )}

      <AnatomyInspectorModal
        open={fullScreenOpen}
        onClose={() => setFullScreenOpen(false)}
        title={{
          ar: 'مستكشف المعالم التشريحية والتصوير المقطعي (CBCT)',
          en: 'CBCT & Surgical Anatomy High-Res Inspector',
        }}
        imageUrl={imageUrl || CLINICAL_ASSETS.cbctMandible}
        hotspots={hotspots}
        lang={lang}
      />
    </div>
  );
};
