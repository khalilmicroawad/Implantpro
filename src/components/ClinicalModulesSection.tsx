import React, { useMemo, useState } from 'react';
import {
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  ListChecks,
  RotateCcw,
  Square,
  Volume2,
} from 'lucide-react';
import {
  IMPLANT_MODULE_CATEGORIES,
  extractClinicalMeasurements,
} from '../lib/clinicalTextParser';
import { speakAnatomyTerm } from '../lib/speech';
import type {
  ImplantModule,
  ImplantModuleCategory,
  Lang,
} from '../types/implant';

interface ClinicalModulesSectionProps {
  modules: ImplantModule[];
  lang: Lang;
}

const CHECK_STORAGE_KEY = 'implantpro_module_checklist_steps_v1';

function renderHighlightedLine(text: string): React.ReactNode {
  const regex =
    /((?:[≥≤><~±]\s*)?\d+(?:\.\d+)?(?:\s*[–-]\s*\d+(?:\.\d+)?)?\s*(?:mm|cm|rpm|ncm|n·cm|degrees?|deg|°|%|weeks?|months?|days?|hours?|gauge|ga)\b|\b[2-7]-0\b)/gi;

  const parts = text.split(regex);
  if (parts.length <= 1) return text;

  return parts.map((part, idx) => {
    if (!part) return null;
    const isMeasurement = new RegExp(`^(${regex.source})$`, 'i').test(part);
    if (isMeasurement) {
      return (
        <span
          key={idx}
          className="inline-block px-1.5 py-0.5 mx-0.5 rounded bg-[#FBB836]/20 border border-[#FBB836]/45 text-[#FBB836] font-mono-num text-[11px] font-semibold"
        >
          {part}
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const ClinicalModulesSection: React.FC<ClinicalModulesSectionProps> = ({
  modules,
  lang,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'all' | ImplantModuleCategory>('all');
  const [checklistModes, setChecklistModes] = useState<Record<string, boolean>>({});
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>(() => {
    try {
      return JSON.parse(localStorage.getItem(CHECK_STORAGE_KEY) || '{}');
    } catch {
      return {};
    }
  });

  const filteredModules = useMemo(() => {
    if (selectedCategory === 'all') return modules;
    return modules.filter((m) => m.category === selectedCategory);
  }, [modules, selectedCategory]);

  const toggleChecklistMode = (moduleId: string) => {
    setChecklistModes((prev) => ({ ...prev, [moduleId]: !prev[moduleId] }));
    setExpandedCards((prev) => ({ ...prev, [moduleId]: true }));
  };

  const toggleStep = (stepKey: string) => {
    setCheckedSteps((prev) => {
      const next = { ...prev, [stepKey]: !prev[stepKey] };
      try {
        localStorage.setItem(CHECK_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const resetModuleSteps = (module: ImplantModule) => {
    setCheckedSteps((prev) => {
      const next = { ...prev };
      module.structured_content.forEach((sec, sIdx) => {
        sec.key_points.forEach((_, pIdx) => {
          delete next[`${module.id}-${sIdx}-${pIdx}`];
        });
      });
      try {
        localStorage.setItem(CHECK_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const activeCategoryMeta = IMPLANT_MODULE_CATEGORIES.find(
    (c) => c.id === selectedCategory
  );

  return (
    <section className="space-y-4">
      {/* Arabic Section Header + English Filter Pills */}
      <div className="bg-[#0A4366] border border-white/15 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white">
              {activeCategoryMeta
                ? `${activeCategoryMeta.titleAr} (${activeCategoryMeta.shortEn})`
                : lang === 'ar'
                  ? 'المرجع السريري التفاعلي — بروتوكولات وقياسات الزراعة'
                  : 'Interactive Clinical Reference Modules'}
            </h2>
            <p className="text-xs text-white/75 mt-0.5">
              {lang === 'ar'
                ? 'بطاقات سريرية مختصرة مع إبراز القياسات، وضع قائمة الخطوات التفاعلي، والنطق الصوتي الإنجليزي'
                : 'Scannable clinical cards with highlighted measurements, step checklists, and English audio pronunciation'}
            </p>
          </div>
          <span className="text-xs font-mono-num text-white/75 shrink-0">
            {filteredModules.length} {lang === 'ar' ? 'بطاقات' : 'Cards'}
          </span>
        </div>

        {/* Category Filter Pills (English labels) */}
        <div dir="ltr" className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`btn-press min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-bold border whitespace-nowrap transition-colors ${
              selectedCategory === 'all'
                ? 'bg-[#FBB836] border-[#FBB836] text-[#1D2733]'
                : 'bg-[#1D2733] border-white/15 text-white hover:border-[#FBB836]'
            }`}
          >
            All
          </button>
          {IMPLANT_MODULE_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`btn-press min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-bold border whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-[#FBB836] border-[#FBB836] text-[#1D2733]'
                    : 'bg-[#1D2733] border-white/15 text-white hover:border-[#FBB836]'
                }`}
              >
                {cat.shortEn}
              </button>
            );
          })}
        </div>
      </div>

      {/* Clinical Module Cards */}
      {filteredModules.length === 0 ? (
        <div className="bg-[#0A4366] border border-white/15 rounded-2xl p-8 text-center text-sm text-white/75">
          {lang === 'ar'
            ? 'لا توجد بطاقات في هذا التصنيف بعد. يمكنك لصق نص مرجعي من لوحة الإدارة.'
            : 'No modules in this category yet. Paste textbook content from the Admin Panel.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredModules.map((mod) => {
            const catMeta = IMPLANT_MODULE_CATEGORIES.find((c) => c.id === mod.category);
            const isChecklist = checklistModes[mod.id] ?? false;
            const isExpanded = expandedCards[mod.id] ?? true;

            // Collect unique measurement pills across all sections in the module
            const allMeasurementBadges: string[] = [];
            const seenMeas = new Set<string>();
            for (const sec of mod.structured_content) {
              if (sec.measurements) {
                for (const part of sec.measurements.split('·')) {
                  const trimmed = part.trim();
                  if (trimmed && !seenMeas.has(trimmed.toLowerCase())) {
                    seenMeas.add(trimmed.toLowerCase());
                    allMeasurementBadges.push(trimmed);
                  }
                }
              } else {
                const extracted = extractClinicalMeasurements(
                  `${sec.heading} ${sec.key_points.join(' ')}`
                );
                for (const m of extracted) {
                  if (!seenMeas.has(m.toLowerCase())) {
                    seenMeas.add(m.toLowerCase());
                    allMeasurementBadges.push(m);
                  }
                }
              }
            }

            const totalSteps = mod.structured_content.reduce(
              (sum, s) => sum + s.key_points.length,
              0
            );
            let doneSteps = 0;
            mod.structured_content.forEach((sec, sIdx) => {
              sec.key_points.forEach((_, pIdx) => {
                if (checkedSteps[`${mod.id}-${sIdx}-${pIdx}`]) {
                  doneSteps += 1;
                }
              });
            });

            return (
              <article
                key={mod.id}
                className="bg-[#0A4366] border border-white/15 rounded-2xl p-5 flex flex-col gap-4"
              >
                {/* Card Header: Category Kicker + English Title + TTS Button + Checklist Mode Toggle */}
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#FBB836]">
                      {catMeta?.titleAr} · {catMeta?.shortEn}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleChecklistMode(mod.id)}
                        className={`btn-press min-h-[34px] px-2.5 rounded-lg border text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
                          isChecklist
                            ? 'bg-[#FBB836] border-[#FBB836] text-[#1D2733]'
                            : 'bg-[#1D2733] border-white/15 text-white hover:border-[#FBB836]'
                        }`}
                      >
                        <ListChecks className="w-3.5 h-3.5" />
                        <span>{lang === 'ar' ? 'قائمة خطوات' : 'Checklist'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setExpandedCards((prev) => ({
                            ...prev,
                            [mod.id]: !isExpanded,
                          }))
                        }
                        aria-label={isExpanded ? 'Collapse card' : 'Expand card'}
                        className="btn-press min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg bg-[#1D2733] border border-white/15 text-white hover:border-[#FBB836]"
                      >
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div dir="ltr" className="flex items-start justify-between gap-3">
                    <h3 className="text-base sm:text-lg font-bold text-white leading-snug">
                      {mod.title_en}
                    </h3>
                    <button
                      type="button"
                      onClick={() => speakAnatomyTerm(mod.title_en)}
                      title={`Pronounce: ${mod.title_en}`}
                      aria-label={`Pronounce ${mod.title_en}`}
                      className="btn-press min-h-[36px] min-w-[36px] shrink-0 flex items-center justify-center rounded-xl bg-[#1D2733] border border-white/15 text-[#FBB836] hover:border-[#FBB836]"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Highlighted Measurement Badges */}
                  {allMeasurementBadges.length > 0 && (
                    <div dir="ltr" className="flex flex-wrap gap-1.5 pt-0.5">
                      {allMeasurementBadges.slice(0, 6).map((badge) => (
                        <button
                          key={badge}
                          type="button"
                          onClick={() => speakAnatomyTerm(badge)}
                          title="Tap to pronounce measurement"
                          className="btn-press px-2.5 py-1 rounded-full bg-[#1D2733] border border-[#FBB836]/50 text-[#FBB836] font-mono-num text-[11px] font-semibold hover:bg-[#FBB836] hover:text-[#1D2733] transition-colors"
                        >
                          {badge}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Checklist Progress Header when Active */}
                {isExpanded && isChecklist && totalSteps > 0 && (
                  <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#1D2733] border border-white/15 text-xs">
                    <span className="font-mono-num font-bold text-[#FBB836]">
                      {doneSteps} / {totalSteps}{' '}
                      {lang === 'ar' ? 'خطوات مكتملة' : 'Steps Checked'}
                    </span>
                    {doneSteps > 0 && (
                      <button
                        type="button"
                        onClick={() => resetModuleSteps(mod)}
                        className="inline-flex items-center gap-1 text-white/75 hover:text-white"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>{lang === 'ar' ? 'إعادة' : 'Reset'}</span>
                      </button>
                    )}
                  </div>
                )}

                {/* Structured Content Sections */}
                {isExpanded && (
                  <div dir="ltr" className="space-y-4 pt-2 border-t border-white/15">
                    {mod.structured_content.map((sec, sIdx) => (
                      <div key={`${mod.id}-sec-${sIdx}`} className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="text-sm font-bold text-[#FBB836]">
                            {sec.heading}
                          </h4>
                          <button
                            type="button"
                            onClick={() => speakAnatomyTerm(sec.heading)}
                            aria-label={`Pronounce ${sec.heading}`}
                            className="btn-press min-h-[30px] min-w-[30px] flex items-center justify-center rounded-lg bg-[#1D2733] text-white/80 hover:text-[#FBB836]"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Key Bullet Points or Interactive Checklist Steps */}
                        <ul className="space-y-2">
                          {sec.key_points.map((point, pIdx) => {
                            const stepKey = `${mod.id}-${sIdx}-${pIdx}`;
                            const isChecked = !!checkedSteps[stepKey];

                            if (isChecklist) {
                              return (
                                <li key={stepKey}>
                                  <div
                                    className={`flex items-start justify-between gap-2 rounded-xl border p-2.5 transition-colors ${
                                      isChecked
                                        ? 'bg-[#1D2733] border-[#FBB836]'
                                        : 'bg-[#1D2733] border-white/15'
                                    }`}
                                  >
                                    <button
                                      type="button"
                                      onClick={() => toggleStep(stepKey)}
                                      className="flex-1 text-start flex items-start gap-2.5 min-h-[28px]"
                                    >
                                      {isChecked ? (
                                        <CheckSquare className="w-4 h-4 text-[#FBB836] shrink-0 mt-0.5" />
                                      ) : (
                                        <Square className="w-4 h-4 text-white/60 shrink-0 mt-0.5" />
                                      )}
                                      <span
                                        className={`text-xs sm:text-sm leading-relaxed ${
                                          isChecked
                                            ? 'line-through text-white/60'
                                            : 'text-white'
                                        }`}
                                      >
                                        {renderHighlightedLine(point)}
                                      </span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => speakAnatomyTerm(point)}
                                      aria-label="Pronounce step"
                                      className="btn-press min-h-[28px] min-w-[28px] shrink-0 flex items-center justify-center rounded-lg text-white/70 hover:text-[#FBB836]"
                                    >
                                      <Volume2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </li>
                              );
                            }

                            return (
                              <li
                                key={stepKey}
                                className="flex items-start justify-between gap-2 text-xs sm:text-sm text-white/90 leading-relaxed"
                              >
                                <div className="flex items-start gap-2 flex-1">
                                  <span className="text-[#FBB836] font-bold mt-0.5">•</span>
                                  <span>{renderHighlightedLine(point)}</span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => speakAnatomyTerm(point)}
                                  aria-label="Pronounce clinical point"
                                  className="btn-press min-h-[28px] min-w-[28px] shrink-0 flex items-center justify-center rounded-lg text-white/70 hover:text-[#FBB836]"
                                >
                                  <Volume2 className="w-3.5 h-3.5" />
                                </button>
                              </li>
                            );
                          })}
                        </ul>

                        {/* Optional Clinical Tip Callout */}
                        {sec.clinical_tip && (
                          <div className="flex items-start justify-between gap-2 rounded-xl bg-[#1D2733] border border-[#FBB836]/45 px-3 py-2.5 text-xs text-white leading-relaxed">
                            <div className="flex items-start gap-2">
                              <Lightbulb className="w-4 h-4 text-[#FBB836] shrink-0 mt-0.5" />
                              <span>{renderHighlightedLine(sec.clinical_tip)}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => speakAnatomyTerm(sec.clinical_tip || '')}
                              aria-label="Pronounce clinical tip"
                              className="btn-press min-h-[28px] min-w-[28px] shrink-0 flex items-center justify-center rounded-lg text-[#FBB836] hover:text-white"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
