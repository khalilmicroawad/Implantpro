import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  CheckSquare,
  Compass,
  Lock,
  Scan,
} from 'lucide-react';
import {
  SEED_CASES,
  SEED_CHECKLISTS,
  SEED_FLASHCARDS,
  SEED_LEVELS,
} from './data/seedData';
import {
  fetchAnatomyDiagrams,
  fetchAtlasFlashcards,
  fetchClinicalCases,
  fetchImplantModules,
  fetchRoadmapData,
  fetchSurgicalChecklists,
  SEED_IMPLANT_MODULES,
} from './lib/implantService';
import type {
  AnatomyDiagram,
  AnatomyLoadError,
  ClinicalCase,
  ImplantFlashcard,
  ImplantLesson,
  ImplantLevel,
  ImplantModule,
  Lang,
  StageNumber,
  SurgicalChecklist,
  TabId,
} from './types/implant';
import { AdminBuilderModal } from './components/AdminBuilderModal';
import { CaseSimulatorView } from './components/CaseSimulatorView';
import { ChecklistsView } from './components/ChecklistsView';
import { GlobalSearchBar } from './components/GlobalSearchBar';
import { LessonViewer } from './components/LessonViewer';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallBanner';
import { PureAnatomyGrid } from './components/PureAnatomyGrid';
import { RoadmapView } from './components/RoadmapView';
import { VisualAtlasView } from './components/VisualAtlasView';

const STORAGE_KEYS = {
  lang: 'implantpro_lang',
  completedLessons: 'implantpro_completed_lessons',
  completedDiagrams: 'implantpro_completed_diagrams_v1',
  completedModules: 'implantpro_completed_modules_v1',
  completedCases: 'implantpro_completed_cases',
  masteryPoints: 'implantpro_mastery_points',
  checklistState: 'implantpro_checklist_state',
};

