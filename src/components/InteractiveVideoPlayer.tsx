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
      <div className="relative w-full h-full bg-[#1D2733] flex flex-col justify-between p-4 sm:p-5 select-none">
        <div className="flex items-center justify-between gap-3">
          <div className="text-xs font-mono-num text-[#FBB836] tabular-nums">
            {activeChapter?.timeLabel ?? '00:00'} · {lang === 'ar' ? `المرحلة ${activeIndex + 1}/${safeChapters.length}` : `Step ${activeIndex + 1}/${safeChapters.length}`}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="btn-press inline-flex items-center justify-center min-h-[36px] min-w-[36px] rounded-lg bg-[#0A4366] border border-white/15 text-white hover:border-[#FBB836] px-3 text-xs font-medium gap-1.5"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlaying ? (lang === 'ar' ? 'إيقاف' : 'Pause') : (lang === 'ar' ? 'متابعة' : 'Play')}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveIndex(0);
                setIsPlaying(true);
              }}
              aria-label={lang === 'ar' ? 'إعادة' : 'Reset'}
              className="btn-press inline-flex items-center justify-center min-h-[36px] min-w-[36px] rounded-lg bg-[#0A4366] border border-white/15 text-white/80 hover:text-white hover:border-[#FBB836]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Procedural Cross-Section Diagram */}
        <div className="flex-1 flex items-center justify-center my-2 min-h-0">
          <svg viewBox="0 0 420 190" className="w-full h-full max-h-[220px]" aria-hidden="true">
            {/* Soft tissue mucosa */}
            <path d="M30 62 Q210 52 390 62 L390 78 Q210 70 30 78 Z" fill="#F43F5E" fillOpacity="0.35" stroke="#FB7185" strokeWidth="1.2" />
            {/* Cortical bone */}
            <rect x="30" y="76" width="360" height="86" rx="8" fill="#0A4366" stroke="#FFFFFF" strokeOpacity="0.65" strokeWidth="1.5" />
            {/* Trabecular pattern */}
            <rect x="38" y="86" width="344" height="66" rx="4" fill="#1D2733" stroke="#FFFFFF" strokeOpacity="0.25" strokeWidth="1" strokeDasharray="4 4" />
            {/* IAN Nerve Canal at bottom */}
            <path d="M35 144 Q210 148 385 142" stroke="#FBB836" strokeWidth="7" strokeOpacity="0.25" fill="none" />
            <path d="M35 144 Q210 148 385 142" stroke="#FBB836" strokeWidth="2.5" fill="none" />
            <text x="54" y="138" fill="#FBB836" fontSize="9" fontFamily="monospace">IAN CANAL (2.0mm Safety)</text>

            {/* Step-specific surgical tool / osteotomy */}
            {step === 'flap' && (
              <g>
                <path d="M150 58 L210 38 L270 58" fill="none" stroke="#FBB836" strokeWidth="2.5" strokeDasharray="4 3" />
                <text x="210" y="30" textAnchor="middle" fill="#FBB836" fontSize="10" fontWeight="bold">
                  FULL-THICKNESS MUCOPERIOSTEAL FLAP
                </text>
              </g>
            )}
            {step === 'pilot' && (
              <g>
                <rect x="206" y="18" width="8" height="106" rx="1" fill="#FBB836" />
                <line x1="185" y1="76" x2="235" y2="76" stroke="#FFFFFF" strokeWidth="1.5" />
                <line x1="185" y1="124" x2="235" y2="124" stroke="#FFFFFF" strokeWidth="1.5" strokeDasharray="3 2" />
                <text x="252" y="102" fill="#FBB836" fontSize="10" fontFamily="monospace">Ø 2.0mm · 1,000 RPM</text>
                <text x="252" y="116" fill="#FFFFFF" fontSize="9" fontFamily="monospace">Saline 0.9% (&lt;47°C)</text>
              </g>
            )}
            {step === 'twist' && (
              <g>
                <rect x="197" y="18" width="26" height="106" rx="2" fill="#FBB836" fillOpacity="0.25" stroke="#FBB836" strokeWidth="2" />
                <line x1="197" y1="45" x2="223" y2="55" stroke="#FBB836" strokeWidth="1.8" />
                <line x1="197" y1="68" x2="223" y2="78" stroke="#FBB836" strokeWidth="1.8" />
                <line x1="197" y1="91" x2="223" y2="101" stroke="#FBB836" strokeWidth="1.8" />
                <text x="242" y="96" fill="#FBB836" fontSize="10" fontFamily="monospace">Ø 2.8 → 3.5mm Twist</text>
                <text x="242" y="112" fill="#FFFFFF" fontSize="9" fontFamily="monospace">600–800 RPM</text>
              </g>
            )}
            {step === 'depth' && (
              <g>
                <rect x="200" y="76" width="20" height="48" fill="#1D2733" stroke="#FBB836" strokeWidth="1.5" strokeDasharray="3 2" />
                <circle cx="210" cy="24" r="8" stroke="#FBB836" strokeWidth="2" fill="none" />
                <line x1="210" y1="32" x2="210" y2="124" stroke="#FBB836" strokeWidth="3" />
                <line x1="210" y1="124" x2="210" y2="144" stroke="#FB7185" strokeWidth="1.5" strokeDasharray="2 2" />
                <text x="236" y="98" fill="#FBB836" fontSize="10" fontFamily="monospace">2.0mm Apical Clearance</text>
                <text x="236" y="114" fill="#FFFFFF" fontSize="9" fontFamily="monospace">4-Wall Tactile Check</text>
              </g>
            )}
            {(step === 'implant' || step === 'suture') && (
              <g>
                {/* Titanium Fixture */}
                <path d="M196 76 H224 L219 124 H201 Z" fill="#0A4366" stroke="#FBB836" strokeWidth="2" />
                <line x1="197" y1="86" x2="223" y2="84" stroke="#FBB836" strokeWidth="1.8" />
                <line x1="198" y1="96" x2="222" y2="94" stroke="#FBB836" strokeWidth="1.8" />
                <line x1="199" y1="106" x2="221" y2="104" stroke="#FBB836" strokeWidth="1.8" />
                <line x1="200" y1="116" x2="220" y2="114" stroke="#FBB836" strokeWidth="1.8" />
                {/* Healing abutment */}
                <rect x="200" y="58" width="20" height="18" rx="3" fill="#FFFFFF" fillOpacity="0.85" stroke="#FFFFFF" strokeWidth="1.5" />
                <text x="238" y="94" fill="#FBB836" fontSize="10" fontFamily="monospace">Torque: 35 Ncm</text>
                <text x="238" y="110" fill="#FFFFFF" fontSize="9" fontFamily="monospace">
                  {step === 'suture' ? '4-0 PTFE Tension-Free' : '20 RPM · Primary Stability'}
                </text>
              </g>
            )}
          </svg>
        </div>

        {/* Active Chapter Brief */}
        {activeChapter && (
          <div className="bg-[#0A4366] border border-white/15 rounded-lg px-3.5 py-2.5">
            <div className="text-xs sm:text-sm font-semibold text-white">
              {pickText(activeChapter.title, lang)}
            </div>
            <p className="text-xs text-white/80 mt-0.5 leading-relaxed">
              {pickText(activeChapter.description, lang)}
            </p>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="bg-[#0A4366] border border-white/15 rounded-xl overflow-hidden">
      {/* 16:9 Stage */}
      <div className="relative w-full aspect-video bg-[#1D2733] border-b border-white/15">
        {!isLoaded ? (
          <div className="relative w-full h-full">
            <img
              src={thumbnailUrl || CLINICAL_ASSETS.cbctMandible}
              alt={activeChapter ? pickText(activeChapter.title, lang) : 'Surgical Protocol Preview'}
              loading="lazy"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1D2733]/95 via-[#1D2733]/50 to-[#1D2733]/20 flex flex-col items-center justify-center p-4 text-center">
              <button
                type="button"
                onClick={() => handleActivate(0)}
                className="btn-press inline-flex items-center gap-2.5 min-h-[48px] px-5 py-3 rounded-xl bg-[#FBB836] text-[#1D2733] font-bold text-sm hover:opacity-90"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>
                  {lang === 'ar' ? 'تشغيل المحاكاة الجراحية' : 'Play Surgical Simulation'}
                </span>
              </button>
              <p className="mt-2.5 text-xs text-white/80 max-w-md">
                {lang === 'ar'
                  ? 'اضغط للتشغيل أو اختر أي فصل زمني أدناه للانتقال المباشر'
                  : 'Tap Play or select any chapter timestamp below to jump directly'}
              </p>
            </div>
          </div>
        ) : (
          renderInteractiveStage()
        )}
      </div>

      {/* Clickable Chapter Pills */}
      <div className="p-3 sm:p-4">
        <div className="text-xs font-medium text-white/75 mb-2.5">
          {lang === 'ar' ? 'فصول الخطوات الجراحية (Chapter Timestamps)' : 'Surgical Chapter Timestamps'}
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
                    ? 'bg-[#FBB836] border-[#FBB836] text-[#1D2733]'
                    : 'bg-[#1D2733] border-white/15 text-white hover:border-[#FBB836]'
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
