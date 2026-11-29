import React, { useState } from 'react';
import { AlertTriangle, Award, CheckCircle2, RotateCcw, ShieldAlert } from 'lucide-react';
import { CLINICAL_ASSETS } from '../data/seedData';
import type { CaseOption, ClinicalCase, Lang } from '../types/implant';
import { pickText } from '../types/implant';

interface CaseSimulatorViewProps {
  cases: ClinicalCase[];
  masteryPoints: number;
  onEarnPoints: (caseId: string, points: number) => void;
  completedCaseIds: string[];
  lang: Lang;
}

export const CaseSimulatorView: React.FC<CaseSimulatorViewProps> = ({
  cases,
  masteryPoints,
  onEarnPoints,
  completedCaseIds,
  lang,
}) => {
  const [selectedCaseIdx, setSelectedCaseIdx] = useState(0);
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [selectedOption, setSelectedOption] = useState<CaseOption | null>(null);

  const activeCase = cases[selectedCaseIdx] ?? cases[0];

  if (!activeCase) return null;

  const handleSelectCase = (idx: number) => {
    setSelectedCaseIdx(idx);
    setStep(1);
    setSelectedOption(null);
  };

  const currentStepData =
    step === 1
      ? activeCase.step1Eligibility
      : step === 2
        ? activeCase.step2Dimensions
        : activeCase.step3Protocol;

  const handleChooseOption = (option: CaseOption) => {
    setSelectedOption(option);
  };

  const handleAdvance = () => {
    if (!selectedOption?.isCorrect) return;
    if (step === 1) {
      setStep(2);
      setSelectedOption(null);
    } else if (step === 2) {
      setStep(3);
      setSelectedOption(null);
    } else if (step === 3) {
      onEarnPoints(activeCase.id, activeCase.masteryPoints);
      setStep(4);
      setSelectedOption(null);
    }
  };

  const handleRestartCase = () => {
    setStep(1);
    setSelectedOption(null);
  };

  return (
    <div className="space-y-6">
      {/* Top Case Selector & Score */}
      <div className="bg-[#1E293B] border border-[#334155] rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-white">
            {lang === 'ar'
              ? 'محاكي القرار السريري والجراحي (Case Simulator)'
              : 'Interactive Clinical Case Simulator'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            {lang === 'ar'
              ? 'اتخذ قرارات التقييم الطبي، اختيار أبعاد الغرسة، وتعديل بروتوكول الحفر بناءً على CBCT.'
              : 'Make sequential clinical decisions across medical triage, implant sizing, and D1–D4 drilling protocols.'}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="bg-[#0F172A] border border-[#334155] rounded-xl px-4 py-2.5 flex items-center gap-2.5">
            <Award className="w-5 h-5 text-[#10B981]" />
            <div>
              <div className="text-[11px] text-slate-400">
                {lang === 'ar' ? 'نقاط الإتقان السريري' : 'Clinical Mastery'}
              </div>
              <div className="text-sm font-mono-num font-bold text-white tabular-nums">
                {masteryPoints} XP
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Case Switcher Tabs */}
      <div className="flex flex-wrap gap-2">
        {cases.map((c, idx) => {
          const isCurrent = idx === selectedCaseIdx;
          const isDone = completedCaseIds.includes(c.id);
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => handleSelectCase(idx)}
              className={`btn-press min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-xs font-semibold ${
                isCurrent
                  ? 'bg-[#38BDF8]/15 border-[#38BDF8] text-[#38BDF8]'
                  : 'bg-[#1E293B] border-[#334155] text-slate-300 hover:text-white'
              }`}
            >
              {isDone && <CheckCircle2 className="w-4 h-4 text-[#10B981]" />}
              <span>{pickText(c.title, lang)}</span>
            </button>
          );
        })}
      </div>

      {/* Two-Zone Clinical Sandbox */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left/Top: CBCT Cross-Section & Patient Chart */}
        <div className="lg:col-span-5 bg-[#1E293B] border border-[#334155] rounded-2xl overflow-hidden">
          <div className="relative bg-[#0B1120] border-b border-[#334155]">
            <img
              src={activeCase.cbctImageUrl || CLINICAL_ASSETS.cbctMandible}
              alt={pickText(activeCase.title, lang)}
              loading="lazy"
              referrerPolicy="no-referrer"
              className="w-full aspect-[4/3] object-cover"
            />
            <div className="absolute bottom-3 start-3 bg-[#0F172A]/95 border border-[#334155] rounded-lg px-3 py-1.5 text-xs font-mono-num text-[#38BDF8]">
              {activeCase.siteTooth} · {activeCase.boneDensity}
            </div>
          </div>

          {/* CBCT Measurement Grid */}
          <div className="p-4 space-y-4">
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-[#0F172A] border border-[#334155] rounded-xl p-2.5">
                <div className="text-[11px] text-slate-400">
                  {lang === 'ar' ? 'الارتفاع (Height)' : 'Height'}
                </div>
                <div className="text-sm font-mono-num font-bold text-white mt-0.5 tabular-nums">
                  {activeCase.boneHeightMm} mm
                </div>
              </div>
              <div className="bg-[#0F172A] border border-[#334155] rounded-xl p-2.5">
                <div className="text-[11px] text-slate-400">
                  {lang === 'ar' ? 'العرض (Width)' : 'Width'}
                </div>
                <div className="text-sm font-mono-num font-bold text-white mt-0.5 tabular-nums">
                  {activeCase.boneWidthMm} mm
                </div>
              </div>
              <div className="bg-[#0F172A] border border-[#334155] rounded-xl p-2.5">
                <div className="text-[11px] text-slate-400">
                  {lang === 'ar' ? 'الكثافة (Density)' : 'Density'}
                </div>
                <div className="text-sm font-mono-num font-bold text-[#38BDF8] mt-0.5">
                  {activeCase.boneDensity}
                </div>
              </div>
            </div>

            <div className="space-y-2.5 text-xs sm:text-sm">
              <div className="bg-[#0F172A] border border-[#334155] rounded-xl p-3">
                <div className="text-[11px] font-semibold text-slate-400">
                  {lang === 'ar' ? 'ملف المريض والتاريخ الطبي:' : 'Patient Profile & History:'}
                </div>
                <p className="text-slate-200 mt-1">{pickText(activeCase.patientProfile, lang)}</p>
                <p className="text-slate-300 mt-1 text-xs leading-relaxed">
                  {pickText(activeCase.medicalHistory, lang)}
                </p>
              </div>
              <div className="bg-[#0F172A] border border-[#334155] rounded-xl p-3">
                <div className="text-[11px] font-semibold text-slate-400">
                  {lang === 'ar' ? 'المجاور الحيوي الحرج:' : 'Critical Adjacent Anatomy:'}
                </div>
                <p className="text-amber-300 mt-1 text-xs font-medium">
                  {pickText(activeCase.vitalStructure, lang)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right/Bottom: 3-Step Decision Deck */}
        <div className="lg:col-span-7 bg-[#1E293B] border border-[#334155] rounded-2xl p-5 space-y-5">
          {/* Step Progress Bar */}
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#334155]">
            <div className="flex items-center gap-2 text-xs font-mono-num">
              {[1, 2, 3].map((s) => (
                <span
                  key={s}
                  className={`px-2.5 py-1 rounded-md border ${
                    step > s
                      ? 'bg-[#10B981]/15 border-[#10B981] text-[#10B981]'
                      : step === s
                        ? 'bg-[#38BDF8]/15 border-[#38BDF8] text-[#38BDF8]'
                        : 'bg-[#0F172A] border-[#334155] text-slate-500'
                  }`}
                >
                  {lang === 'ar' ? `الخطوة ${s}` : `Step ${s}`}
                </span>
              ))}
            </div>
            <button
              type="button"
              onClick={handleRestartCase}
              className="btn-press min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#0F172A] border border-[#334155] text-xs text-slate-300 hover:text-white"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'إعادة الحالة' : 'Reset'}</span>
            </button>
          </div>

          {step <= 3 ? (
            <>
              <h2 className="text-base sm:text-lg font-bold text-white leading-snug">
                {pickText(currentStepData.prompt, lang)}
              </h2>

              <div className="space-y-2.5">
                {currentStepData.options.map((opt) => {
                  const isSelected = selectedOption?.id === opt.id;
                  const borderColor = !isSelected
                    ? 'border-[#334155] bg-[#0F172A] hover:border-[#38BDF8]'
                    : opt.isCorrect
                      ? 'border-[#10B981] bg-[#10B981]/15'
                      : opt.alertType === 'danger'
                        ? 'border-[#EF4444] bg-[#EF4444]/15'
                        : 'border-amber-400 bg-amber-500/15';

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleChooseOption(opt)}
                      className={`btn-press w-full min-h-[52px] text-start p-4 rounded-xl border text-xs sm:text-sm font-medium text-slate-100 flex items-center justify-between gap-3 ${borderColor}`}
                    >
                      <span>{pickText(opt.label, lang)}</span>
                      {isSelected && opt.isCorrect && (
                        <CheckCircle2 className="w-5 h-5 text-[#10B981] shrink-0" />
                      )}
                      {isSelected && !opt.isCorrect && (
                        <ShieldAlert className="w-5 h-5 text-[#EF4444] shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedOption && (
                <div
                  className={`rounded-xl p-4 border text-xs sm:text-sm leading-relaxed ${
                    selectedOption.isCorrect
                      ? 'bg-[#10B981]/15 border-[#10B981] text-emerald-100'
                      : selectedOption.alertType === 'danger'
                        ? 'bg-[#450A0A]/60 border-[#EF4444] text-red-100'
                        : 'bg-amber-950/50 border-amber-500 text-amber-100'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    {selectedOption.isCorrect ? (
                      <CheckCircle2 className="w-5 h-5 text-[#10B981] shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle className="w-5 h-5 text-[#EF4444] shrink-0 mt-0.5" />
                    )}
                    <p>{pickText(selectedOption.feedback, lang)}</p>
                  </div>
                </div>
              )}

              {selectedOption?.isCorrect && (
                <button
                  type="button"
                  onClick={handleAdvance}
                  className="btn-press w-full min-h-[46px] rounded-xl bg-[#10B981] text-[#0F172A] font-bold text-sm hover:bg-emerald-400"
                >
                  {step === 3
                    ? lang === 'ar'
                      ? `اعتماد الخطة الجراحية (+${activeCase.masteryPoints} XP)`
                      : `Complete Surgical Plan (+${activeCase.masteryPoints} XP)`
                    : lang === 'ar'
                      ? 'الانتقال إلى الخطوة التالية'
                      : 'Proceed to Next Clinical Step'}
                </button>
              )}
            </>
          ) : (
            <div className="bg-[#0F172A] border border-[#10B981] rounded-2xl p-6 text-center space-y-3">
              <CheckCircle2 className="w-12 h-12 text-[#10B981] mx-auto" />
              <h3 className="text-lg font-bold text-white">
                {lang === 'ar'
                  ? 'تم إتقان الحالة السريرية بنجاح!'
                  : 'Clinical Case Mastered!'}
              </h3>
              <p className="text-sm text-slate-300 max-w-md mx-auto leading-relaxed">
                {lang === 'ar'
                  ? `لقد أكملت جميع المراحل الجراحية للسن ${activeCase.siteTooth} وحصلت على +${activeCase.masteryPoints} نقطة إتقان.`
                  : `You completed all surgical decision steps for site ${activeCase.siteTooth} and earned +${activeCase.masteryPoints} mastery XP.`}
              </p>
              <button
                type="button"
                onClick={handleRestartCase}
                className="btn-press min-h-[44px] px-5 py-2 rounded-xl bg-[#38BDF8] text-[#0F172A] font-bold text-sm hover:bg-[#7DD3FC]"
              >
                {lang === 'ar' ? 'إعادة المحاكاة' : 'Replay Case'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
