import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, CheckSquare, Layers, Search, X } from 'lucide-react';
import type {
  AnatomyDiagram,
  ImplantFlashcard,
  ImplantLesson,
  ImplantLevel,
  Lang,
  SurgicalChecklist,
} from '../types/implant';
import { pickText } from '../types/implant';

interface GlobalSearchBarProps {
  levels: ImplantLevel[];
  flashcards: ImplantFlashcard[];
  anatomyDiagrams: AnatomyDiagram[];
  checklists: SurgicalChecklist[];
  lang: Lang;
  onSelectLesson: (lesson: ImplantLesson) => void;
  onSelectFlashcard: (cardId: string) => void;
  onSelectAnatomyDiagram: (diagramId: string) => void;
  onSelectChecklistItem: (phase: 'preop' | 'intraop' | 'postop', itemId: string) => void;
}

export const GlobalSearchBar: React.FC<GlobalSearchBarProps> = ({
  levels,
  flashcards,
  anatomyDiagrams,
  checklists,
  lang,
  onSelectLesson,
  onSelectFlashcard,
  onSelectAnatomyDiagram,
  onSelectChecklistItem,
}) => {
  const [query, setQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const mobileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDropdownOpen(false);
        setMobileExpanded(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, []);

  useEffect(() => {
    if (mobileExpanded) {
      mobileInputRef.current?.focus();
    }
  }, [mobileExpanded]);

  const normalizedQuery = query.trim().toLowerCase();

  const results = useMemo(() => {
    if (normalizedQuery.length < 1) {
      return { lessons: [], diagrams: [], cards: [], checklistItems: [] };
    }

    const matchesText = (...fields: Array<string | undefined>) =>
      fields.some((f) => (f ? f.toLowerCase().includes(normalizedQuery) : false));

    const lessonMatches: Array<{ lesson: ImplantLesson; levelNum: number }> = [];
    for (const lvl of levels) {
      for (const lesson of lvl.lessons) {
        const pearlText = lesson.pearls.map((p) => `${p.ar} ${p.en}`).join(' ');
        if (
          matchesText(
            lesson.title.ar,
            lesson.title.en,
            lesson.summary.ar,
            lesson.summary.en,
            pearlText
          )
        ) {
          lessonMatches.push({ lesson, levelNum: lvl.level_number });
        }
      }
    }

    // Merge atlas flashcards and lesson flashcards without duplicates
    const seenCardIds = new Set<string>();
    const allCards: ImplantFlashcard[] = [];
    for (const fc of flashcards) {
      if (!seenCardIds.has(fc.id)) {
        seenCardIds.add(fc.id);
        allCards.push(fc);
      }
    }
    for (const lvl of levels) {
      for (const lesson of lvl.lessons) {
        for (const fc of lesson.flashcards) {
          if (!seenCardIds.has(fc.id)) {
            seenCardIds.add(fc.id);
            allCards.push(fc);
          }
        }
      }
    }

    const cardMatches = allCards.filter((c) =>
      matchesText(
        c.title.ar,
        c.title.en,
        c.subtitle.ar,
        c.subtitle.en,
        c.diameter,
        c.clinicalUsage.ar,
        c.clinicalUsage.en,
        c.anatomy_system
      )
    );

    const checklistMatches: Array<{
      phase: 'preop' | 'intraop' | 'postop';
      checklistTitle: string;
      id: string;
      text: string;
      criticalSpec?: string;
    }> = [];

    for (const list of checklists) {
      for (const item of list.items) {
        if (
          matchesText(
            item.text.ar,
            item.text.en,
            item.criticalSpec,
            list.title.ar,
            list.title.en
          )
        ) {
          checklistMatches.push({
            phase: list.phase,
            checklistTitle: pickText(list.title, lang),
            id: item.id,
            text: pickText(item.text, lang),
            criticalSpec: item.criticalSpec,
          });
        }
      }
    }

    const diagramMatches = anatomyDiagrams.filter((d) => {
      const labelText = d.labels.map((l) => `${l.label_ar} ${l.label_en}`).join(' ');
      return matchesText(d.title_ar, d.title_en, d.slug, d.category, labelText);
    });

    return {
      lessons: lessonMatches.slice(0, 5),
      diagrams: diagramMatches.slice(0, 5),
      cards: cardMatches.slice(0, 5),
      checklistItems: checklistMatches.slice(0, 5),
    };
  }, [normalizedQuery, levels, flashcards, anatomyDiagrams, checklists, lang]);

  const totalResults =
    results.lessons.length +
    results.diagrams.length +
    results.cards.length +
    results.checklistItems.length;

  const clearAndClose = () => {
    setQuery('');
    setDropdownOpen(false);
    setMobileExpanded(false);
  };

  const renderDropdown = () => {
    if (!dropdownOpen || normalizedQuery.length === 0) return null;

    return (
      <div className="absolute top-full mt-2 inset-x-0 sm:w-[420px] sm:start-auto sm:end-0 z-50 bg-[#1E293B] border border-[#334155] rounded-xl shadow-2xl max-h-[70dvh] overflow-y-auto divide-y divide-[#334155]">
        {totalResults === 0 ? (
          <div className="p-4 text-xs text-slate-400 text-center">
            {lang === 'ar'
              ? `لا توجد نتائج مطابقة لـ "${query}"`
              : `No clinical matches for "${query}"`}
          </div>
        ) : (
          <>
            {results.lessons.length > 0 && (
              <div className="p-2">
                <div className="px-2 py-1 text-[11px] font-bold text-[#38BDF8] flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>{lang === 'ar' ? 'الدروس الجراحية' : 'Surgical Lessons'}</span>
                </div>
                {results.lessons.map(({ lesson, levelNum }) => (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => {
                      onSelectLesson(lesson);
                      clearAndClose();
                    }}
                    className="w-full text-start px-2.5 py-2 rounded-lg hover:bg-[#0F172A] transition-colors flex flex-col gap-0.5"
                  >
                    <span className="text-xs font-semibold text-white">
                      {pickText(lesson.title, lang)}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {lang === 'ar' ? `المستوى ${levelNum}` : `Level ${levelNum}`} ·{' '}
                      {pickText(lesson.summary, lang).slice(0, 72)}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {results.diagrams.length > 0 && (
              <div className="p-2">
                <div className="px-2 py-1 text-[11px] font-bold text-[#38BDF8] flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5" />
                  <span>{lang === 'ar' ? 'اللوحات التشريحية (دراسة ولعبة)' : 'Pure Anatomy Diagrams'}</span>
                </div>
                {results.diagrams.map((diag) => (
                  <button
                    key={diag.id}
                    type="button"
                    onClick={() => {
                      onSelectAnatomyDiagram(diag.id);
                      clearAndClose();
                    }}
                    className="w-full text-start px-2.5 py-2 rounded-lg hover:bg-[#0F172A] transition-colors flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-white truncate">
                        {diag.title_ar}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate">
                        {diag.title_en}
                      </div>
                    </div>
                    <span className="font-mono-num text-[11px] text-[#10B981] shrink-0">
                      {diag.labels.length} pins
                    </span>
                  </button>
                ))}
              </div>
            )}

            {results.cards.length > 0 && (
              <div className="p-2">
                <div className="px-2 py-1 text-[11px] font-bold text-[#10B981] flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5" />
                  <span>{lang === 'ar' ? 'التشريح والأدوات الجراحية' : 'Anatomy & Instruments'}</span>
                </div>
                {results.cards.map((card) => (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => {
                      onSelectFlashcard(card.id);
                      clearAndClose();
                    }}
                    className="w-full text-start px-2.5 py-2 rounded-lg hover:bg-[#0F172A] transition-colors flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-white truncate">
                        {pickText(card.title, lang)}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate">
                        {card.category === 'anatomy'
                          ? card.anatomy_system === 'muscles'
                            ? lang === 'ar'
                              ? 'العضلات'
                              : 'Muscles'
                            : card.anatomy_system === 'neurovascular'
                              ? lang === 'ar'
                                ? 'أوعية وأعصاب'
                                : 'Vessels & Nerves'
                              : lang === 'ar'
                                ? 'العظام'
                                : 'Bones'
                          : lang === 'ar'
                            ? 'الأدوات الجراحية'
                            : 'Instruments'}{' '}
                        · {pickText(card.subtitle, lang)}
                      </div>
                    </div>
                    <span className="font-mono-num text-[11px] text-[#38BDF8] shrink-0">
                      {card.diameter}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {results.checklistItems.length > 0 && (
              <div className="p-2">
                <div className="px-2 py-1 text-[11px] font-bold text-amber-400 flex items-center gap-1.5">
                  <CheckSquare className="w-3.5 h-3.5" />
                  <span>{lang === 'ar' ? 'قوائم التحقق الجراحية' : 'Surgical Checklists'}</span>
                </div>
                {results.checklistItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectChecklistItem(item.phase, item.id);
                      clearAndClose();
                    }}
                    className="w-full text-start px-2.5 py-2 rounded-lg hover:bg-[#0F172A] transition-colors flex flex-col gap-0.5"
                  >
                    <span className="text-xs text-slate-100 line-clamp-2">{item.text}</span>
                    <span className="text-[11px] text-slate-400">
                      {item.checklistTitle}
                      {item.criticalSpec ? ` · ${item.criticalSpec}` : ''}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    );
  };

  return (
    <div ref={containerRef} className="relative flex items-center">
      {/* Desktop / Tablet Compact Search Input */}
      <div className="hidden sm:flex items-center relative w-56 md:w-72">
        <Search className="w-4 h-4 text-slate-400 absolute start-3 pointer-events-none" />
        <input
          type="search"
          value={query}
          onFocus={() => setDropdownOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setDropdownOpen(true);
          }}
          placeholder={
            lang === 'ar' ? 'ابحث في الدروس، التشريح، القوائم...' : 'Search lessons, anatomy, checklists...'
          }
          aria-label={lang === 'ar' ? 'بحث شامل' : 'Global clinical search'}
          className="w-full h-[38px] bg-[#1E293B] border border-[#334155] focus:border-[#38BDF8] rounded-lg ps-9 pe-8 text-xs text-white placeholder:text-slate-400 focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label={lang === 'ar' ? 'مسح البحث' : 'Clear search'}
            className="absolute end-2 text-slate-400 hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
        {renderDropdown()}
      </div>

      {/* Mobile Search Trigger Icon */}
      <button
        type="button"
        onClick={() => {
          setMobileExpanded(true);
          setDropdownOpen(true);
        }}
        aria-label={lang === 'ar' ? 'بحث' : 'Search'}
        className="sm:hidden btn-press min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg bg-[#1E293B] border border-[#334155] text-slate-300 hover:text-white hover:border-[#38BDF8]"
      >
        <Search className="w-4 h-4" />
      </button>

      {/* Mobile Expanded Single-Row Header Overlay */}
      {mobileExpanded && (
        <div className="sm:hidden fixed top-0 left-0 right-0 h-14 z-50 bg-[#0F172A] border-b border-[#334155] px-3 flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#38BDF8] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={mobileInputRef}
              type="search"
              value={query}
              onFocus={() => setDropdownOpen(true)}
              onChange={(e) => {
                setQuery(e.target.value);
                setDropdownOpen(true);
              }}
              placeholder={
                lang === 'ar' ? 'ابحث في الدروس، التشريح، القوائم...' : 'Search lessons, anatomy, checklists...'
              }
              className="w-full h-[38px] bg-[#1E293B] border border-[#38BDF8] rounded-lg ps-9 pe-8 text-xs text-white placeholder:text-slate-400 focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label={lang === 'ar' ? 'مسح البحث' : 'Clear search'}
                className="absolute end-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
            {renderDropdown()}
          </div>
          <button
            type="button"
            onClick={clearAndClose}
            aria-label={lang === 'ar' ? 'إغلاق البحث' : 'Close Search'}
            className="btn-press min-h-[38px] px-2.5 rounded-lg bg-[#1E293B] border border-[#334155] text-xs font-semibold text-slate-200 shrink-0"
          >
            {lang === 'ar' ? 'إغلاق' : 'Close'}
          </button>
        </div>
      )}
    </div>
  );
};
