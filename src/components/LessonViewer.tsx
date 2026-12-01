import React, { useEffect, useState } from 'react';
import {
  AlertOctagon,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileText,
  Lightbulb,
  XCircle,
} from 'lucide-react';
import { fetchLessonDetails } from '../lib/implantService';
import type { AnatomyDiagram, AnatomyLoadError, ImplantLesson, Lang } from '../types/implant';
import { pickText } from '../types/implant';
import { AnatomyGallerySection } from './AnatomyGallerySection';
import { BeforeAfterSlider } from './BeforeAfterSlider';
import { FlipFlashcardsDeck } from './FlipFlashcardsDeck';
import { HotspotExplorer } from './HotspotExplorer';
import { InteractiveVideoPlayer } from './InteractiveVideoPlayer';
import { PocketProtocolModal } from './PocketProtocolModal';
import { PureAnatomyGrid } from './PureAnatomyGrid';

interface LessonViewerProps {
  lesson: ImplantLesson;
  anatomyDiagrams?: AnatomyDiagram[];
  anatomyLoading?: boolean;
  anatomyError?: AnatomyLoadError | null;
  onRetryAnatomy?: () => void;
  isCompleted: boolean;
  onMarkComplete: (lessonId: string) => void;
  onBack: () => void;
  lang: Lang;
}