export default function App() {
  const [lang] = useState<Lang>('en');

  const [activeTab, setActiveTab] = useState<TabId>('roadmap');
  const [selectedStage, setSelectedStage] = useState<StageNumber | null>(null);
  const [selectedLesson, setSelectedLesson] = useState<ImplantLesson | null>(null);
  const [focusedFlashcardId, setFocusedFlashcardId] = useState<string | null>(null);
  const [focusedDiagramId, setFocusedDiagramId] = useState<string | null>(null);
  const [focusedChecklist, setFocusedChecklist] = useState<{
    phase: 'preop' | 'intraop' | 'postop';
    itemId: string;
  } | null>(null);
  const [showAdminModal, setShowAdminModal] = useState(false);

  // Domain Data State (Hydrated from Supabase with graceful Local Mode fallback)
  const [levels, setLevels] = useState<ImplantLevel[]>(SEED_LEVELS);
  const [implantModules, setImplantModules] = useState<ImplantModule[]>(SEED_IMPLANT_MODULES);
  const [flashcards, setFlashcards] = useState<ImplantFlashcard[]>(SEED_FLASHCARDS);
  const [anatomyDiagrams, setAnatomyDiagrams] = useState<AnatomyDiagram[]>([]);
  const [anatomyLoading, setAnatomyLoading] = useState<boolean>(true);
  const [anatomyLocalMode, setAnatomyLocalMode] = useState<boolean>(false);
  const [anatomyError, setAnatomyError] = useState<AnatomyLoadError | null>(null);
  const [cases, setCases] = useState<ClinicalCase[]>(SEED_CASES);
  const [checklists, setChecklists] = useState<SurgicalChecklist[]>(SEED_CHECKLISTS);

  // Progress & Persistence
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.completedLessons) || '[]');
    } catch {
      return [];
    }
  });

  const [completedDiagramIds, setCompletedDiagramIds] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.completedDiagrams) || '[]');
    } catch {
      return [];
    }
  });

  const [completedModuleIds, setCompletedModuleIds] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.completedModules) || '[]');
    } catch {
      return [];
    }
  });

  const [completedCaseIds, setCompletedCaseIds] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.completedCases) || '[]');
    } catch {
      return [];
    }
  });

  const [masteryPoints, setMasteryPoints] = useState<number>(() => {
    return Number(localStorage.getItem(STORAGE_KEYS.masteryPoints) || '0');
  });

  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.checklistState) || '{}');
    } catch {
      return {};
    }
  });

  // Sync HTML lang and dir attributes dynamically for Arabic RTL / English LTR
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    localStorage.setItem(STORAGE_KEYS.lang, lang);
  }, [lang]);

  const loadAllSupabaseData = useCallback(async () => {
    setAnatomyLoading(true);
    const [roadmapRes, modulesRes, atlasRes, diagramsRes, casesRes, checklistsRes] = await Promise.all([
      fetchRoadmapData(),
      fetchImplantModules(),
      fetchAtlasFlashcards(),
      fetchAnatomyDiagrams(),
      fetchClinicalCases(),
      fetchSurgicalChecklists(),
    ]);
    setLevels(roadmapRes.levels);
    setImplantModules(modulesRes.modules);
    setFlashcards(atlasRes.flashcards);
    setAnatomyDiagrams(diagramsRes.diagrams);
    setAnatomyLocalMode(Boolean(diagramsRes.localMode));
    setAnatomyError(
      diagramsRes.error
        ? {
            message: diagramsRes.error,
            code: diagramsRes.errorCode,
            details: diagramsRes.errorDetails,
            rawError: diagramsRes.rawError,
          }
        : null
    );
    setAnatomyLoading(false);
    setCases(casesRes.cases);
    setChecklists(checklistsRes.checklists);
  }, []);

  useEffect(() => {
    loadAllSupabaseData();
  }, [loadAllSupabaseData]);

  const handleMarkLessonComplete = (lessonId: string) => {
    setCompletedLessonIds((prev) => {
      const next = prev.includes(lessonId) ? prev : [...prev, lessonId];
      localStorage.setItem(STORAGE_KEYS.completedLessons, JSON.stringify(next));
      return next;
    });
  };

  const handleEarnCasePoints = (caseId: string, points: number) => {
    setCompletedCaseIds((prev) => {
      if (prev.includes(caseId)) return prev;
      const next = [...prev, caseId];
      localStorage.setItem(STORAGE_KEYS.completedCases, JSON.stringify(next));
      setMasteryPoints((pts) => {
        const updated = pts + points;
        localStorage.setItem(STORAGE_KEYS.masteryPoints, String(updated));
        return updated;
      });
      return next;
    });
  };

  const handleToggleChecklistItem = (itemId: string) => {
    setCheckedIds((prev) => {
      const next = { ...prev, [itemId]: !prev[itemId] };
      localStorage.setItem(STORAGE_KEYS.checklistState, JSON.stringify(next));
      return next;
    });
  };

  const handleResetChecklist = (itemIds: string[]) => {
    setCheckedIds((prev) => {
      const next = { ...prev };
      for (const id of itemIds) {
        delete next[id];
      }
      localStorage.setItem(STORAGE_KEYS.checklistState, JSON.stringify(next));
      return next;
    });
  };

  const handleMarkDiagramComplete = (diagramId: string) => {
    setCompletedDiagramIds((prev) => {
      if (prev.includes(diagramId)) return prev;
      const next = [...prev, diagramId];
      localStorage.setItem(STORAGE_KEYS.completedDiagrams, JSON.stringify(next));
      return next;
    });
  };

  const handleToggleDiagramComplete = (diagramId: string) => {
    setCompletedDiagramIds((prev) => {
      const next = prev.includes(diagramId)
        ? prev.filter((id) => id !== diagramId)
        : [...prev, diagramId];
      localStorage.setItem(STORAGE_KEYS.completedDiagrams, JSON.stringify(next));
      return next;
    });
  };

  const handleMarkModuleComplete = (moduleId: string) => {
    setCompletedModuleIds((prev) => {
      if (prev.includes(moduleId)) return prev;
      const next = [...prev, moduleId];
      localStorage.setItem(STORAGE_KEYS.completedModules, JSON.stringify(next));
      return next;
    });
  };

  const handleToggleModuleComplete = (moduleId: string) => {
    setCompletedModuleIds((prev) => {
      const next = prev.includes(moduleId)
        ? prev.filter((id) => id !== moduleId)
        : [...prev, moduleId];
      localStorage.setItem(STORAGE_KEYS.completedModules, JSON.stringify(next));
      return next;
    });
  };

  const handleTabSwitch = (tab: TabId) => {
    setSelectedLesson(null);
    if (tab === 'roadmap') {
      setSelectedStage(null);
    }
    setFocusedFlashcardId(null);
    setFocusedDiagramId(null);
    setFocusedChecklist(null);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const navItems: Array<{
    id: TabId;
    ar: string;
    en: string;
    Icon: typeof Compass;
  }> = [
    { id: 'roadmap', ar: 'المنهج', en: 'Roadmap', Icon: Compass },
    { id: 'anatomy', ar: 'التشريح', en: 'Anatomy', Icon: Scan },
    { id: 'simulator', ar: 'الحالات', en: 'Simulator', Icon: Activity },
    { id: 'checklists', ar: 'القوائم', en: 'Checklists', Icon: CheckSquare },
  ];

  return (
    <div className="min-h-dvh bg-[#1D2733] text-white flex flex-col">
      {/* Clean Single-Row Top Header with Implantium Logo & Scrollable Stage 1–6 Switcher */}
      <header className="sticky top-0 z-30 min-h-[56px] bg-[#1D2733] border-b border-white/15">
        <div className="max-w-7xl mx-auto h-14 px-3 sm:px-6 flex items-center justify-between gap-2.5 sm:gap-4">
          <button
            type="button"
            onClick={() => handleTabSwitch('roadmap')}
            className="text-base sm:text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 flex items-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FBB836] rounded-lg"
          >
            <svg viewBox="0 0 28 28" className="w-6 h-6 shrink-0" aria-hidden="true">
              <rect width="28" height="28" rx="6" fill="#0A4366" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
              <path d="M10 6H18L17 10H11L10 6Z" fill="#FFFFFF" />
              <rect x="11" y="11" width="6" height="2" fill="#FBB836" />
              <path d="M11 14H17L15.8 22H12.2L11 14Z" fill="#FBB836" />
            </svg>
            <span>Implantium</span>
          </button>

          {/* Horizontal Scrollable Stage Switcher (Stage 1 to Stage 6) */}
          <nav
            aria-label="Clinical Stages"
            className="flex-1 min-w-0 flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1"
          >
            {([1, 2, 3, 4, 5, 6] as StageNumber[]).map((stageNum) => {
              const isStageActive =
                !selectedLesson &&
                ((activeTab === 'roadmap' && selectedStage === stageNum) ||
                  (activeTab === 'anatomy' && stageNum === 1));

              return (
                <button
                  key={stageNum}
                  type="button"
                  onClick={() => {
                    setSelectedLesson(null);
                    setFocusedFlashcardId(null);
                    setFocusedDiagramId(null);
                    setFocusedChecklist(null);
                    setActiveTab('roadmap');
                    setSelectedStage(stageNum);
                    window.scrollTo({ top: 0, behavior: 'auto' });
                  }}
                  className={`btn-press min-h-[34px] px-3 py-1 rounded-full border text-xs whitespace-nowrap shrink-0 transition-colors ${
                    isStageActive
                      ? 'bg-[#FBB836] border-[#FBB836] text-[#1D2733] font-bold'
                      : 'bg-[#0A4366] border-white/15 text-white/80 hover:text-white hover:border-[#FBB836]/60 font-medium'
                  }`}
                >
                  Stage {stageNum}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <GlobalSearchBar
              levels={levels}
              flashcards={flashcards}
              anatomyDiagrams={anatomyDiagrams}
              checklists={checklists}
              lang={lang}
              onSelectLesson={(lesson) => {
                setSelectedLesson(lesson);
                window.scrollTo({ top: 0, behavior: 'auto' });
              }}
              onSelectFlashcard={(cardId) => {
                setSelectedLesson(null);
                setFocusedDiagramId(null);
                setFocusedFlashcardId(cardId);
                setActiveTab('atlas');
                window.scrollTo({ top: 0, behavior: 'auto' });
              }}
              onSelectAnatomyDiagram={(diagramId) => {
                setSelectedLesson(null);
                setFocusedFlashcardId(null);
                setFocusedDiagramId(diagramId);
                setActiveTab('anatomy');
                window.scrollTo({ top: 0, behavior: 'auto' });
              }}
              onSelectChecklistItem={(phase, itemId) => {
                setSelectedLesson(null);
                setFocusedChecklist({ phase, itemId });
                setActiveTab('checklists');
              }}
            />

            <PWAInstallButton lang={lang} />

            <button
              type="button"
              onClick={() => setShowAdminModal(true)}
              aria-label="Admin Content Builder"
              className="btn-press min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg bg-[#0A4366] border border-white/15 text-white/80 hover:text-[#FBB836] hover:border-[#FBB836] shrink-0"
            >
              <Lock className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Lazy-Loaded Tab Content (Inactive tabs unmount cleanly) */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-5 pb-24">
        {selectedLesson ? (
          <LessonViewer
            lesson={selectedLesson}
            anatomyDiagrams={anatomyDiagrams}
            anatomyLoading={anatomyLoading}
            anatomyError={anatomyError}
            onRetryAnatomy={loadAllSupabaseData}
            isCompleted={completedLessonIds.includes(selectedLesson.id)}
            onMarkComplete={handleMarkLessonComplete}
            onBack={() => setSelectedLesson(null)}
            lang={lang}
          />
        ) : activeTab === 'roadmap' ? (
          <RoadmapView
            selectedStage={selectedStage}
            onSelectStage={(stage) => {
              setSelectedStage(stage);
              window.scrollTo({ top: 0, behavior: 'auto' });
            }}
            anatomyDiagrams={anatomyDiagrams}
            anatomyLoading={anatomyLoading}
            anatomyLocalMode={anatomyLocalMode}
            anatomyError={anatomyError}
            onRetryAnatomy={loadAllSupabaseData}
            implantModules={implantModules}
            completedDiagramIds={completedDiagramIds}
            completedModuleIds={completedModuleIds}
            onToggleDiagramComplete={handleToggleDiagramComplete}
            onMarkDiagramComplete={handleMarkDiagramComplete}
            onToggleModuleComplete={handleToggleModuleComplete}
            onMarkModuleComplete={handleMarkModuleComplete}
            lang={lang}
          />
        ) : activeTab === 'anatomy' ? (
          <PureAnatomyGrid
            diagrams={anatomyDiagrams}
            loading={anatomyLoading}
            localMode={anatomyLocalMode}
            error={anatomyError}
            onRetry={loadAllSupabaseData}
            lang={lang}
            focusedDiagramId={focusedDiagramId}
            onClearFocusedDiagram={() => setFocusedDiagramId(null)}
            completedDiagramIds={completedDiagramIds}
            onToggleDiagramComplete={handleToggleDiagramComplete}
            onMarkDiagramComplete={handleMarkDiagramComplete}
            onBackToRoadmap={() => handleTabSwitch('roadmap')}
            onGoToNextStage={() => {
              setActiveTab('roadmap');
              setSelectedStage(2);
              window.scrollTo({ top: 0, behavior: 'auto' });
            }}
          />
        ) : activeTab === 'atlas' ? (
          <VisualAtlasView
            flashcards={flashcards}
            anatomyDiagrams={anatomyDiagrams}
            anatomyLoading={anatomyLoading}
            anatomyError={anatomyError}
            onRetryAnatomy={loadAllSupabaseData}
            lang={lang}
            focusedFlashcardId={focusedFlashcardId}
            onClearFocusedFlashcard={() => setFocusedFlashcardId(null)}
            focusedDiagramId={focusedDiagramId}
            onClearFocusedDiagram={() => setFocusedDiagramId(null)}
          />
        ) : activeTab === 'simulator' ? (
          <CaseSimulatorView
            cases={cases}
            masteryPoints={masteryPoints}
            onEarnPoints={handleEarnCasePoints}
            completedCaseIds={completedCaseIds}
            lang={lang}
          />
        ) : (
          <ChecklistsView
            checklists={checklists}
            checkedIds={checkedIds}
            onToggleItem={handleToggleChecklistItem}
            onResetChecklist={handleResetChecklist}
            lang={lang}
            focusedPhase={focusedChecklist?.phase ?? null}
            focusedItemId={focusedChecklist?.itemId ?? null}
          />
        )}
      </main>

      {/* Fixed Bottom Navigation Bar */}
      <nav
        aria-label={lang === 'ar' ? 'التنقل الرئيسي' : 'Primary Navigation'}
        className="fixed bottom-0 left-0 right-0 z-30 h-[68px] bg-[#1D2733] border-t border-white/15 px-2 py-1.5"
      >
        <div className="max-w-3xl mx-auto h-full grid grid-cols-4 items-center gap-1.5">
          {navItems.map(({ id, ar, en, Icon }) => {
            const isActive = activeTab === id && !selectedLesson;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleTabSwitch(id)}
                className={`btn-press min-h-[48px] h-full flex flex-col items-center justify-center gap-1 rounded-xl border transition-colors ${
                  isActive
                    ? 'bg-[#FBB836] border-[#FBB836] text-[#1D2733] font-bold'
                    : 'bg-[#0A4366] border-white/15 text-white hover:border-[#FBB836]/70'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-xs font-bold whitespace-nowrap">
                  {lang === 'ar' ? ar : en}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      <OfflineIndicator lang={lang} />

      <AdminBuilderModal
        open={showAdminModal}
        onClose={() => setShowAdminModal(false)}
        anatomyDiagrams={anatomyDiagrams}
        implantModules={implantModules}
        onDiagramsSynced={(synced) => {
          setAnatomyDiagrams(synced);
          setAnatomyError(null);
          setAnatomyLoading(false);
        }}
        onModulePublished={(mod) => {
          setImplantModules((prev) =>
            [...prev.filter((m) => m.id !== mod.id), mod].sort((a, b) =>
              a.stage_number !== b.stage_number
                ? a.stage_number - b.stage_number
                : a.order_index - b.order_index
            )
          );
        }}
        onModuleDeleted={(id) => {
          setImplantModules((prev) => prev.filter((m) => m.id !== id));
        }}
        onRefreshData={loadAllSupabaseData}
        lang={lang}
      />
    </div>
  );
}
