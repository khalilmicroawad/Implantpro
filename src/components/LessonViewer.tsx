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

  const BackIcon = lang === 'ar' ? ArrowRight : ArrowLeft;

  const allQuizzesCorrect =
    lesson.quizzes.length > 0 &&
    lesson.quizzes.every((q) => selectedAnswers[q.id] === q.correctIndex);

  return (
    <div className="space-y-6">
      {/* Top Lesson Bar */}
      <div className="bg-[#1E293B] border border-[#334155] rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <button
            type="button"
            onClick={onBack}
            className="btn-press min-h-[40px] inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#0F172A] border border-[#334155] text-xs font-semibold text-slate-200 hover:border-[#38BDF8]"
          >
            <BackIcon className="w-4 h-4" />
            <span>{lang === 'ar' ? 'العودة إلى خارطة الطريق' : 'Back to Roadmap'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowPocketModal(true)}
            className="btn-press min-h-[40px] inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[#38BDF8] text-[#0F172A] text-xs font-bold hover:bg-[#7DD3FC]"
          >
            <FileText className="w-4 h-4" />
            <span>{lang === 'ar' ? 'بروتوكول الجيب السريري' : 'Pocket Protocol'}</span>
          </button>
        </div>

        <div className="text-xs text-[#38BDF8] font-medium">
          {lang === 'ar' ? `المستوى ${lesson.level_number}` : `Level ${lesson.level_number}`}
          {' · '}
          <span className="font-mono-num">{lesson.durationMinutes} min</span>
          {loadingDetails && (
            <>
              {' · '}
              <span className="text-slate-400">
                {lang === 'ar' ? 'مزامنة البيانات...' : 'Syncing details...'}
              </span>
            </>
          )}
        </div>

        <h1 className="text-lg sm:text-2xl font-bold text-white mt-1 leading-snug" style={{ textWrap: 'balance' }}>
          {pickText(lesson.title, lang)}
        </h1>
        <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">
          {pickText(lesson.summary, lang)}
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
        <div className="bg-[#1E293B] border border-[#334155] rounded-2xl p-5">
          <div className="flex items-center gap-2 text-[#10B981] font-bold text-sm mb-3">
            <Lightbulb className="w-4 h-4 shrink-0" />
            <span>{lang === 'ar' ? 'الدرر السريرية (Clinical Pearls)' : 'Clinical Pearls'}</span>
          </div>
          <ul className="space-y-2.5 text-sm text-slate-200 leading-relaxed">
            {lesson.pearls.map((pearl, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="text-[#10B981] font-bold mt-0.5">•</span>
                <span>{pickText(pearl, lang)}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-[#450A0A]/40 border border-[#EF4444]/60 rounded-2xl p-5">
          <div className="flex items-center gap-2 text-[#EF4444] font-bold text-sm mb-3">
            <AlertOctagon className="w-4 h-4 shrink-0" />
            <span>{lang === 'ar' ? 'تحذير جراحي حرج (Critical Red Flag)' : 'Critical Red Flag Warning'}</span>
          </div>
          <ul className="space-y-2.5 text-sm text-red-100 leading-relaxed">
            {lesson.redFlags.map((flag, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="text-[#EF4444] font-bold mt-0.5">!</span>
                <span>{pickText(flag, lang)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* 6. Gamified Micro-Quiz & Lesson Completion */}
      <section className="bg-[#1E293B] border border-[#334155] rounded-2xl p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#334155] pb-3">
          <div>
            <h3 className="text-base font-bold text-white">
              {lang === 'ar' ? 'الاختبار السريري السريع (Micro-Quiz)' : 'Clinical Knowledge Check'}
            </h3>
            <p className="text-xs text-slate-400">
              {lang === 'ar'
                ? 'أجب عن الأسئلة لتثبيت المعلومات السريرية وفتح المستوى التالي'
                : 'Answer the clinical questions to verify mastery and unlock the next level'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowPocketModal(true)}
            className="btn-press min-h-[40px] px-3.5 py-1.5 rounded-lg bg-[#0F172A] border border-[#334155] text-xs font-semibold text-[#38BDF8] hover:border-[#38BDF8]"
          >
            {lang === 'ar' ? 'ملخص الأرقام السريرية' : 'View Pocket Protocol'}
          </button>
        </div>

        <div className="space-y-5">
          {lesson.quizzes.map((quiz, qIdx) => {
            const chosen = selectedAnswers[quiz.id];
            const hasAnswered = chosen !== undefined;
            const isRight = chosen === quiz.correctIndex;

            return (
              <div key={quiz.id} className="bg-[#0F172A] border border-[#334155] rounded-xl p-4 space-y-3">
                <div className="text-sm font-semibold text-white">
                  <span className="font-mono-num text-[#38BDF8] me-2">Q{qIdx + 1}.</span>
                  {pickText(quiz.question, lang)}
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
                        className={`btn-press w-full min-h-[44px] text-start px-3.5 py-2.5 rounded-lg border text-xs sm:text-sm flex items-center justify-between gap-2 ${
                          showCorrect
                            ? 'bg-[#10B981]/15 border-[#10B981] text-white font-semibold'
                            : showWrong
                              ? 'bg-[#EF4444]/15 border-[#EF4444] text-red-100'
                              : 'bg-[#1E293B] border-[#334155] text-slate-200 hover:border-[#38BDF8]'
                        }`}
                      >
                        <span>{pickText(opt, lang)}</span>
                        {showCorrect && <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />}
                        {showWrong && <XCircle className="w-4 h-4 text-[#EF4444] shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                {hasAnswered && (
                  <div
                    className={`rounded-lg px-3.5 py-2.5 text-xs leading-relaxed border ${
                      isRight
                        ? 'bg-[#10B981]/10 border-[#10B981]/40 text-emerald-100'
                        : 'bg-[#EF4444]/10 border-[#EF4444]/40 text-red-100'
                    }`}
                  >
                    <strong className="me-1">
                      {isRight
                        ? lang === 'ar'
                          ? 'إجابة صحيحة:'
                          : 'Correct:'
                        : lang === 'ar'
                          ? 'توضيح سريري:'
                          : 'Clinical Rationale:'}
                    </strong>
                    {pickText(quiz.explanation, lang)}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
          <div className="text-xs text-slate-400">
            {allQuizzesCorrect
              ? lang === 'ar'
                ? 'تمت الإجابة على جميع الأسئلة بنجاح.'
                : 'All clinical checks passed.'
              : lang === 'ar'
                ? 'يمكنك إتمام الدرس في أي وقت أو بعد إكمال الاختبار.'
                : 'Complete the quiz or mark lesson complete when ready.'}
          </div>
          <button
            type="button"
            onClick={() => onMarkComplete(lesson.id)}
            className={`btn-press min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm ${
              isCompleted
                ? 'bg-[#10B981]/20 border border-[#10B981] text-[#10B981]'
                : 'bg-[#10B981] text-[#0F172A] hover:bg-emerald-400'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>
              {isCompleted
                ? lang === 'ar'
                  ? 'تم إتمام الدرس بنجاح'
                  : 'Lesson Completed'
                : lang === 'ar'
                  ? 'اعتماد إتمام الدرس'
                  : 'Mark Lesson Complete'}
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
