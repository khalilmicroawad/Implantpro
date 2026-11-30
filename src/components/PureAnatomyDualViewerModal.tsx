import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Gamepad2,
  Lightbulb,
  Move,
  RotateCcw,
  Trophy,
  Volume2,
  VolumeX,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { speakAnatomyTerm, stopAnatomySpeech } from '../lib/speech';
import {
  getDiagramTitle,
  type AnatomyDiagram,
  type AnatomyLabelPin,
  type Lang,
} from '../types/implant';
import { PureAnatomyImage } from './PureAnatomyImage';

interface PureAnatomyDualViewerModalProps {
  diagram: AnatomyDiagram | null;
  initialMode?: 'study' | 'play';
  onDiagramCompleted?: (diagramId: string) => void;
  onClose: () => void;
  lang: Lang;
}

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
  initialMode = 'study',
  onDiagramCompleted,
  onClose,
  lang,
}) => {
  const [isPlaying, setIsPlaying] = useState(initialMode === 'play');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [draggingCanvas, setDraggingCanvas] = useState(false);

  // Study Mode Tap-to-Pronounce Highlight State
  const [studyHighlightedPinId, setStudyHighlightedPinId] = useState<string | null>(null);

  // Drag & Drop / Tap-Chip-then-Tap-Box Game State
  const [shuffledTray, setShuffledTray] = useState<AnatomyLabelPin[]>([]);
  const [matchedIds, setMatchedIds] = useState<Record<string, boolean>>({});
  const [selectedPillId, setSelectedPillId] = useState<string | null>(null);
  const [selectedBoxId, setSelectedBoxId] = useState<string | null>(null);
  const [draggedPillId, setDraggedPillId] = useState<string | null>(null);
  const [dragOverBoxId, setDragOverBoxId] = useState<string | null>(null);
  const [wrongFlashBoxId, setWrongFlashBoxId] = useState<string | null>(null);
  const [hintBoxId, setHintBoxId] = useState<string | null>(null);
  const [inspectedMatchedId, setInspectedMatchedId] = useState<string | null>(null);

  const dragOrigin = useRef<{ clientX: number; clientY: number; panX: number; panY: number } | null>(
    null
  );
  const pinchState = useRef<{ startDist: number; startZoom: number } | null>(null);
  const hintTimerRef = useRef<number | null>(null);
  const studyHighlightTimerRef = useRef<number | null>(null);

  const labels = useMemo(() => diagram?.labels ?? [], [diagram]);

  const initGame = (pins: AnatomyLabelPin[]) => {
    setShuffledTray(shufflePins(pins));
    setMatchedIds({});
    setSelectedPillId(null);
    setSelectedBoxId(null);
    setDraggedPillId(null);
    setDragOverBoxId(null);
    setWrongFlashBoxId(null);
    setHintBoxId(null);
    setInspectedMatchedId(null);
    if (hintTimerRef.current !== null) {
      window.clearTimeout(hintTimerRef.current);
      hintTimerRef.current = null;
    }
  };

  useEffect(() => {
    if (!diagram) return;
    setIsPlaying(initialMode === 'play');
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setStudyHighlightedPinId(null);
    initGame(diagram.labels);
    return () => {
      stopAnatomySpeech();
    };
  }, [diagram, initialMode]);

  useEffect(() => {
    if (!diagram) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        stopAnatomySpeech();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      if (hintTimerRef.current !== null) {
        window.clearTimeout(hintTimerRef.current);
      }
      if (studyHighlightTimerRef.current !== null) {
        window.clearTimeout(studyHighlightTimerRef.current);
      }
      stopAnatomySpeech();
    };
  }, [diagram, onClose]);

  if (!diagram) return null;

  const matchedCount = Object.values(matchedIds).filter(Boolean).length;
  const totalLabels = labels.length;
  const gameCompleted = totalLabels > 0 && matchedCount === totalLabels;

  const remainingTrayPills = shuffledTray.filter((p) => !matchedIds[p.id]);
  const inspectedMatchedPin = labels.find((l) => l.id === inspectedMatchedId) ?? null;
  const studyHighlightedPin = labels.find((l) => l.id === studyHighlightedPinId) ?? null;

  const handleToggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (!next) {
        stopAnatomySpeech();
      }
      return next;
    });
  };

  const handleStudyHotspotTap = (pin: AnatomyLabelPin) => {
    setStudyHighlightedPinId(pin.id);
    speakAnatomyTerm(pin.label_en, soundEnabled);

    if (studyHighlightTimerRef.current !== null) {
      window.clearTimeout(studyHighlightTimerRef.current);
    }
    studyHighlightTimerRef.current = window.setTimeout(() => {
      setStudyHighlightedPinId((curr) => (curr === pin.id ? null : curr));
      studyHighlightTimerRef.current = null;
    }, 1500);
  };

  const handleStartPlay = () => {
    stopAnatomySpeech();
    setStudyHighlightedPinId(null);
    initGame(labels);
    setIsPlaying(true);
  };

  const handleExitPlay = () => {
    stopAnatomySpeech();
    setIsPlaying(false);
    initGame(labels);
  };

  const handleHint = () => {
    if (remainingTrayPills.length === 0) return;

    // Prefer hinting for the selected chip, or selected box, or the next remaining chip
    const targetId =
      (selectedPillId && !matchedIds[selectedPillId] ? selectedPillId : null) ??
      (selectedBoxId && !matchedIds[selectedBoxId] ? selectedBoxId : null) ??
      remainingTrayPills[0]?.id;

    if (!targetId) return;

    setSelectedPillId(targetId);
    setSelectedBoxId(null);
    setHintBoxId(targetId);

    if (hintTimerRef.current !== null) {
      window.clearTimeout(hintTimerRef.current);
    }
    hintTimerRef.current = window.setTimeout(() => {
      setHintBoxId((curr) => (curr === targetId ? null : curr));
      hintTimerRef.current = null;
    }, 2200);
  };

  const attemptMatch = (pillId: string, boxId: string) => {
    if (matchedIds[boxId]) return;
    if (pillId === boxId) {
      setMatchedIds((prev) => {
        const next = { ...prev, [boxId]: true };
        const nextMatchedCount = Object.values(next).filter(Boolean).length;
        if (labels.length > 0 && nextMatchedCount === labels.length) {
          onDiagramCompleted?.(diagram.id);
        }
        return next;
      });
      setInspectedMatchedId(boxId);
      setSelectedPillId(null);
      setSelectedBoxId(null);
      setDraggedPillId(null);
      setDragOverBoxId(null);
      setHintBoxId((curr) => (curr === boxId ? null : curr));

      const matchedPin = labels.find((l) => l.id === boxId);
      if (matchedPin) {
        speakAnatomyTerm(matchedPin.label_en, soundEnabled);
      }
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
    const tappedPill = labels.find((l) => l.id === pillId);
    if (selectedBoxId) {
      if (tappedPill && selectedBoxId !== pillId) {
        speakAnatomyTerm(tappedPill.label_en, soundEnabled);
      }
      attemptMatch(pillId, selectedBoxId);
      return;
    }
    if (tappedPill) {
      speakAnatomyTerm(tappedPill.label_en, soundEnabled);
    }
    setSelectedPillId((prev) => (prev === pillId ? null : pillId));
  };

  const handleDropZoneTap = (boxId: string) => {
    if (matchedIds[boxId]) {
      setInspectedMatchedId((prev) => (prev === boxId ? null : boxId));
      const matchedPin = labels.find((l) => l.id === boxId);
      if (matchedPin) {
        speakAnatomyTerm(matchedPin.label_en, soundEnabled);
      }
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

  const displayTitle = getDiagramTitle(diagram);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1D2733] flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label={displayTitle}
    >
      {/* Top Full-Screen Viewer Header — English Anatomy Title */}
      <header className="shrink-0 bg-[#0A4366] border-b border-white/15 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <div dir="ltr" className="min-w-0">
          <h2 className="text-sm sm:text-base font-bold text-white truncate">
            {displayTitle}
          </h2>
        </div>

        {/* Play Controls + Zoom + Close */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {isPlaying && (
            <>
              <div
                className={`min-h-[38px] px-3 rounded-xl font-mono-num text-xs font-bold inline-flex items-center gap-1.5 border ${
                  gameCompleted
                    ? 'bg-[#FBB836] border-[#FBB836] text-[#1D2733]'
                    : 'bg-[#1D2733] border-white/15 text-white'
                }`}
              >
                <Trophy className={`w-3.5 h-3.5 ${gameCompleted ? 'text-[#1D2733]' : 'text-[#FBB836]'}`} />
                <span>
                  {matchedCount} / {totalLabels}
                </span>
              </div>

              {!gameCompleted && (
                <button
                  type="button"
                  onClick={handleHint}
                  className="btn-press min-h-[38px] px-3 rounded-xl bg-[#FBB836] hover:bg-[#FBB836]/90 text-xs font-bold text-[#1D2733] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  <span>Hint (تلميح)</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => initGame(labels)}
                className="btn-press min-h-[38px] px-3 rounded-xl bg-[#1D2733] border border-white/15 text-xs font-semibold text-white hover:border-[#FBB836] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#FBB836]" />
                <span>{lang === 'ar' ? 'إعادة' : 'Replay'}</span>
              </button>

              <button
                type="button"
                onClick={handleExitPlay}
                className="btn-press min-h-[38px] px-3 rounded-xl bg-[#1D2733] border border-white/15 text-xs font-semibold text-white hover:border-[#FBB836] inline-flex items-center gap-1 whitespace-nowrap shrink-0"
              >
                <span>Study</span>
              </button>
            </>
          )}

          <div className="flex items-center gap-1 bg-[#1D2733] border border-white/15 rounded-xl p-1">
            <button
              type="button"
              onClick={() => applyZoom(zoom - 0.5)}
              disabled={zoom <= MIN_ZOOM}
              aria-label="Zoom Out"
              className="btn-press min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-white hover:bg-[#0A4366] disabled:opacity-40"
            >
              <ZoomOut className="w-4 h-4" />
            </button>

            <span className="font-mono-num text-xs font-bold text-[#FBB836] px-1.5 min-w-[38px] text-center">
              {zoom.toFixed(1).replace(/\.0$/, '')}x
            </span>

            <button
              type="button"
              onClick={() => applyZoom(zoom + 0.5)}
              disabled={zoom >= MAX_ZOOM}
              aria-label="Zoom In"
              className="btn-press min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-white hover:bg-[#0A4366] disabled:opacity-40"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleToggleSound}
            aria-label={soundEnabled ? 'Mute Pronunciation' : 'Enable Pronunciation'}
            title={soundEnabled ? 'Pronunciation ON' : 'Pronunciation OFF'}
            className={`btn-press min-h-[38px] min-w-[38px] px-2.5 flex items-center justify-center rounded-xl border text-xs font-semibold transition-colors ${
              soundEnabled
                ? 'bg-[#FBB836] border-[#FBB836] text-[#1D2733]'
                : 'bg-[#1D2733] border-white/15 text-white/60 hover:text-white'
            }`}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => {
              stopAnatomySpeech();
              onClose();
            }}
            aria-label="Close Viewer"
            className="btn-press min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl bg-[#1D2733] border border-white/15 text-white hover:border-[#FBB836] hover:text-[#FBB836]"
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
        className={`flex-1 min-h-0 relative bg-[#1D2733] overflow-hidden flex items-center justify-center p-4 sm:p-6 touch-none select-none ${
          zoom > 1 ? (draggingCanvas ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-default'
        }`}
      >
        {/* Subtle Helper Text */}
        <div className="absolute top-3 start-3 z-20 px-3 py-1 rounded-lg bg-[#0A4366]/95 border border-white/15 text-[11px] text-white/85 inline-flex items-center gap-1.5 pointer-events-none">
          <Move className="w-3.5 h-3.5 text-[#FBB836]" />
          <span>
            {!isPlaying
              ? lang === 'ar'
                ? 'كبّر للتفاصيل أو اضغط Play بالأسفل للاختبار'
                : 'Pinch or zoom to inspect · Tap Play below to start'
              : lang === 'ar'
                ? 'اختر التسمية ثم اضغط الصندوق المطابق'
                : 'Drag chip or tap chip then tap matching box'}
          </span>
        </div>

        {/* Transformed Image + Smart Text-Mask Drop Zones */}
        <div
          className="relative inline-block max-w-full max-h-full transition-transform duration-150 ease-out"
          style={{
            transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
            transformOrigin: 'center center',
          }}
        >
          <PureAnatomyImage
            diagram={diagram}
            mode="highres"
            alt={displayTitle}
            className="max-h-[58dvh] sm:max-h-[68dvh] w-auto max-w-full object-contain block rounded-xl select-none"
          />

          {/* Study Mode Subtle Interactive Transparent Hotspots (Tap to Pronounce) */}
          {!isPlaying &&
            labels.map((pin) => {
              const boxW = pin.width ?? 18;
              const boxH = pin.height ?? 7;
              const isHighlighted = studyHighlightedPinId === pin.id;
              return (
                <button
                  key={`study-hotspot-${pin.id}`}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleStudyHotspotTap(pin);
                  }}
                  aria-label={`Pronounce ${pin.label_en}`}
                  title={pin.label_en}
                  style={{
                    left: `${pin.box_x}%`,
                    top: `${pin.box_y}%`,
                    width: `${boxW}%`,
                    height: `${boxH}%`,
                  }}
                  className={`absolute z-20 rounded-md transition-all cursor-pointer ${
                    isHighlighted
                      ? 'bg-[#FBB836]/25 border-2 border-[#FBB836] ring-2 ring-[#FBB836]/60'
                      : 'bg-transparent border border-transparent hover:bg-[#FBB836]/15 hover:border-[#FBB836]/70'
                  }`}
                />
              );
            })}

          {/* Play Mode Mask Boxes — English-Only Revealed Labels */}
          {isPlaying &&
            labels.map((pin, idx) => {
              const boxW = pin.width ?? 18;
              const boxH = pin.height ?? 7;
              const isMatched = !!matchedIds[pin.id];
              const isWrong = wrongFlashBoxId === pin.id;
              const isBoxSelected = selectedBoxId === pin.id;
              const isDragOver = dragOverBoxId === pin.id;
              const isHinted = hintBoxId === pin.id;

              if (isMatched) {
                return (
                  <button
                    key={`mask-matched-${pin.id}`}
                    type="button"
                    dir="ltr"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDropZoneTap(pin.id);
                    }}
                    title={pin.label_en}
                    style={{
                      left: `${pin.box_x}%`,
                      top: `${pin.box_y}%`,
                      width: `${boxW}%`,
                      height: `${boxH}%`,
                    }}
                    className="absolute z-20 rounded-md bg-[#0A4366] border-2 border-[#FBB836] px-1.5 flex items-center justify-center text-center overflow-hidden shadow-md"
                  >
                    <span className="text-[10px] sm:text-xs font-bold text-white leading-tight truncate w-full">
                      {pin.label_en}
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
                  className={`absolute z-20 rounded-md border-2 border-dashed flex items-center justify-center transition-all shadow-md overflow-hidden ${
                    isWrong
                      ? 'bg-rose-600 border-rose-200 text-white'
                      : isHinted
                        ? 'bg-[#FBB836] border-white text-[#1D2733] ring-4 ring-[#FBB836]/60 animate-pulse scale-105'
                        : isDragOver || isBoxSelected
                          ? 'bg-[#FBB836] border-[#FBB836] text-[#1D2733] ring-2 ring-[#FBB836]/50'
                          : 'bg-[#0A4366] border-[#FBB836]/85 text-white hover:border-[#FBB836]'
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

      {/* Bottom Bar: Play CTA OR Clean Single-Line English Chips Tray */}
      <footer className="shrink-0 bg-[#0A4366] border-t border-white/15 px-4 sm:px-6 py-3.5">
        {!isPlaying ? (
          <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
            <div dir="ltr" className="text-center sm:text-start">
              <div className="text-sm font-bold text-white flex items-center justify-center sm:justify-start gap-2">
                {studyHighlightedPin ? (
                  <span className="text-[#FBB836] inline-flex items-center gap-1.5">
                    <Volume2 className="w-4 h-4 shrink-0" />
                    <span>{studyHighlightedPin.label_en}</span>
                  </span>
                ) : (
                  <span>{displayTitle}</span>
                )}
              </div>
              <div className="text-xs text-white/75 font-mono-num mt-0.5">
                {totalLabels} Labels
              </div>
            </div>

            <button
              type="button"
              onClick={handleStartPlay}
              disabled={totalLabels === 0}
              className="btn-press w-full sm:w-auto min-h-[48px] px-7 py-2.5 rounded-xl bg-[#FBB836] hover:bg-[#FBB836]/90 text-[#1D2733] font-bold text-sm inline-flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Gamepad2 className="w-5 h-5" />
              <span>Play</span>
            </button>
          </div>
        ) : gameCompleted ? (
          <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#1D2733] border border-[#FBB836] rounded-2xl px-4 py-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#FBB836] text-[#1D2733] flex items-center justify-center shrink-0">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <div className="text-sm font-bold text-white">
                  {lang === 'ar'
                    ? `أحسنت! أتممت جميع التسميات (${matchedCount}/${totalLabels})`
                    : `All ${matchedCount}/${totalLabels} Labels Matched`}
                </div>
                <div dir="ltr" className="text-xs text-[#FBB836]">
                  {displayTitle}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => initGame(labels)}
                className="btn-press min-h-[44px] px-4 py-2 rounded-xl bg-[#FBB836] hover:bg-[#FBB836]/90 text-[#1D2733] text-xs font-bold inline-flex items-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{lang === 'ar' ? 'إعادة اللعب' : 'Replay'}</span>
              </button>
              <button
                type="button"
                onClick={handleExitPlay}
                className="btn-press min-h-[44px] px-4 py-2 rounded-xl bg-[#0A4366] border border-white/15 text-white text-xs font-bold hover:border-[#FBB836]"
              >
                Study
              </button>
            </div>
          </div>
        ) : (
          <div className="max-w-6xl mx-auto space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-white/80">
              <span>
                {inspectedMatchedPin ? (
                  <span dir="ltr" className="text-[#FBB836] font-semibold">
                    ✓ {inspectedMatchedPin.label_en}
                  </span>
                ) : selectedPillId ? (
                  lang === 'ar'
                    ? 'انقر الآن على الصندوق المطابق في الصورة'
                    : 'Tap the matching box on the diagram'
                ) : selectedBoxId ? (
                  lang === 'ar'
                    ? 'انقر الآن على التسمية المطابقة من الأسفل'
                    : 'Tap the matching label chip below'
                ) : lang === 'ar' ? (
                  'انقر التسمية ثم الصندوق (أو اسحبها):'
                ) : (
                  'Tap a label then tap its box (or drag):'
                )}
              </span>

              <span className="font-mono-num text-[#FBB836] font-semibold">
                {remainingTrayPills.length} {lang === 'ar' ? 'متبقية' : 'left'}
              </span>
            </div>

            <div dir="ltr" className="flex flex-wrap gap-2 max-h-[112px] overflow-y-auto pb-1">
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
                    className={`btn-press min-h-[36px] text-xs font-medium px-3 py-1.5 rounded-full border whitespace-nowrap cursor-grab active:cursor-grabbing transition-colors ${
                      isSelected
                        ? 'bg-[#FBB836] border-[#FBB836] text-[#1D2733] font-bold'
                        : 'bg-[#1D2733] border-white/20 text-white hover:border-[#FBB836]'
                    }`}
                  >
                    {pill.label_en}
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

