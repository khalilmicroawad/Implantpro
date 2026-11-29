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

  // Study Mode selection
  const [activeStudyPinId, setActiveStudyPinId] = useState<string | null>(null);

  // Game Mode state
  const [shuffledTray, setShuffledTray] = useState<AnatomyLabelPin[]>([]);
  const [matchedIds, setMatchedIds] = useState<Record<string, boolean>>({});
  const [selectedPillId, setSelectedPillId] = useState<string | null>(null);
  const [selectedBoxId, setSelectedBoxId] = useState<string | null>(null);
  const [draggedPillId, setDraggedPillId] = useState<string | null>(null);
  const [dragOverBoxId, setDragOverBoxId] = useState<string | null>(null);
  const [wrongFlashBoxId, setWrongFlashBoxId] = useState<string | null>(null);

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
  };

  useEffect(() => {
    if (!diagram) return;
    setMode('study');
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setActiveStudyPinId(diagram.labels[0]?.id ?? null);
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

  const attemptMatch = (pillId: string, boxId: string) => {
    if (matchedIds[boxId]) return;
    if (pillId === boxId) {
      setMatchedIds((prev) => ({ ...prev, [boxId]: true }));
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
    if (matchedIds[boxId]) return;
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
              <span>{lang === 'ar' ? 'وضع اللعبة التفاعلية 🎮' : 'Interactive Game 🎮'}</span>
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
        {/* Instruction Bar */}
        <div className="absolute top-3 start-3 z-20 px-2.5 py-1 rounded-md bg-[#1E293B] border border-[#334155] text-[11px] text-slate-300 inline-flex items-center gap-1.5 pointer-events-none">
          <Move className="w-3.5 h-3.5 text-[#38BDF8]" />
          <span>
            {mode === 'study'
              ? zoom > 1
                ? lang === 'ar'
                  ? 'اسحب للتحريك · انقر أي تسمية لإبراز النقطة'
                  : 'Drag to pan · Tap any label to highlight target'
                : lang === 'ar'
                  ? 'انقر أي صندوق تسمية لتحديد المعلم التشريحي'
                  : 'Tap any label box to highlight its anatomical dot'
              : lang === 'ar'
                ? 'اسحب التسمية إلى الصندوق المتقطع أو انقر التسمية ثم الصندوق'
                : 'Drag a pill onto a dashed box, or tap pill then tap target box'}
          </span>
        </div>

        {/* Transformed Image + Exact Percentage SVG Leader Lines + Label Boxes */}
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
            className="max-h-[58dvh] sm:max-h-[68dvh] w-auto max-w-full object-contain block rounded-lg border border-[#334155]/60 select-none"
          />

          {/* SVG Leader Lines Overlay */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full pointer-events-none z-10"
            aria-hidden="true"
          >
            {labels.map((pin) => {
              const isStudyHighlighted = mode === 'study' && activeStudyPinId === pin.id;
              const isMatched = mode === 'game' && !!matchedIds[pin.id];
              const isWrong = mode === 'game' && wrongFlashBoxId === pin.id;
              const isTargetSelected = mode === 'game' && selectedBoxId === pin.id;

              const stroke = isWrong
                ? '#EF4444'
                : isMatched
                  ? '#10B981'
                  : isStudyHighlighted || isTargetSelected
                    ? '#38BDF8'
                    : '#94A3B8';

              return (
                <line
                  key={`line-${pin.id}`}
                  x1={pin.target_x}
                  y1={pin.target_y}
                  x2={pin.box_x}
                  y2={pin.box_y}
                  stroke={stroke}
                  strokeWidth={isStudyHighlighted || isMatched || isWrong ? 0.65 : 0.45}
                  strokeDasharray={mode === 'game' && !isMatched ? '1.2 1' : undefined}
                  strokeLinecap="round"
                />
              );
            })}
          </svg>

          {/* Anatomical Target Dots (at target_x%, target_y%) */}
          {labels.map((pin) => {
            const isStudyHighlighted = mode === 'study' && activeStudyPinId === pin.id;
            const isMatched = mode === 'game' && !!matchedIds[pin.id];
            const isWrong = mode === 'game' && wrongFlashBoxId === pin.id;
            const isTargetSelected = mode === 'game' && selectedBoxId === pin.id;

            return (
              <button
                key={`dot-${pin.id}`}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (mode === 'study') {
                    setActiveStudyPinId(pin.id);
                  } else {
                    handleDropZoneTap(pin.id);
                  }
                }}
                aria-label={pin.label_en}
                style={{
                  left: `${pin.target_x}%`,
                  top: `${pin.target_y}%`,
                  transform: `translate(-50%, -50%) scale(${1 / Math.sqrt(zoom)})`,
                }}
                className={`absolute z-20 w-3.5 h-3.5 rounded-full border-2 border-white transition-transform ${
                  isWrong
                    ? 'bg-[#EF4444] scale-125'
                    : isMatched
                      ? 'bg-[#10B981] scale-125'
                      : isStudyHighlighted || isTargetSelected
                        ? 'bg-[#38BDF8] scale-150 ring-4 ring-[#38BDF8]/40'
                        : 'bg-[#F59E0B]'
                }`}
              />
            );
          })}

          {/* Label Boxes / Drop-Zones (at box_x%, box_y%) */}
          {labels.map((pin, idx) => {
            const isStudyHighlighted = mode === 'study' && activeStudyPinId === pin.id;
            const isMatched = mode === 'game' && !!matchedIds[pin.id];
            const isWrong = mode === 'game' && wrongFlashBoxId === pin.id;
            const isBoxSelected = mode === 'game' && selectedBoxId === pin.id;
            const isDragOver = mode === 'game' && dragOverBoxId === pin.id;

            if (mode === 'study') {
              return (
                <button
                  key={`box-${pin.id}`}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveStudyPinId(pin.id);
                  }}
                  style={{
                    left: `${pin.box_x}%`,
                    top: `${pin.box_y}%`,
                    transform: `translate(-50%, -50%) scale(${1 / Math.sqrt(zoom)})`,
                  }}
                  className={`btn-press absolute z-20 px-2.5 py-1.5 rounded-lg border text-start max-w-[165px] shadow-md transition-colors ${
                    isStudyHighlighted
                      ? 'bg-[#0F172A] border-[#38BDF8] ring-2 ring-[#38BDF8]/40 text-white'
                      : 'bg-[#1E293B] border-[#334155] text-slate-100 hover:border-[#38BDF8]'
                  }`}
                >
                  <div className="text-[11px] font-bold leading-tight text-white">
                    {pin.label_ar}
                  </div>
                  <div className="text-[10px] text-[#38BDF8] leading-tight mt-0.5">
                    {pin.label_en}
                  </div>
                </button>
              );
            }

            // GAME MODE: Locked Matched Box vs Dashed Drop-Zone
            if (isMatched) {
              return (
                <div
                  key={`box-${pin.id}`}
                  style={{
                    left: `${pin.box_x}%`,
                    top: `${pin.box_y}%`,
                    transform: `translate(-50%, -50%) scale(${1 / Math.sqrt(zoom)})`,
                  }}
                  className="absolute z-20 px-2.5 py-1.5 rounded-lg bg-[#064E3B] border-2 border-[#10B981] text-start max-w-[165px] shadow-md"
                >
                  <div className="text-[11px] font-bold leading-tight text-white">
                    {pin.label_ar}
                  </div>
                  <div className="text-[10px] text-emerald-200 leading-tight mt-0.5">
                    {pin.label_en}
                  </div>
                </div>
              );
            }

            return (
              <button
                key={`box-${pin.id}`}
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
                style={{
                  left: `${pin.box_x}%`,
                  top: `${pin.box_y}%`,
                  transform: `translate(-50%, -50%) scale(${1 / Math.sqrt(zoom)})`,
                }}
                className={`btn-press absolute z-20 min-w-[84px] min-h-[34px] px-2.5 py-1 rounded-lg border-2 border-dashed text-xs font-mono-num font-bold flex items-center justify-center transition-colors shadow-md ${
                  isWrong
                    ? 'bg-[#450A0A] border-[#EF4444] text-red-200'
                    : isDragOver || isBoxSelected
                      ? 'bg-[#0F172A] border-[#38BDF8] text-[#38BDF8] ring-2 ring-[#38BDF8]/40'
                      : 'bg-[#0F172A]/90 border-slate-400 text-slate-300 hover:border-[#38BDF8]'
                }`}
              >
                {isWrong ? '✕' : `#${idx + 1} · ?`}
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Bar: Study Callout OR Game Draggable/Tappable Pill Tray */}
      <footer className="shrink-0 bg-[#1E293B] border-t border-[#334155] px-4 sm:px-6 py-3">
        {mode === 'study' ? (
          activeStudyPin ? (
            <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-semibold text-[#38BDF8]">
                  {lang === 'ar' ? 'المعلم التشريحي المحدد' : 'Highlighted Anatomical Landmark'}
                </div>
                <div className="flex flex-wrap items-center gap-2 mt-0.5">
                  <span className="text-sm sm:text-base font-bold text-white">
                    {activeStudyPin.label_ar}
                  </span>
                  <span aria-hidden="true" className="text-slate-500">·</span>
                  <span className="text-xs sm:text-sm font-medium text-slate-300">
                    {activeStudyPin.label_en}
                  </span>
                </div>
              </div>
              <div className="text-xs text-slate-400 font-mono-num">
                {labels.length} {lang === 'ar' ? 'معالم تشريحية' : 'landmarks'}
              </div>
            </div>
          ) : (
            <div className="text-xs text-slate-400 text-center">
              {lang === 'ar'
                ? 'لا توجد نقاط تسمية مضافة لهذه الصورة بعد — يمكنك إضافتها من لوحة الإدارة.'
                : 'No anatomical labels attached yet — add labels in the Admin Anatomy Builder.'}
            </div>
          )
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
                    : 'All anatomical landmarks matched accurately.'}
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
              ? 'أضف تسميات تشريحية لهذه الصورة من لوحة الإدارة لتفعيل وضع اللعبة.'
              : 'Add anatomical labels in the Admin Anatomy Builder to play on this diagram.'}
          </div>
        ) : (
          <div className="max-w-6xl mx-auto space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs text-slate-300">
              <span>
                {selectedPillId
                  ? lang === 'ar'
                    ? 'الآن انقر على الصندوق المتقطع المطابق على الصورة'
                    : 'Now tap the matching dashed box on the diagram'
                  : selectedBoxId
                    ? lang === 'ar'
                      ? 'الآن انقر على التسمية المطابقة من الشريط أدناه'
                      : 'Now tap the matching label pill below'
                    : lang === 'ar'
                      ? 'اسحب البطاقة إلى الصندوق، أو انقر البطاقة ثم الصندوق:'
                      : 'Drag a pill onto a box, or tap pill then tap target box:'}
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
