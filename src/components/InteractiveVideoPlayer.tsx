import React, { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { CLINICAL_ASSETS } from '../data/seedData';
import type { Lang, VideoChapter } from '../types/implant';
import { pickText } from '../types/implant';

interface InteractiveVideoPlayerProps {
  videoUrl?: string;
  thumbnailUrl: string;
  chapters: VideoChapter[];
  lang: Lang;
}

export const InteractiveVideoPlayer: React.FC<InteractiveVideoPlayerProps> = ({
  videoUrl,
  thumbnailUrl,
  chapters,
  lang,
}) => {
  // Lazy-load media: stay as lightweight thumbnail until explicitly activated
  const [isLoaded, setIsLoaded] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const safeChapters = chapters.length > 0 ? chapters : [];
  const activeChapter = safeChapters[activeIndex] ?? safeChapters[0];

  useEffect(() => {
    if (!isLoaded || !isPlaying || safeChapters.length <= 1 || videoUrl) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % safeChapters.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [isLoaded, isPlaying, safeChapters.length, videoUrl]);

  const handleActivate = (index = 0) => {
    setActiveIndex(index);
    setIsLoaded(true);
    setIsPlaying(true);
  };

  const handleChapterClick = (index: number) => {
    setActiveIndex(index);
    if (!isLoaded) {
      setIsLoaded(true);
    }
    setIsPlaying(true);
  };

  const renderInteractiveStage = () => {
    if (videoUrl && (videoUrl.includes('youtube.com') || videoUrl.includes('youtu.be') || videoUrl.includes('vimeo.com'))) {
      const startParam = activeChapter ? `?start=${activeChapter.timeSeconds}&autoplay=1` : '?autoplay=1';
      const embedSrc = videoUrl.includes('?') ? `${videoUrl}&autoplay=1` : `${videoUrl}${startParam}`;
      return (
        <iframe
          src={embedSrc}
          title={activeChapter ? pickText(activeChapter.title, lang) : 'Surgical Simulation'}
          className="w-full h-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      );
    }

    if (videoUrl && /\.(mp4|webm|ogg)(\?|$)/i.test(videoUrl)) {
      return (
        <video
          src={videoUrl}
          controls
          autoPlay
          playsInline
          className="w-full h-full object-cover bg-black"
        />
      );
    }

    // Crisp hardware-accelerated SVG procedural surgical stage synced to chapters
    const step = activeChapter?.stepType ?? 'pilot';
    return (
      <div className="relative w-full h-full bg-[#1E2229] flex flex-col justify-between p-4 sm:p-5 select-none">
        <div className="flex items-center justify-between gap-3">
          <div className="text-xs font-mono-num text-[#DBEAFE] tabular-nums">
            {activeChapter?.timeLabel ?? '00:00'} · Step {activeIndex + 1}/{safeChapters.length}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="btn-press inline-flex items-center justify-center min-h-[36px] min-w-[36px] rounded-lg bg-[#0F3460] border border-[#F5EFE6]/25 text-white hover:border-white px-3 text-xs font-medium gap-1.5"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveIndex(0);
                setIsPlaying(true);
              }}
              aria-label="Reset"
              className="btn-press inline-flex items-center justify-center min-h-[36px] min-w-[36px] rounded-lg bg-[#0F3460] border border-[#F5EFE6]/25 text-white/85 hover:text-white hover:border-white"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Procedural Cross-Section Diagram */}
        <div className="flex-1 flex items-center justify-center my-2 min-h-0">
          <svg viewBox="0 0 420 190" className="w-full h-full max-h-[220px]" aria-hidden="true">
            {/* Soft tissue mucosa */}
            <path d="M30 62 Q210 52 390 62 L390 78 Q210 70 30 78 Z" fill="#DC2626" fillOpacity="0.35" stroke="#FCA5A5" strokeWidth="1.2" />
            {/* Cortical bone */}
            <rect x="30" y="76" width="360" height="86" rx="8" fill="#0F3460" stroke="#F5EFE6" strokeOpacity="0.7" strokeWidth="1.5" />
            {/* Trabecular pattern */}
            <rect x="38" y="86" width="344" height="66" rx="4" fill="#1E2229" stroke="#F5EFE6" strokeOpacity="0.3" strokeWidth="1" strokeDasharray="4 4" />
            {/* IAN Nerve Canal at bottom */}
            <path d="M35 144 Q210 148 385 142" stroke="#F59E0B" strokeWidth="7" strokeOpacity="0.25" fill="none" />
            <path d="M35 144 Q210 148 385 142" stroke="#F59E0B" strokeWidth="2.5" fill="none" />
            <text x="54" y="138" fill="#FDE68A" fontSize="9" fontFamily="monospace">IAN CANAL (2.0mm Safety)</text>

            {/* Step-specific surgical tool / osteotomy */}
            {step === 'flap' && (
              <g>
                <path d="M150 58 L210 38 L270 58" fill="none" stroke="#6EE7B7" strokeWidth="2.5" strokeDasharray="4 3" />
                <text x="210" y="30" textAnchor="middle" fill="#6EE7B7" fontSize="10" fontWeight="bold">
                  FULL-THICKNESS MUCOPERIOSTEAL FLAP
                </text>
              </g>
            )}
            {step === 'pilot' && (
              <g>
                <rect x="206" y="18" width="8" height="106" rx="1" fill="#6EE7B7" />
                <line x1="185" y1="76" x2="235" y2="76" stroke="#FFFFFF" strokeWidth="1.5" />
                <line x1="185" y1="124" x2="235" y2="124" stroke="#FFFFFF" strokeWidth="1.5" strokeDasharray="3 2" />
                <text x="252" y="102" fill="#6EE7B7" fontSize="10" fontFamily="monospace">Ø 2.0mm · 1,000 RPM</text>
                <text x="252" y="116" fill="#F5EFE6" fontSize="9" fontFamily="monospace">Saline 0.9% (&lt;47°C)</text>
              </g>
            )}
            {step === 'twist' && (
              <g>
                <rect x="197" y="18" width="26" height="106" rx="2" fill="#6EE7B7" fillOpacity="0.25" stroke="#6EE7B7" strokeWidth="2" />
                <line x1="197" y1="45" x2="223" y2="55" stroke="#6EE7B7" strokeWidth="1.8" />
                <line x1="197" y1="68" x2="223" y2="78" stroke="#6EE7B7" strokeWidth="1.8" />
                <line x1="197" y1="91" x2="223" y2="101" stroke="#6EE7B7" strokeWidth="1.8" />
                <text x="242" y="96" fill="#6EE7B7" fontSize="10" fontFamily="monospace">Ø 2.8 → 3.5mm Twist</text>
                <text x="242" y="112" fill="#F5EFE6" fontSize="9" fontFamily="monospace">600–800 RPM</text>
              </g>
            )}
            {step === 'depth' && (
              <g>
                <rect x="200" y="76" width="20" height="48" fill="#1E2229" stroke="#DBEAFE" strokeWidth="1.5" strokeDasharray="3 2" />
                <circle cx="210" cy="24" r="8" stroke="#DBEAFE" strokeWidth="2" fill="none" />
                <line x1="210" y1="32" x2="210" y2="124" stroke="#DBEAFE" strokeWidth="3" />
                <line x1="210" y1="124" x2="210" y2="144" stroke="#FCA5A5" strokeWidth="1.5" strokeDasharray="2 2" />
                <text x="236" y="98" fill="#DBEAFE" fontSize="10" fontFamily="monospace">2.0mm Apical Clearance</text>
                <text x="236" y="114" fill="#F5EFE6" fontSize="9" fontFamily="monospace">4-Wall Tactile Check</text>
              </g>
            )}
            {(step === 'implant' || step === 'suture') && (
              <g>
                {/* Titanium Fixture */}
                <path d="M196 76 H224 L219 124 H201 Z" fill="#0F3460" stroke="#DBEAFE" strokeWidth="2" />
                <line x1="197" y1="86" x2="223" y2="84" stroke="#DBEAFE" strokeWidth="1.8" />
                <line x1="198" y1="96" x2="222" y2="94" stroke="#DBEAFE" strokeWidth="1.8" />
                <line x1="199" y1="106" x2="221" y2="104" stroke="#DBEAFE" strokeWidth="1.8" />
                <line x1="200" y1="116" x2="220" y2="114" stroke="#DBEAFE" strokeWidth="1.8" />
                {/* Healing abutment */}
                <rect x="200" y="58" width="20" height="18" rx="3" fill="#F5EFE6" fillOpacity="0.9" stroke="#FFFFFF" strokeWidth="1.5" />
                <text x="238" y="94" fill="#6EE7B7" fontSize="10" fontFamily="monospace">Torque: 35 Ncm</text>
                <text x="238" y="110" fill="#F5EFE6" fontSize="9" fontFamily="monospace">
                  {step === 'suture' ? '4-0 PTFE Tension-Free' : '20 RPM · Primary Stability'}
                </text>
              </g>
            )}
          </svg>
        </div>

        {/* Active Chapter Brief */}
        {activeChapter && (
          <div className="bg-[#F5EFE6] border border-[#0F3460]/20 rounded-lg px-3.5 py-2.5 text-[#1E2229]">
            <div className="text-xs sm:text-sm font-bold text-[#0F3460]">
              {pickText(activeChapter.title, lang)}
            </div>
            <p className="text-xs text-[#1E2229]/85 mt-0.5 leading-relaxed">
              {pickText(activeChapter.description, lang)}
            </p>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="bg-[#F5EFE6] border border-[#0F3460]/20 rounded-xl overflow-hidden text-[#1E2229]">
      {/* 16:9 Stage */}
      <div className="relative w-full aspect-video bg-[#1E2229] border-b border-[#0F3460]/20">
        {!isLoaded ? (
          <div className="relative w-full h-full">
            <img
              src={thumbnailUrl || CLINICAL_ASSETS.cbctMandible}
              alt={activeChapter ? pickText(activeChapter.title, lang) : 'Surgical Protocol Preview'}
              loading="lazy"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1E2229]/95 via-[#1E2229]/55 to-[#1E2229]/25 flex flex-col items-center justify-center p-4 text-center">
              <button
                type="button"
                onClick={() => handleActivate(0)}
                className="btn-press inline-flex items-center gap-2.5 min-h-[48px] px-5 py-3 rounded-xl bg-[#0F3460] border border-white/25 text-white font-bold text-sm hover:bg-[#0F3460]/90"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>Play Surgical Simulation</span>
              </button>
              <p className="mt-2.5 text-xs text-[#F5EFE6]/90 max-w-md">
                Tap Play or select any chapter timestamp below to jump directly
              </p>
            </div>
          </div>
        ) : (
          renderInteractiveStage()
        )}
      </div>

      {/* Clickable Chapter Pills */}
      <div className="p-3 sm:p-4 bg-[#F5EFE6]">
        <div className="text-xs font-semibold text-[#0F3460] mb-2.5">
          Surgical Chapter Timestamps
        </div>
        <div className="flex flex-wrap gap-2">
          {safeChapters.map((ch, idx) => {
            const isActive = isLoaded && activeIndex === idx;
            return (
              <button
                key={`${ch.timeLabel}-${idx}`}
                type="button"
                onClick={() => handleChapterClick(idx)}
                className={`btn-press min-h-[40px] inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold border whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-[#0F3460] border-[#0F3460] text-white'
                    : 'bg-white border-[#0F3460]/20 text-[#1E2229] hover:border-[#0F3460]'
                }`}
              >
                <span className="font-mono-num text-[11px] opacity-85">{ch.timeLabel}</span>
                <span>{pickText(ch.title, lang)}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
