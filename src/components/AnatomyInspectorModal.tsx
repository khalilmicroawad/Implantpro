import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  Move,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { CLINICAL_ASSETS } from '../data/seedData';
import type { AnatomySystem, Lang, LessonHotspot, LocalizedText } from '../types/implant';
import { pickText } from '../types/implant';

interface AnatomyInspectorModalProps {
  open: boolean;
  onClose: () => void;
  title: LocalizedText;
  subtitle?: LocalizedText;
  system?: AnatomySystem;
  safetyMetric?: string;
  clinicalNotes?: LocalizedText;
  irrigationNotes?: LocalizedText;
  imageUrl: string;
  hotspots: LessonHotspot[];
  lang: Lang;
}

const ZOOM_LEVELS = [1, 1.5, 2.2, 3] as const;

export const AnatomyInspectorModal: React.FC<AnatomyInspectorModalProps> = ({
  open,
  onClose,
  title,
  subtitle,
  system,
  safetyMetric,
  clinicalNotes,
  irrigationNotes,
  imageUrl,
  hotspots,
  lang,
}) => {
  const [zoomIdx, setZoomIdx] = useState(0);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [selectedPinId, setSelectedPinId] = useState<string | null>(hotspots[0]?.id ?? null);

  const dragOrigin = useRef<{ clientX: number; clientY: number; panX: number; panY: number } | null>(null);
  const didMove = useRef(false);

  const zoom = ZOOM_LEVELS[zoomIdx];

  useEffect(() => {
    if (!open) return;
    setZoomIdx(0);
    setPan({ x: 0, y: 0 });
    setSelectedPinId(hotspots[0]?.id ?? null);
  }, [open, imageUrl, hotspots]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const activePin = hotspots.find((h) => h.id === selectedPinId) ?? hotspots[0] ?? null;

  const handleZoomIn = () => {
    setZoomIdx((i) => Math.min(ZOOM_LEVELS.length - 1, i + 1));
  };

  const handleZoomOut = () => {
    setZoomIdx((i) => {
      const next = Math.max(0, i - 1);
      if (next === 0) setPan({ x: 0, y: 0 });
      return next;
    });
  };

  const handleResetView = () => {
    setZoomIdx(0);
    setPan({ x: 0, y: 0 });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    if (zoom === 1) return;
    dragOrigin.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
    didMove.current = false;
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || !dragOrigin.current) return;
    const dx = e.clientX - dragOrigin.current.clientX;
    const dy = e.clientY - dragOrigin.current.clientY;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
      didMove.current = true;
    }
    const maxOffset = (zoom - 1) * 260;
    setPan({
      x: Math.max(-maxOffset, Math.min(maxOffset, dragOrigin.current.panX + dx)),
      y: Math.max(-maxOffset, Math.min(maxOffset, dragOrigin.current.panY + dy)),
    });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragging) {
      setDragging(false);
      dragOrigin.current = null;
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture already released
      }
    }
  };

  const systemLabel =
    system === 'bones'
      ? 'Osteology / Bones'
      : system === 'muscles'
        ? 'Myology / Muscles'
        : system === 'neurovascular'
          ? 'Vessels & Nerves'
          : 'High-Resolution Anatomy Inspector';

  const severityConfig = (severity: LessonHotspot['severity']) => {
    if (severity === 'critical') {
      return {
        pin: 'bg-[#DC2626] text-white border-white',
        text: 'text-[#991B1B]',
        icon: <AlertTriangle className="w-4 h-4 text-[#DC2626] shrink-0" />,
        label: 'Critical Structure',
      };
    }
    if (severity === 'safe') {
      return {
        pin: 'bg-[#059669] text-white border-white',
        text: 'text-[#065F46]',
        icon: <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0" />,
        label: 'Safe Reference',
      };
    }
    return {
      pin: 'bg-[#D97706] text-white border-white',
      text: 'text-[#92400E]',
      icon: <Info className="w-4 h-4 text-[#D97706] shrink-0" />,
      label: 'Clinical Caution',
    };
  };

  return (
    <div
      dir="ltr"
      className="fixed inset-0 z-50 bg-[#1E2229] flex flex-col text-left"
      role="dialog"
      aria-modal="true"
      aria-label={pickText(title, 'en')}
    >
      {/* Top Toolbar */}
      <div className="shrink-0 bg-[#0F3460] border-b border-[#F5EFE6]/15 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 text-white">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#DBEAFE] font-semibold">
            <span>{systemLabel}</span>
            {safetyMetric && (
              <>
                <span aria-hidden="true" className="text-white/40">·</span>
                <span className="font-mono-num text-white">{safetyMetric}</span>
              </>
            )}
          </div>
          <h2 className="text-sm sm:text-base font-bold text-white truncate">
            {pickText(title, 'en')}
          </h2>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={handleZoomOut}
            disabled={zoomIdx === 0}
            aria-label="Zoom Out"
            className="btn-press min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg bg-[#1E2229] border border-[#F5EFE6]/15 text-white hover:border-[#F5EFE6]/50 disabled:opacity-40"
          >
            <ZoomOut className="w-4 h-4" />
          </button>

          <span className="font-mono-num text-xs font-bold text-[#DBEAFE] px-2 min-w-[46px] text-center">
            {zoom}x
          </span>

          <button
            type="button"
            onClick={handleZoomIn}
            disabled={zoomIdx === ZOOM_LEVELS.length - 1}
            aria-label="Zoom In"
            className="btn-press min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg bg-[#1E2229] border border-[#F5EFE6]/15 text-white hover:border-[#F5EFE6]/50 disabled:opacity-40"
          >
            <ZoomIn className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleResetView}
            aria-label="Reset View"
            className="btn-press min-h-[38px] px-2.5 flex items-center gap-1 rounded-lg bg-[#1E2229] border border-[#F5EFE6]/15 text-xs font-medium text-white/90 hover:border-[#F5EFE6]/50"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Inspector"
            className="btn-press min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg bg-[#1E2229] border border-[#F5EFE6]/15 text-white hover:border-[#F5EFE6]/50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Split Canvas + Clinical Specification Sidebar */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12">
        {/* Pan & Zoom Interactive Image Canvas */}
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className={`lg:col-span-8 relative bg-[#1E2229] overflow-hidden flex items-center justify-center touch-none select-none min-h-[280px] ${
            zoom > 1 ? (dragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-default'
          }`}
        >
          {/* Pan hint */}
          <div className="absolute top-3 start-3 z-10 px-2.5 py-1 rounded-md bg-[#0F3460] border border-[#F5EFE6]/20 text-[11px] text-white inline-flex items-center gap-1.5 pointer-events-none">
            <Move className="w-3.5 h-3.5 text-[#DBEAFE]" />
            <span>
              {zoom > 1
                ? 'Drag to Pan · Tap numbered pins'
                : 'Zoom (+) to pan · Tap numbered pins'}
            </span>
          </div>

          <div
            className="relative max-w-full max-h-full transition-transform duration-150 ease-out"
            style={{
              transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
              transformOrigin: 'center center',
            }}
          >
            <img
              src={imageUrl || CLINICAL_ASSETS.cbctMandible}
              alt={pickText(title, 'en')}
              draggable={false}
              referrerPolicy="no-referrer"
              className="max-h-[62dvh] lg:max-h-[82dvh] w-auto max-w-full object-contain block select-none"
            />

            {hotspots.map((spot, idx) => {
              const isSelected = activePin?.id === spot.id;
              const cfg = severityConfig(spot.severity);
              return (
                <button
                  key={spot.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedPinId(spot.id);
                  }}
                  style={{
                    left: `${spot.x_percent}%`,
                    top: `${spot.y_percent}%`,
                    transform: `translate(-50%, -50%) scale(${1 / Math.sqrt(zoom)})`,
                  }}
                  aria-label={pickText(spot.title, 'en')}
                  className={`btn-press absolute w-8 h-8 rounded-full border-2 font-mono-num text-xs font-bold flex items-center justify-center shadow-md ${cfg.pin} ${
                    isSelected ? 'ring-4 ring-[#0F3460]/70' : ''
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </div>

        {/* Clinical Spec Panel */}
        <aside className="lg:col-span-4 bg-[#F5EFE6] border-t lg:border-t-0 lg:border-s border-[#0F3460]/20 p-4 sm:p-5 overflow-y-auto space-y-4 text-[#1E2229]">
          {subtitle && (
            <p className="text-xs sm:text-sm text-[#1E2229]/80 leading-relaxed">
              {pickText(subtitle, 'en')}
            </p>
          )}

          {/* Hotspot Pin Selector List */}
          {hotspots.length > 0 && (
            <div className="space-y-2.5">
              <div className="text-xs font-bold text-[#0F3460]">
                {`Interactive Anatomical Pins (${hotspots.length})`}
              </div>

              <div className="flex flex-wrap gap-1.5">
                {hotspots.map((spot, idx) => {
                  const active = activePin?.id === spot.id;
                  return (
                    <button
                      key={spot.id}
                      type="button"
                      onClick={() => setSelectedPinId(spot.id)}
                      className={`btn-press min-h-[34px] px-2.5 py-1 rounded-lg border text-xs font-mono-num font-bold flex items-center gap-1.5 transition-colors ${
                        active
                          ? 'bg-[#0F3460] border-[#0F3460] text-white'
                          : 'bg-white border-[#0F3460]/20 text-[#1E2229] hover:border-[#0F3460]'
                      }`}
                    >
                      <span>#{idx + 1}</span>
                      <span className="font-sans truncate max-w-[140px]">
                        {pickText(spot.title, 'en')}
                      </span>
                    </button>
                  );
                })}
              </div>

              {activePin && (
                <div className="bg-white border border-[#0F3460]/20 rounded-xl p-4 space-y-2">
                  <div className="flex items-start gap-2">
                    {severityConfig(activePin.severity).icon}
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className={`font-semibold ${severityConfig(activePin.severity).text}`}>
                          {severityConfig(activePin.severity).label}
                        </span>
                        <span aria-hidden="true" className="text-[#1E2229]/30">·</span>
                        <span className="font-mono-num text-[#0F3460] font-semibold">
                          {activePin.measurement}
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-[#1E2229] mt-1">
                        {pickText(activePin.title, 'en')}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#1E2229]/85 mt-1.5 leading-relaxed">
                        {pickText(activePin.note, 'en')}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* General Clinical & Surgical Safety Specs */}
          {(irrigationNotes || clinicalNotes) && (
            <div className="space-y-3 pt-2 border-t border-[#0F3460]/20">
              {irrigationNotes && (
                <div className="bg-white border border-[#0F3460]/20 rounded-xl p-3.5">
                  <div className="text-[11px] font-bold text-[#0F3460] mb-1">
                    Surgical Safety Rule
                  </div>
                  <p className="text-xs sm:text-sm text-[#1E2229]/85 leading-relaxed">
                    {pickText(irrigationNotes, 'en')}
                  </p>
                </div>
              )}
              {clinicalNotes && (
                <div className="bg-white border border-[#0F3460]/20 rounded-xl p-3.5">
                  <div className="text-[11px] font-bold text-[#0F3460] mb-1">
                    Implant Clinical Application
                  </div>
                  <p className="text-xs sm:text-sm text-[#1E2229]/85 leading-relaxed">
                    {pickText(clinicalNotes, 'en')}
                  </p>
                </div>
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