export const LessonViewer: React.FC<LessonViewerProps> = ({
  lesson: initialLesson,
  anatomyDiagrams = [],
  anatomyLoading = false,
  anatomyError = null,
  onRetryAnatomy,
  isCompleted,
  onMarkComplete,
  onBack,
  lang,
}) => {
  const [lesson, setLesson] = useState<ImplantLesson>(initialLesson);
  const [loadingDetails, setLoadingDetails] = useState(true);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [showPocketModal, setShowPocketModal] = useState(false);

  useEffect(() => {
    let active = true;
    setLoadingDetails(true);
    fetchLessonDetails(initialLesson).then((hydrated) => {
      if (active) {
        setLesson(hydrated);
        setLoadingDetails(false);
      }
    });
    return () => {
      active = false;
    };
  }, [initialLesson]);

  const BackIcon = ArrowLeft;

  const allQuizzesCorrect =
    lesson.quizzes.length > 0 &&
    lesson.quizzes.every((q) => selectedAnswers[q.id] === q.correctIndex);

  return (
    <div dir="ltr" className="space-y-6 text-left">
      {/* Top Lesson Bar */}
      <div className="bg-[#0F3460] border border-[#F5EFE6]/15 rounded-2xl p-4 sm:p-5 text-white">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <button
            type="button"
            onClick={onBack}
            className="btn-press min-h-[40px] inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#1E2229] border border-[#F5EFE6]/15 text-xs font-semibold text-white hover:border-[#F5EFE6]/50"
          >
            <BackIcon className="w-4 h-4" />
            <span>Back to Roadmap</span>
          </button>

          <button
            type="button"
            onClick={() => setShowPocketModal(true)}
            className="btn-press min-h-[40px] inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[#F5EFE6] text-[#1E2229] text-xs font-bold hover:opacity-90"
          >
            <FileText className="w-4 h-4 text-[#0F3460]" />
            <span>Pocket Protocol</span>
          </button>
        </div>

        <div className="text-xs text-[#DBEAFE] font-medium">
          {`Level ${lesson.level_number}`}
          {' · '}
          <span className="font-mono-num">{lesson.durationMinutes} min</span>
          {loadingDetails && (
            <>
              {' · '}
              <span className="text-white/75">Syncing details...</span>
            </>
          )}
        </div>

        <h1 className="text-lg sm:text-2xl font-bold text-white mt-1 leading-snug" style={{ textWrap: 'balance' }}>
          {pickText(lesson.title, 'en')}
        </h1>
        <p className="text-sm text-white/80 mt-1.5 leading-relaxed">
          {pickText(lesson.summary, 'en')}
        </p>
      </div>

      {/* 1. Interactive Video / Simulation Player */}
      <InteractiveVideoPlayer
        videoUrl={lesson.videoUrl}
        thumbnailUrl={lesson.videoThumbnailUrl}
        chapters={lesson.chapters}
        lang={lang}
      />

      {/* 2 & 3. Hotspot Explorer + Before/After Comparison Slider */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <HotspotExplorer
          imageUrl={lesson.hotspotImageUrl}
          hotspots={lesson.hotspots}
          lang={lang}
        />
        <BeforeAfterSlider
          beforeUrl={lesson.beforeImageUrl}
          afterUrl={lesson.afterImageUrl}
          beforeLabel={lesson.beforeLabel}
          afterLabel={lesson.afterLabel}
          lang={lang}
        />
      </div>

      {/* 4. Pure Anatomy Dual-Mode Grid (Level 1) + Surgical Anatomy Cards + Instrument Flashcards */}
      {lesson.level_number === 1 && (
        <PureAnatomyGrid
          diagrams={anatomyDiagrams}
          loading={anatomyLoading}
          error={anatomyError}
          onRetry={onRetryAnatomy}
          lang={lang}
        />
      )}
      <AnatomyGallerySection
        cards={lesson.flashcards.filter((c) => c.category === 'anatomy')}
        lang={lang}
      />
      <FlipFlashcardsDeck
        cards={lesson.flashcards.filter((c) => c.category !== 'anatomy')}
        lang={lang}
      />

      {/* 5. Clinical Pearls & Critical Red Flag Warning */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-[#F5EFE6] border border-[#059669] rounded-2xl p-5 text-[#1E2229]">
          <div className="flex items-center gap-2 text-[#065F46] font-bold text-sm mb-3">
            <Lightbulb className="w-4 h-4 text-[#059669] shrink-0" />
            <span>Clinical Pearls</span>
          </div>
          <ul className="space-y-2.5 text-sm text-[#1E2229] leading-relaxed">
            {lesson.pearls.map((pearl, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="text-[#059669] font-bold mt-0.5">•</span>
                <span>{pickText(pearl, 'en')}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-[#FEE2E2] border-2 border-[#DC2626] rounded-2xl p-5 text-[#991B1B]">
          <div className="flex items-center gap-2 text-[#991B1B] font-bold text-sm mb-3">
            <AlertOctagon className="w-4 h-4 text-[#DC2626] shrink-0" />
            <span>Critical Red Flag Warning</span>
          </div>
          <ul className="space-y-2.5 text-sm text-[#1E2229] leading-relaxed">
            {lesson.redFlags.map((flag, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="text-[#DC2626] font-bold mt-0.5">!</span>
                <span>{pickText(flag, 'en')}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* 6. Gamified Micro-Quiz & Lesson Completion */}
      <section className="bg-[#F5EFE6] border border-[#0F3460]/20 rounded-2xl p-5 space-y-5 text-[#1E2229]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#0F3460]/20 pb-3">
          <div>
            <h3 className="text-base font-bold text-[#1E2229]">
              Clinical Knowledge Check
            </h3>
            <p className="text-xs text-[#1E2229]/75">
              Answer the clinical questions to verify mastery and unlock the next level
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowPocketModal(true)}
            className="btn-press min-h-[40px] px-3.5 py-1.5 rounded-lg bg-[#0F3460] text-xs font-semibold text-white hover:opacity-90"
          >
            View Pocket Protocol
          </button>
        </div>

        <div className="space-y-5">
          {lesson.quizzes.map((quiz, qIdx) => {
            const chosen = selectedAnswers[quiz.id];
            const hasAnswered = chosen !== undefined;
            const isRight = chosen === quiz.correctIndex;

            return (
              <div key={quiz.id} className="bg-white border border-[#0F3460]/20 rounded-xl p-4 space-y-3">
                <div className="text-sm font-semibold text-[#1E2229]">
                  <span className="font-mono-num text-[#0F3460] me-2">Q{qIdx + 1}.</span>
                  {pickText(quiz.question, 'en')}
                </div>

                <div className="space-y-2">
                  {quiz.options.map((opt, optIdx) => {
                    const isSelected = chosen === optIdx;
                    const showCorrect = hasAnswered && optIdx === quiz.correctIndex;
                    const showWrong = hasAnswered && isSelected && !isRight;

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() =>
                          setSelectedAnswers((prev) => ({ ...prev, [quiz.id]: optIdx }))
                        }
                        className={`btn-press w-full min-h-[44px] text-start px-3.5 py-2.5 rounded-lg border text-xs sm:text-sm flex items-center justify-between gap-2 transition-colors ${
                          showCorrect
                            ? 'bg-[#D1FAE5] border-[#059669] text-[#065F46] font-semibold'
                            : showWrong
                              ? 'bg-[#FEE2E2] border-[#DC2626] text-[#991B1B]'
                              : 'bg-[#F5EFE6] border-[#0F3460]/20 text-[#1E2229] hover:border-[#0F3460]'
                        }`}
                      >
                        <span>{pickText(opt, 'en')}</span>
                        {showCorrect && <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0" />}
                        {showWrong && <XCircle className="w-4 h-4 text-[#DC2626] shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                {hasAnswered && (
                  <div
                    className={`rounded-lg px-3.5 py-2.5 text-xs leading-relaxed border ${
                      isRight
                        ? 'bg-[#D1FAE5] border-[#059669] text-[#065F46]'
                        : 'bg-[#FEE2E2] border-[#DC2626] text-[#991B1B]'
                    }`}
                  >
                    <strong className="me-1">
                      {isRight ? 'Correct:' : 'Clinical Rationale:'}
                    </strong>
                    {pickText(quiz.explanation, 'en')}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
          <div className="text-xs text-[#1E2229]/75">
            {allQuizzesCorrect
              ? 'All clinical checks passed.'
              : 'Complete the quiz or mark lesson complete when ready.'}
          </div>
          <button
            type="button"
            onClick={() => onMarkComplete(lesson.id)}
            className={`btn-press min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-colors ${
              isCompleted
                ? 'bg-[#D1FAE5] border border-[#059669] text-[#065F46]'
                : 'bg-[#0F3460] text-white hover:opacity-90'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>
              {isCompleted ? 'Lesson Completed' : 'Mark Lesson Complete'}
            </span>
          </button>
        </div>
      </section>

      <PocketProtocolModal
        open={showPocketModal}
        onClose={() => setShowPocketModal(false)}
        lessonTitle={lesson.title}
        protocol={lesson.pocketProtocol}
        lang={lang}
      />
    </div>
  );
};
