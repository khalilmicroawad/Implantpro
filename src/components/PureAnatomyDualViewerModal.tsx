import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  Gamepad2,
  Move,
  RotateCcw,
  Trophy,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { AnatomyDiagram, AnatomyLabelPin, Lang } from '../types/implant';
import { PureAnatomyImage } from './PureAnatomyImage';

interface PureAnatomyDualViewerModalProps {
  diagram: AnatomyDiagram | null;
  onClose: () => void;
  lang: Lang;
}

type ViewerMode = 'study' | 'game';

const MIN_ZOOM = 1;
const MAX_ZOOM = 3.5;

function shufflePins(pins: AnatomyLabelPin[]): AnatomyLabelPin[] {
  const copy = [...pins];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getTouchDistance(touches: React.TouchList): number {
  const dx = touches[0].clientX - touches[1].clientX;
  const dy = touches[0].clientY - touches[1].clientY;
  return Math.hypot(dx, dy);
}

export const PureAnatomyDualViewerModal: React.FC<PureAnatomyDualViewerModalProps> = ({
  diagram,
  onClose,
  lang,
}) => {
  const [mode, setMode] = useState<ViewerMode>('study');
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [draggingCanvas, setDraggingCanvas] = useState(false);

  // Study Mode optional highlight pin (null by default so original diagram stays untouched)
  const [activeStudyPinId, setActiveStudyPinId] = useState<string | null>(null);

  // Pin & Drag Game Mode state
  const [shuffledTray, setShuffledTray] = useState<AnatomyLabelPin[]>([]);
  const [matchedIds, setMatchedIds] = useState<Record<string, boolean>>({});
  const [selectedPillId, setSelectedPillId] = useState<string | null>(null);
  const [selectedBoxId, setSelectedBoxId] = useState<string | null>(null);
  const [draggedPillId, setDraggedPillId] = useState<string | null>(null);
  const [dragOverBoxId, setDragOverBoxId] = useState<string | null>(null);
  const [wrongFlashBoxId, setWrongFlashBoxId] = useState<string | null>(null);
  const [inspectedMatchedId, setInspectedMatchedId] = useState<string | null>(null);

  const dragOrigin = useRef<{ clientX: number; clientY: number; panX: number; panY: number } | null>(
    null
  );
  const pinchState = useRef<{ startDist: number; startZoom: number } | null>(null);

  const labels = useMemo(() => diagram?.labels ?? [], [diagram]);

  const initGame = (pins: AnatomyLabelPin[]) => {
    setShuffledTray(shufflePins(pins));
    setMatchedIds({});
    setSelectedPillId(null);
    setSelectedBoxId(null);
    setDraggedPillId(null);
    setDragOverBoxId(null);
    setWrongFlashBoxId(null);
    setInspectedMatchedId(null);
  };

  useEffect(() => {
    if (!diagram) return;
    setMode('study');
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setActiveStudyPinId(null);
    initGame(diagram.labels);
  }, [diagram]);

  useEffect(() => {
    if (!diagram) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [diagram, onClose]);

  if (!diagram) return null;

  const matchedCount = Object.values(matchedIds).filter(Boolean).length;
  const totalLabels = labels.length;
  const gameCompleted = totalLabels > 0 && matchedCount === totalLabels;

  const remainingTrayPills = shuffledTray.filter((p) => !matchedIds[p.id]);
  const activeStudyPin = labels.find((l) => l.id === activeStudyPinId) ?? null;
  const inspectedMatchedPin = labels.find((l) => l.id === inspectedMatchedId) ?? null;

  const attemptMatch = (pillId: string, boxId: string) => {
    if (matchedIds[boxId]) return;
    if (pillId === boxId) {
      setMatchedIds((prev) => ({ ...prev, [boxId]: true }));
      setInspectedMatchedId(boxId);
      setSelectedPillId(null);
      setSelectedBoxId(null);
      setDraggedPillId(null);
      setDragOverBoxId(null);
    } else {
      setWrongFlashBoxId(boxId);
      setSelectedPillId(null);
      setSelectedBoxId(null);
      setDraggedPillId(null);
      setDragOverBoxId(null);
      window.setTimeout(() => {
        setWrongFlashBoxId((curr) => (curr === boxId ? null : curr));
      }, 650);
    }
  };

  const handleTrayPillTap = (pillId: string) => {
    if (selectedBoxId) {
      attemptMatch(pillId, selectedBoxId);
      return;
    }
    setSelectedPillId((prev) => (prev === pillId ? null : pillId));
  };

  const handleDropZoneTap = (boxId: string) => {
    if (matchedIds[boxId]) {
      setInspectedMatchedId((prev) => (prev === boxId ? null : boxId));
      return;
    }
    if (selectedPillId) {
      attemptMatch(selectedPillId, boxId);
      return;
    }
    setSelectedBoxId((prev) => (prev === boxId ? null : boxId));
  };

  const applyZoom = (nextZoom: number) => {
    const clamped = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Number(nextZoom.toFixed(2))));
    setZoom(clamped);
    if (clamped <= 1.02) {
      setZoom(1);
      setPan({ x: 0, y: 0 });
    }
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
      pinchState.current = {
        startDist: getTouchDistance(e.touches),
        startZoom: zoom,
      };
      setDraggingCanvas(false);
      dragOrigin.current = null;
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && pinchState.current) {
      const dist = getTouchDistance(e.touches);
      if (pinchState.current.startDist > 0) {
        const scaleRatio = dist / pinchState.current.startDist;
        applyZoom(pinchState.current.startZoom * scaleRatio);
      }
    }
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length < 2) {
      pinchState.current = null;
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (e.ctrlKey || Math.abs(e.deltaY) > 0) {
      const delta = e.deltaY < 0 ? 0.25 : -0.25;
      applyZoom(zoom + delta);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    if (pinchState.current) return;
    if (zoom <= 1) return;
    dragOrigin.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
    setDraggingCanvas(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pinchState.current) return;
    if (!draggingCanvas || !dragOrigin.current) return;
    const dx = e.clientX - dragOrigin.current.clientX;
    const dy = e.clientY - dragOrigin.current.clientY;
    const maxOffset = (zoom - 1) * 280;
    setPan({
      x: Math.max(-maxOffset, Math.min(maxOffset, dragOrigin.current.panX + dx)),
      y: Math.max(-maxOffset, Math.min(maxOffset, dragOrigin.current.panY + dy)),
    });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingCanvas) return;
    setDraggingCanvas(false);
    dragOrigin.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
  };

  const switchMode = (nextMode: ViewerMode) => {
    setMode(nextMode);
    if (nextMode === 'game') {
      initGame(labels);
    } else {
      setActiveStudyPinId(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0F172A] flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'ar' ? diagram.title_ar : diagram.title_en}
    >
      {/* Top Dual-Mode Header */}
      <header className="shrink-0 bg-[#1E293B] border-b border-[#334155] px-3 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
        <div className="min-w-0">
          <h2 className="text-sm sm:text-base font-bold text-white truncate">
            {diagram.title_ar}
          </h2>
          <div className="text-[11px] text-slate-400 truncate">
            {diagram.title_en}
          </div>
        </div>

        {/* Mode Toggle Switch + Game Score */}
        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex items-center p-1 bg-[#0F172A] border border-[#334155] rounded-xl"
            role="tablist"
            aria-label={lang === 'ar' ? 'وضع العرض' : 'Viewer Mode'}
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'study'}
              onClick={() => switchMode('study')}
              className={`btn-press min-h-[34px] px-3 py-1 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap ${
                mode === 'study'
                  ? 'bg-[#38BDF8] text-[#0F172A]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'وضع الدراسة 📖' : 'Study Mode 📖'}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'game'}
              onClick={() => switchMode('game')}
              className={`btn-press min-h-[34px] px-3 py-1 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap ${
                mode === 'game'
                  ? 'bg-[#10B981] text-[#0F172A]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Gamepad2 className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'Pin & Drag 🎮' : 'Pin & Drag Mode 🎮'}</span>
            </button>
          </div>

          {mode === 'game' && (
            <div className="flex items-center gap-1.5">
              <div
                className={`min-h-[36px] px-3 rounded-lg border font-mono-num text-xs font-bold inline-flex items-center gap-1.5 ${
                  gameCompleted
                    ? 'bg-[#10B981]/20 border-[#10B981] text-[#10B981]'
                    : 'bg-[#0F172A] border-[#334155] text-white'
                }`}
              >
                <Trophy className="w-3.5 h-3.5 text-[#10B981]" />
                <span>
                  {matchedCount} / {totalLabels}
                </span>
              </div>
              <button
                type="button"
                onClick={() => initGame(labels)}
                title={lang === 'ar' ? 'إعادة اللعبة' : 'Restart Game'}
                className="btn-press min-h-[36px] px-2.5 rounded-lg bg-[#0F172A] border border-[#334155] text-xs font-semibold text-slate-200 hover:border-[#38BDF8] inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{lang === 'ar' ? 'إعادة' : 'Reset'}</span>
              </button>
            </div>
          )}
        </div>

        {/* Zoom + Close Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => applyZoom(zoom - 0.5)}
            disabled={zoom <= MIN_ZOOM}
            aria-label={lang === 'ar' ? 'تصغير' : 'Zoom Out'}
            className="btn-press min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg bg-[#0F172A] border border-[#334155] text-slate-200 hover:border-[#38BDF8] disabled:opacity-40"
          >
            <ZoomOut className="w-4 h-4" />
          </button>

          <span className="font-mono-num text-xs font-bold text-[#38BDF8] px-1 min-w-[44px] text-center">
            {zoom.toFixed(1).replace(/\.0$/, '')}x
          </span>

          <button
            type="button"
            onClick={() => applyZoom(zoom + 0.5)}
            disabled={zoom >= MAX_ZOOM}
            aria-label={lang === 'ar' ? 'تكبير' : 'Zoom In'}
            className="btn-press min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg bg-[#0F172A] border border-[#334155] text-slate-200 hover:border-[#38BDF8] disabled:opacity-40"
          >
            <ZoomIn className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => applyZoom(1)}
            aria-label={lang === 'ar' ? 'إعادة ضبط التكبير' : 'Reset Zoom'}
            className="btn-press min-h-[36px] px-2.5 rounded-lg bg-[#0F172A] border border-[#334155] text-xs font-semibold text-slate-300 hover:border-[#38BDF8] hidden sm:inline-flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'ar' ? 'إغلاق العارض' : 'Close Viewer'}
            className="btn-press min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg bg-[#0F172A] border border-[#334155] text-slate-200 hover:border-[#EF4444] hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Pinch/Pan & Zoom Anatomical Canvas */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onWheel={handleWheel}
        className={`flex-1 min-h-0 relative bg-[#0B1120] overflow-hidden flex items-center justify-center p-4 sm:p-6 touch-none select-none ${
          zoom > 1 ? (draggingCanvas ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-default'
        }`}
      >
        {/* Instruction Pill */}
        <div className="absolute top-3 start-3 z-20 px-2.5 py-1 rounded-md bg-[#1E293B] border border-[#334155] text-[11px] text-slate-300 inline-flex items-center gap-1.5 pointer-events-none">
          <Move className="w-3.5 h-3.5 text-[#38BDF8]" />
          <span>
            {mode === 'study'
              ? lang === 'ar'
                ? 'الصورة الأصلية النظيفة · انقر أي معلم أو بطاقة للتمييز'
                : 'Clean original diagram · Tap any region or chip to highlight'
              : lang === 'ar'
                ? 'اسحب التسمية إلى الصندوق الداكن أو انقر التسمية ثم الصندوق'
                : 'Drag a label chip onto a dashed mask box, or tap chip then tap box'}
          </span>
        </div>

        {/* Transformed Image + Smart Text-Mask Drop Zones (percentage coordinates 0-100 relative to image) */}
        <div
          className="relative inline-block max-w-full max-h-full transition-transform duration-150 ease-out"
          style={{
            transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
            transformOrigin: 'center center',
          }}
        >
          <PureAnatomyImage
            slug={diagram.slug}
            mode="highres"
            alt={lang === 'ar' ? diagram.title_ar : diagram.title_en}
            className="max-h-[56dvh] sm:max-h-[66dvh] w-auto max-w-full object-contain block rounded-lg border border-[#334155]/60 select-none"
          />

          {/* STUDY MODE: Clean untouched diagram with optional interactive highlight regions on tap */}
          {mode === 'study' &&
            labels.map((pin) => {
              const boxW = pin.width ?? 18;
              const boxH = pin.height ?? 7;
              const isHighlighted = activeStudyPinId === pin.id;

              return (
                <button
                  key={`study-region-${pin.id}`}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveStudyPinId((prev) => (prev === pin.id ? null : pin.id));
                  }}
                  aria-label={`${pin.label_en} (${pin.label_ar})`}
                  style={{
                    left: `${pin.box_x}%`,
                    top: `${pin.box_y}%`,
                    width: `${boxW}%`,
                    height: `${boxH}%`,
                  }}
                  className={`absolute z-20 rounded-md transition-colors focus:outline-none ${
                    isHighlighted
                      ? 'border-2 border-[#38BDF8] bg-[#38BDF8]/15 ring-2 ring-[#38BDF8]/40'
                      : 'border border-transparent hover:border-[#38BDF8]/50 bg-transparent'
                  }`}
                />
              );
            })}

          {/* PIN & DRAG GAME MODE: Solid dark-slate mask boxes covering printed labels */}
          {mode === 'game' &&
            labels.map((pin, idx) => {
              const boxW = pin.width ?? 18;
              const boxH = pin.height ?? 7;
              const isMatched = !!matchedIds[pin.id];
              const isWrong = wrongFlashBoxId === pin.id;
              const isBoxSelected = selectedBoxId === pin.id;
              const isDragOver = dragOverBoxId === pin.id;

              if (isMatched) {
                return (
                  <button
                    key={`mask-matched-${pin.id}`}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDropZoneTap(pin.id);
                    }}
                    title={`${pin.label_ar} · ${pin.label_en}`}
                    style={{
                      left: `${pin.box_x}%`,
                      top: `${pin.box_y}%`,
                      width: `${boxW}%`,
                      height: `${boxH}%`,
                    }}
                    className="absolute z-20 rounded-md bg-[#10B981] border-2 border-emerald-200 px-1 flex flex-col items-center justify-center text-center overflow-hidden shadow-md"
                  >
                    <span className="text-[9px] sm:text-[11px] font-bold text-[#0F172A] leading-tight line-clamp-1 w-full">
                      {lang === 'ar' ? pin.label_ar : pin.label_en}
                    </span>
                    <span className="hidden sm:block text-[8px] sm:text-[9px] font-semibold text-[#064E3B] leading-tight line-clamp-1 w-full">
                      {lang === 'ar' ? pin.label_en : pin.label_ar}
                    </span>
                  </button>
                );
              }

              return (
                <button
                  key={`mask-zone-${pin.id}`}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDropZoneTap(pin.id);
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOverBoxId(pin.id);
                  }}
                  onDragLeave={() => {
                    setDragOverBoxId((curr) => (curr === pin.id ? null : curr));
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    const droppedId = e.dataTransfer.getData('text/plain') || draggedPillId;
                    if (droppedId) {
                      attemptMatch(droppedId, pin.id);
                    }
                    setDragOverBoxId(null);
                  }}
                  aria-label={`Drop Zone ${idx + 1}`}
                  style={{
                    left: `${pin.box_x}%`,
                    top: `${pin.box_y}%`,
                    width: `${boxW}%`,
                    height: `${boxH}%`,
                  }}
                  className={`absolute z-20 rounded-md border-2 border-dashed flex items-center justify-center transition-colors shadow-md overflow-hidden ${
                    isWrong
                      ? 'bg-[#EF4444] border-red-200 text-white'
                      : isDragOver || isBoxSelected
                        ? 'bg-[#1E293B] border-[#38BDF8] text-[#38BDF8] ring-2 ring-[#38BDF8]/50'
                        : 'bg-[#1E293B] border-[#38BDF8]/85 text-[#38BDF8] hover:border-white'
                  }`}
                >
                  <span className="font-mono-num text-[10px] sm:text-xs font-bold leading-none select-none">
                    {isWrong ? '✕' : `#${idx + 1}`}
                  </span>
                </button>
              );
            })}
        </div>
      </div>

      {/* Bottom Bar: Study Reference Chips OR Pin & Drag Tray */}
      <footer className="shrink-0 bg-[#1E293B] border-t border-[#334155] px-4 sm:px-6 py-3">
        {mode === 'study' ? (
          <div className="max-w-6xl mx-auto space-y-2">
            {activeStudyPin ? (
              <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-[#334155]">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-semibold text-[#38BDF8]">
                    {lang === 'ar' ? 'المعلم المحدد:' : 'Highlighted:'}
                  </span>
                  <span className="text-xs sm:text-sm font-bold text-white">
                    {activeStudyPin.label_ar}
                  </span>
                  <span aria-hidden="true" className="text-slate-500">·</span>
                  <span className="text-xs font-medium text-slate-300">
                    {activeStudyPin.label_en}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveStudyPinId(null)}
                  className="text-[11px] text-slate-400 hover:text-white"
                >
                  {lang === 'ar' ? 'إلغاء التمييز' : 'Clear highlight'}
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>
                  {labels.length > 0
                    ? lang === 'ar'
                      ? 'انقر على أي تسمية أدناه لتمييز موقعها على اللوحة النظيفة:'
                      : 'Tap any label chip below to highlight its location on the untouched diagram:'
                    : lang === 'ar'
                      ? 'لا توجد تسميات مضافة لهذه اللوحة بعد.'
                      : 'No labels defined for this diagram yet.'}
                </span>
                <span className="font-mono-num text-[#38BDF8]">
                  {labels.length} {lang === 'ar' ? 'معالم' : 'labels'}
                </span>
              </div>
            )}

            {labels.length > 0 && (
              <div className="flex flex-wrap gap-1.5 max-h-[84px] overflow-y-auto pb-0.5">
                {labels.map((pin) => {
                  const isHighlighted = activeStudyPinId === pin.id;
                  return (
                    <button
                      key={`study-chip-${pin.id}`}
                      type="button"
                      onClick={() =>
                        setActiveStudyPinId((prev) => (prev === pin.id ? null : pin.id))
                      }
                      className={`btn-press px-2.5 py-1 rounded-lg border text-start transition-colors ${
                        isHighlighted
                          ? 'bg-[#38BDF8] border-[#38BDF8] text-[#0F172A]'
                          : 'bg-[#0F172A] border-[#334155] text-slate-200 hover:border-[#38BDF8]'
                      }`}
                    >
                      <span className="text-[11px] font-bold block leading-tight">
                        {pin.label_ar}
                      </span>
                      <span
                        className={`text-[10px] block leading-tight ${
                          isHighlighted ? 'text-[#0F172A]/80 font-semibold' : 'text-slate-400'
                        }`}
                      >
                        {pin.label_en}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ) : gameCompleted ? (
          <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#064E3B]/50 border border-[#10B981] rounded-xl px-4 py-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#10B981] text-[#0F172A] flex items-center justify-center shrink-0">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <div className="text-sm font-bold text-white">
                  {lang === 'ar'
                    ? `أحسنت! أتممت جميع المعالم بنجاح (${matchedCount}/${totalLabels})`
                    : `Clinical Mastery Achieved! (${matchedCount}/${totalLabels})`}
                </div>
                <div className="text-xs text-emerald-200">
                  {lang === 'ar'
                    ? 'تم تثبيت جميع المعالم التشريحية بدقة 100%.'
                    : 'All anatomical text-mask zones matched accurately.'}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => initGame(labels)}
              className="btn-press min-h-[40px] px-4 py-2 rounded-xl bg-[#10B981] text-[#0F172A] text-xs font-bold inline-flex items-center gap-1.5 shrink-0"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{lang === 'ar' ? 'العب مجدداً' : 'Play Again'}</span>
            </button>
          </div>
        ) : totalLabels === 0 ? (
          <div className="text-xs text-slate-400 text-center">
            {lang === 'ar'
              ? 'أضف تسميات تشريحية لهذه الصورة من لوحة الإدارة لتفعيل وضع Pin & Drag.'
              : 'Add Smart Text-Mask label boxes in Admin → Anatomy Builder to play.'}
          </div>
        ) : (
          <div className="max-w-6xl mx-auto space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
              <span>
                {inspectedMatchedPin ? (
                  <span className="text-[#10B981] font-bold">
                    ✓ {inspectedMatchedPin.label_ar} · {inspectedMatchedPin.label_en}
                  </span>
                ) : selectedPillId ? (
                  lang === 'ar'
                    ? 'الآن انقر على الصندوق الداكن المتقطع المطابق على الصورة'
                    : 'Now tap the matching dark mask box on the diagram'
                ) : selectedBoxId ? (
                  lang === 'ar'
                    ? 'الآن انقر على التسمية المطابقة من الشريط أدناه'
                    : 'Now tap the matching label chip below'
                ) : lang === 'ar' ? (
                  'اسحب البطاقة إلى الصندوق الداكن، أو انقر البطاقة ثم الصندوق:'
                ) : (
                  'Drag a chip onto a mask box, or tap chip then tap mask box:'
                )}
              </span>
              <span className="font-mono-num text-[#38BDF8] font-bold">
                {remainingTrayPills.length} {lang === 'ar' ? 'متبقية' : 'left'}
              </span>
            </div>

            <div className="flex flex-wrap gap-2 max-h-[116px] overflow-y-auto pb-1">
              {remainingTrayPills.map((pill) => {
                const isSelected = selectedPillId === pill.id;
                return (
                  <button
                    key={`pill-${pill.id}`}
                    type="button"
                    draggable
                    onDragStart={(e) => {
                      setDraggedPillId(pill.id);
                      e.dataTransfer.setData('text/plain', pill.id);
                    }}
                    onDragEnd={() => {
                      setDraggedPillId(null);
                      setDragOverBoxId(null);
                    }}
                    onClick={() => handleTrayPillTap(pill.id)}
                    className={`btn-press min-h-[38px] px-3 py-1.5 rounded-xl border text-start cursor-grab active:cursor-grabbing transition-colors ${
                      isSelected
                        ? 'bg-[#38BDF8] border-[#38BDF8] text-[#0F172A]'
                        : 'bg-[#0F172A] border-[#334155] text-white hover:border-[#38BDF8]'
                    }`}
                  >
                    <span className="text-xs font-bold block leading-tight">
                      {pill.label_ar}
                    </span>
                    <span
                      className={`text-[10px] block leading-tight mt-0.5 ${
                        isSelected ? 'text-[#0F172A]/80 font-semibold' : 'text-[#38BDF8]'
                      }`}
                    >
                      {pill.label_en}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </footer>
    </div>
  );
};
