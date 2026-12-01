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
    <div dir="ltr" className="space-y-6 text-left">
      {/* Top Case Selector & Score */}
      <div className="bg-[#0F3460] border border-[#F5EFE6]/15 rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-white">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-white">
            Interactive Clinical Case Simulator
          </h1>
          <p className="text-xs sm:text-sm text-white/80 mt-1">
            Make sequential clinical decisions across medical triage, implant sizing, and D1–D4 drilling protocols.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="bg-[#1E2229] border border-[#F5EFE6]/15 rounded-xl px-4 py-2.5 flex items-center gap-2.5">
            <Award className="w-5 h-5 text-[#DBEAFE]" />
            <div>
              <div className="text-[11px] text-white/75">Clinical Mastery</div>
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
              className={`btn-press min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-xs font-bold transition-colors ${
                isCurrent
                  ? 'bg-[#0F3460] border-[#F5EFE6]/30 text-white'
                  : 'bg-[#F5EFE6] border-[#0F3460]/20 text-[#1E2229] hover:border-[#0F3460]'
              }`}
            >
              {isDone && (
                <CheckCircle2
                  className={`w-4 h-4 ${isCurrent ? 'text-[#D1FAE5]' : 'text-[#059669]'}`}
                />
              )}
              <span>{pickText(c.title, 'en')}</span>
            </button>
          );
        })}
      </div>

      {/* Two-Zone Clinical Sandbox */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left/Top: CBCT Cross-Section & Patient Chart */}
        <div className="lg:col-span-5 bg-[#F5EFE6] border border-[#0F3460]/20 rounded-2xl overflow-hidden text-[#1E2229]">
          <div className="relative bg-[#1E2229] border-b border-[#0F3460]/20">
            <img
              src={activeCase.cbctImageUrl || CLINICAL_ASSETS.cbctMandible}
              alt={pickText(activeCase.title, 'en')}
              loading="lazy"
              referrerPolicy="no-referrer"
              className="w-full aspect-[4/3] object-cover"
            />
            <div className="absolute bottom-3 start-3 bg-[#0F3460]/95 border border-[#F5EFE6]/25 rounded-lg px-3 py-1.5 text-xs font-mono-num text-white font-bold">
              {activeCase.siteTooth} · {activeCase.boneDensity}
            </div>
          </div>

          {/* CBCT Measurement Grid */}
          <div className="p-4 space-y-4">
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-white border border-[#0F3460]/20 rounded-xl p-2.5">
                <div className="text-[11px] text-[#1E2229]/70">Height</div>
                <div className="text-sm font-mono-num font-bold text-[#1E2229] mt-0.5 tabular-nums">
                  {activeCase.boneHeightMm} mm
                </div>
              </div>
              <div className="bg-white border border-[#0F3460]/20 rounded-xl p-2.5">
                <div className="text-[11px] text-[#1E2229]/70">Width</div>
                <div className="text-sm font-mono-num font-bold text-[#1E2229] mt-0.5 tabular-nums">
                  {activeCase.boneWidthMm} mm
                </div>
              </div>
              <div className="bg-[#DBEAFE] border border-[#0F3460]/30 rounded-xl p-2.5">
                <div className="text-[11px] text-[#0F3460] font-semibold">Density</div>
                <div className="text-sm font-mono-num font-bold text-[#0F3460] mt-0.5">
                  {activeCase.boneDensity}
                </div>
              </div>
            </div>

            <div className="space-y-2.5 text-xs sm:text-sm">
              <div className="bg-white border border-[#0F3460]/20 rounded-xl p-3">
                <div className="text-[11px] font-semibold text-[#0F3460]">
                  Patient Profile &amp; History:
                </div>
                <p className="text-[#1E2229] font-medium mt-1">
                  {pickText(activeCase.patientProfile, 'en')}
                </p>
                <p className="text-[#1E2229]/80 mt-1 text-xs leading-relaxed">
                  {pickText(activeCase.medicalHistory, 'en')}
                </p>
              </div>
              <div className="bg-[#FEF3C7] border border-[#D97706] rounded-xl p-3">
                <div className="text-[11px] font-semibold text-[#92400E]">
                  Critical Adjacent Anatomy:
                </div>
                <p className="text-[#92400E] mt-1 text-xs font-semibold">
                  {pickText(activeCase.vitalStructure, 'en')}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right/Bottom: 3-Step Decision Deck */}
        <div className="lg:col-span-7 bg-[#F5EFE6] border border-[#0F3460]/20 rounded-2xl p-5 space-y-5 text-[#1E2229]">
          {/* Step Progress Bar */}
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#0F3460]/20">
            <div className="flex items-center gap-2 text-xs font-mono-num">
              {[1, 2, 3].map((s) => (
                <span
                  key={s}
                  className={`px-2.5 py-1 rounded-md border font-bold ${
                    step > s
                      ? 'bg-[#D1FAE5] border-[#059669] text-[#065F46]'
                      : step === s
                        ? 'bg-[#0F3460] border-[#0F3460] text-white'
                        : 'bg-white border-[#0F3460]/20 text-[#1E2229]/60'
                  }`}
                >
                  Step {s}
                </span>
              ))}
            </div>
            <button
              type="button"
              onClick={handleRestartCase}
              className="btn-press min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white border border-[#0F3460]/20 text-xs text-[#1E2229] hover:border-[#0F3460]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>

          {step <= 3 ? (
            <>
              <h2 className="text-base sm:text-lg font-bold text-[#1E2229] leading-snug">
                {pickText(currentStepData.prompt, 'en')}
              </h2>

              <div className="space-y-2.5">
                {currentStepData.options.map((opt) => {
                  const isSelected = selectedOption?.id === opt.id;
                  const borderColor = !isSelected
                    ? 'border-[#0F3460]/20 bg-white hover:border-[#0F3460]'
                    : opt.isCorrect
                      ? 'border-[#059669] bg-[#D1FAE5] text-[#065F46]'
                      : opt.alertType === 'danger'
                        ? 'border-[#DC2626] bg-[#FEE2E2] text-[#991B1B]'
                        : 'border-[#D97706] bg-[#FEF3C7] text-[#92400E]';

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleChooseOption(opt)}
                      className={`btn-press w-full min-h-[52px] text-start p-4 rounded-xl border text-xs sm:text-sm font-medium text-[#1E2229] flex items-center justify-between gap-3 ${borderColor}`}
                    >
                      <span>{pickText(opt.label, 'en')}</span>
                      {isSelected && opt.isCorrect && (
                        <CheckCircle2 className="w-5 h-5 text-[#059669] shrink-0" />
                      )}
                      {isSelected && !opt.isCorrect && (
                        <ShieldAlert
                          className={`w-5 h-5 shrink-0 ${
                            opt.alertType === 'danger' ? 'text-[#DC2626]' : 'text-[#D97706]'
                          }`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedOption && (
                <div
                  className={`rounded-xl p-4 border text-xs sm:text-sm leading-relaxed ${
                    selectedOption.isCorrect
                      ? 'bg-[#D1FAE5] border-[#059669] text-[#065F46]'
                      : selectedOption.alertType === 'danger'
                        ? 'bg-[#FEE2E2] border-[#DC2626] text-[#991B1B]'
                        : 'bg-[#FEF3C7] border-[#D97706] text-[#92400E]'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    {selectedOption.isCorrect ? (
                      <CheckCircle2 className="w-5 h-5 text-[#059669] shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle
                        className={`w-5 h-5 shrink-0 mt-0.5 ${
                          selectedOption.alertType === 'danger' ? 'text-[#DC2626]' : 'text-[#D97706]'
                        }`}
                      />
                    )}
                    <p className="font-medium">{pickText(selectedOption.feedback, 'en')}</p>
                  </div>
                </div>
              )}

              {selectedOption?.isCorrect && (
                <button
                  type="button"
                  onClick={handleAdvance}
                  className="btn-press w-full min-h-[46px] rounded-xl bg-[#0F3460] text-white font-bold text-sm hover:opacity-90"
                >
                  {step === 3
                    ? `Complete Surgical Plan (+${activeCase.masteryPoints} XP)`
                    : 'Proceed to Next Clinical Step'}
                </button>
              )}
            </>
          ) : (
            <div className="bg-[#D1FAE5] border-2 border-[#059669] rounded-2xl p-6 text-center space-y-3 text-[#065F46]">
              <CheckCircle2 className="w-12 h-12 text-[#059669] mx-auto" />
              <h3 className="text-lg font-bold">Clinical Case Mastered!</h3>
              <p className="text-sm max-w-md mx-auto leading-relaxed">
                {`You completed all surgical decision steps for site ${activeCase.siteTooth} and earned +${activeCase.masteryPoints} mastery XP.`}
              </p>
              <button
                type="button"
                onClick={handleRestartCase}
                className="btn-press min-h-[44px] px-5 py-2 rounded-xl bg-[#0F3460] text-white font-bold text-sm hover:opacity-90"
              >
                Replay Case
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
