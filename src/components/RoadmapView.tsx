import React from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Lock, Scan, Unlock } from 'lucide-react';
import type { ImplantLesson, ImplantLevel, ImplantModule, Lang } from '../types/implant';
import { pickText } from '../types/implant';
import { ClinicalModulesSection } from './ClinicalModulesSection';

interface RoadmapViewProps {
  levels: ImplantLevel[];
  implantModules: ImplantModule[];
  completedLessonIds: string[];
  unlockAllMode: boolean;
  onToggleUnlockAll: () => void;
  onSelectLesson: (lesson: ImplantLesson) => void;
  onOpenAnatomy?: () => void;
  lang: Lang;
}

export const RoadmapView: React.FC<RoadmapViewProps> = ({
  levels,
  implantModules,
  completedLessonIds,
  unlockAllMode,
  onToggleUnlockAll,
  onSelectLesson,
  onOpenAnatomy,
  lang,
}) => {
  const totalLessons = levels.reduce((acc, lvl) => acc + lvl.lessons.length, 0);
  const completedCount = levels.reduce(
    (acc, lvl) => acc + lvl.lessons.filter((l) => completedLessonIds.includes(l.id)).length,
    0
  );
  const overallPercent = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  const isLevelUnlocked = (idx: number): boolean => {
    if (unlockAllMode || idx === 0) return true;
    const prevLevel = levels[idx - 1];
    if (!prevLevel || prevLevel.lessons.length === 0) return true;
    return prevLevel.lessons.every((l) => completedLessonIds.includes(l.id));
  };

  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  return (
    <div className="space-y-6">
      {/* Curriculum Overview Banner */}
      <section className="bg-[#1E293B] border border-[#334155] rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="text-xs font-medium text-[#38BDF8]">
              {lang === 'ar'
                ? 'المنهج الجراحي المتدرج · مستند إلى مراجع Carl E. Misch'
                : 'Progressive Clinical Curriculum · Evidence-Based (Carl E. Misch)'}
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-white leading-snug" style={{ textWrap: 'balance' }}>
              {lang === 'ar'
                ? 'خارطة طريق زراعة الأسنان السريرية (6 مستويات)'
                : 'Clinical Dental Implantology Roadmap (6 Levels)'}
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              {lang === 'ar'
                ? 'مسار تدريبي متكامل للأطباء من التشريح الجراحي وقراءة CBCT حتى البروتوكولات المتقدمة والتركيبات.'
                : 'Structured surgical pathway from head & jaw anatomy and CBCT diagnostics to advanced grafting and prosthetics.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 shrink-0">
            {/* Overall Progress Ring */}
            <div className="flex items-center gap-3 bg-[#0F172A] border border-[#334155] rounded-xl px-4 py-3">
              <svg className="w-12 h-12 -rotate-90" viewBox="0 0 48 48" aria-hidden="true">
                <circle cx="24" cy="24" r="20" stroke="#334155" strokeWidth="4" fill="none" />
                <circle
                  cx="24"
                  cy="24"
                  r="20"
                  stroke="#10B981"
                  strokeWidth="4"
                  fill="none"
                  strokeDasharray={125.6}
                  strokeDashoffset={125.6 - (125.6 * overallPercent) / 100}
                  strokeLinecap="round"
                />
              </svg>
              <div>
                <div className="text-lg font-mono-num font-bold text-white tabular-nums">
                  {overallPercent}%
                </div>
                <div className="text-xs text-slate-400 tabular-nums">
                  {completedCount}/{totalLessons} {lang === 'ar' ? 'دروس مكتملة' : 'Lessons'}
                </div>
              </div>
            </div>

            {onOpenAnatomy && (
              <button
                type="button"
                onClick={onOpenAnatomy}
                className="btn-press min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#38BDF8] text-[#0F172A] text-xs font-extrabold hover:bg-[#7DD3FC] whitespace-nowrap shrink-0"
              >
                <Scan className="w-4 h-4" />
                <span>{lang === 'ar' ? 'التشريح' : 'Anatomy'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onToggleUnlockAll}
              className={`btn-press min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-xs font-semibold whitespace-nowrap shrink-0 ${
                unlockAllMode
                  ? 'bg-[#10B981]/15 border-[#10B981] text-[#10B981]'
                  : 'bg-[#0F172A] border-[#334155] text-slate-200 hover:border-[#38BDF8]'
              }`}
            >
              {unlockAllMode ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
              <span>
                {unlockAllMode
                  ? lang === 'ar'
                    ? 'جميع المستويات مفتوحة (وضع المرجع)'
                    : 'All Levels Unlocked (Reference)'
                  : lang === 'ar'
                    ? 'فتح جميع المستويات للمراجعة'
                    : 'Unlock All for Reference'}
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Interactive Clinical Reference Modules (Text-to-Card + Checklist + Audio) */}
      <ClinicalModulesSection modules={implantModules} lang={lang} />

      {/* 6-Level Vertical Skill Tree */}
      <div className="relative space-y-4">
        {levels.map((level, idx) => {
          const unlocked = isLevelUnlocked(idx);
          const doneInLevel = level.lessons.filter((l) => completedLessonIds.includes(l.id)).length;
          const totalInLevel = level.lessons.length;
          const pct = totalInLevel > 0 ? Math.round((doneInLevel / totalInLevel) * 100) : 0;

          return (
            <div
              key={level.id}
              className={`bg-[#1E293B] border rounded-2xl p-4 sm:p-5 ${
                unlocked ? 'border-[#334155]' : 'border-[#334155]/60 opacity-80'
              }`}
            >
              {/* Level Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#334155]">
                <div className="flex items-start gap-3.5">
                  {/* Level Ring */}
                  <div className="relative w-12 h-12 shrink-0 flex items-center justify-center">
                    <svg className="w-12 h-12 -rotate-90" viewBox="0 0 48 48" aria-hidden="true">
                      <circle cx="24" cy="24" r="20" stroke="#0F172A" strokeWidth="4" fill="#0F172A" />
                      <circle cx="24" cy="24" r="20" stroke="#334155" strokeWidth="3.5" fill="none" />
                      <circle
                        cx="24"
                        cy="24"
                        r="20"
                        stroke={pct === 100 ? '#10B981' : '#38BDF8'}
                        strokeWidth="3.5"
                        fill="none"
                        strokeDasharray={125.6}
                        strokeDashoffset={125.6 - (125.6 * pct) / 100}
                        strokeLinecap="round"
                      />
                    </svg>
                    <span className="absolute font-mono-num text-sm font-bold text-white">
                      {level.level_number}
                    </span>
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                      <span>
                        {lang === 'ar' ? `المستوى ${level.level_number}` : `Level ${level.level_number}`}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-num tabular-nums">
                        {doneInLevel}/{totalInLevel} {lang === 'ar' ? 'مكتمل' : 'completed'}
                      </span>
                      {!unlocked && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-amber-400 inline-flex items-center gap-1">
                            <Lock className="w-3 h-3" />
                            {lang === 'ar' ? 'أكمل المستوى السابق أو فعّل وضع المرجع' : 'Complete previous level'}
                          </span>
                        </>
                      )}
                    </div>
                    <h2 className="text-base sm:text-lg font-bold text-white mt-0.5">
                      {pickText(level.title, lang)}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-300 mt-1 leading-relaxed">
                      {pickText(level.description, lang)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Lessons List inside Level */}
              <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
                {level.lessons.map((lesson) => {
                  const isDone = completedLessonIds.includes(lesson.id);
                  return (
                    <button
                      key={lesson.id}
                      type="button"
                      disabled={!unlocked}
                      onClick={() => onSelectLesson(lesson)}
                      className={`btn-press text-start rounded-xl p-4 border flex items-center justify-between gap-3 min-h-[72px] ${
                        unlocked
                          ? 'bg-[#0F172A] border-[#334155] hover:border-[#38BDF8] cursor-pointer'
                          : 'bg-[#0F172A]/60 border-[#334155]/50 cursor-not-allowed'
                      }`}
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2 text-xs text-slate-400">
                          <span className="font-mono-num tabular-nums">{lesson.durationMinutes} min</span>
                          <span aria-hidden="true">·</span>
                          <span className={isDone ? 'text-[#10B981] font-medium' : 'text-[#38BDF8]'}>
                            {isDone
                              ? lang === 'ar'
                                ? 'مكتمل'
                                : 'Completed'
                              : lang === 'ar'
                                ? 'درس تفاعلي'
                                : 'Interactive Lesson'}
                          </span>
                        </div>
                        <h3 className="text-sm font-semibold text-white leading-snug">
                          {pickText(lesson.title, lang)}
                        </h3>
                        <p className="text-xs text-slate-400 line-clamp-2">
                          {pickText(lesson.summary, lang)}
                        </p>
                      </div>

                      <div className="shrink-0">
                        {isDone ? (
                          <CheckCircle2 className="w-5 h-5 text-[#10B981]" />
                        ) : unlocked ? (
                          <ArrowIcon className="w-5 h-5 text-[#38BDF8]" />
                        ) : (
                          <Lock className="w-4 h-4 text-slate-500" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
