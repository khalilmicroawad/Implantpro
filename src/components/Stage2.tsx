import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  FolderPlus,
  GitFork,
  ListOrdered,
  Ruler,
  Scan,
  UserCheck,
  type LucideIcon,
} from 'lucide-react';
import { MedicallyCompromisedMindMap } from './MedicallyCompromisedMindMap';
import {
  FALLBACK_STAGE2_MODULES,
  Stage2ModulesSection,
  fetchStage2Modules,
  type Stage2ModuleRow,
} from './Stage2ModulesSection';

type Stage2SectionId =
  | 'treatment-sequence'
  | 'vital-signs'
  | 'medical-mind-map'
  | 'systemic-selection'
  | 'local-bone-factors'
  | 'cbct-3d-imaging'
  | 'additional-modules';

interface HubCategoryCard {
  id: Stage2SectionId;
  stepNumber: string;
  title: string;
  subtitle: string;
  Icon: LucideIcon;
  moduleOrders?: number[];
  isMindMap?: boolean;
  isAdditional?: boolean;
}

const STAGE2_HUB_CATEGORIES: HubCategoryCard[] = [
  {
    id: 'treatment-sequence',
    stepNumber: '01',
    title: 'Treatment Sequence',
    subtitle: '6-Phase Implant Workflow',
    Icon: ListOrdered,
    moduleOrders: [3],
  },
  {
    id: 'vital-signs',
    stepNumber: '02',
    title: 'Pre-Op Vital Signs',
    subtitle: 'Systemic Chairside Gate',
    Icon: Activity,
    moduleOrders: [1],
  },
  {
    id: 'medical-mind-map',
    stepNumber: '03',
    title: 'Medical Mind Map',
    subtitle: 'Compromised Patients Tree',
    Icon: GitFork,
    isMindMap: true,
  },
  {
    id: 'systemic-selection',
    stepNumber: '04',
    title: 'Systemic Selection',
    subtitle: 'Age, Habits & Risk Factors',
    Icon: UserCheck,
    moduleOrders: [5, 6],
  },
  {
    id: 'local-bone-factors',
    stepNumber: '05',
    title: 'Local & Bone Factors',
    subtitle: 'Saddle, Volume & Angulation',
    Icon: Ruler,
    moduleOrders: [4, 7],
  },
  {
    id: 'cbct-3d-imaging',
    stepNumber: '06',
    title: 'CBCT & 3D Imaging',
    subtitle: 'Presurgical 3D Guidelines',
    Icon: Scan,
    moduleOrders: [2],
  },
];

export const Stage2: React.FC = () => {
  const [modules, setModules] = useState<Stage2ModuleRow[]>(() =>
    [...FALLBACK_STAGE2_MODULES].sort((a, b) => a.module_order - b.module_order)
  );
  const [activeSectionId, setActiveSectionId] = useState<Stage2SectionId | null>(null);

  useEffect(() => {
    let active = true;
    fetchStage2Modules().then((rows) => {
      if (!active) return;
      setModules(rows);
    });
    return () => {
      active = false;
    };
  }, []);

  const additionalModules = useMemo(
    () =>
      modules
        .filter((m) => m.module_order > 7)
        .sort((a, b) => a.module_order - b.module_order),
    [modules]
  );

  const visibleHubCards = useMemo<HubCategoryCard[]>(() => {
    if (additionalModules.length === 0) return STAGE2_HUB_CATEGORIES;
    return [
      ...STAGE2_HUB_CATEGORIES,
      {
        id: 'additional-modules',
        stepNumber: '07',
        title: 'Additional Modules',
        subtitle: `${additionalModules.length} Extra Stage 2 ${additionalModules.length === 1 ? 'Module' : 'Modules'}`,
        Icon: FolderPlus,
        isAdditional: true,
      },
    ];
  }, [additionalModules.length]);

  const activeCategory = useMemo(
    () => visibleHubCards.find((c) => c.id === activeSectionId) ?? null,
    [visibleHubCards, activeSectionId]
  );

  const activeModules = useMemo(() => {
    if (!activeCategory) return [];
    if (activeCategory.isAdditional) return additionalModules;
    const allowedOrders = activeCategory.moduleOrders;
    if (!allowedOrders || allowedOrders.length === 0) return [];
    return modules
      .filter((m) => allowedOrders.includes(m.module_order))
      .sort((a, b) => {
        const idxA = allowedOrders.indexOf(a.module_order);
        const idxB = allowedOrders.indexOf(b.module_order);
        if (idxA !== idxB) return idxA - idxB;
        return a.module_order - b.module_order;
      });
  }, [activeCategory, additionalModules, modules]);

  const handleOpenSection = (sectionId: Stage2SectionId) => {
    setActiveSectionId(sectionId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToHub = () => {
    setActiveSectionId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getCardMetaText = (card: HubCategoryCard): string => {
    if (card.isMindMap) return '8 Systems · Interactive Tree';
    if (card.isAdditional) {
      return `${additionalModules.length} ${additionalModules.length === 1 ? 'Module' : 'Modules'}`;
    }
    const matching = modules.filter((m) => card.moduleOrders?.includes(m.module_order));
    const topicCount = matching.reduce((acc, m) => acc + (m.items?.length ?? 0), 0);
    if (topicCount > 0) {
      return `${matching.length} ${matching.length === 1 ? 'Module' : 'Modules'} · ${topicCount} Topics`;
    }
    return `${matching.length} ${matching.length === 1 ? 'Module' : 'Modules'}`;
  };

  if (activeCategory) {
    return (
      <div dir="ltr" className="space-y-4 text-left">
        {/* Sticky Sub-View Navigation Bar */}
        <div className="sticky top-0 z-30 bg-[#1E2229]/95 backdrop-blur-md border-b border-[#F5EFE6]/15 py-2.5">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleBackToHub}
              className="btn-press min-h-[40px] px-4 py-2 rounded-full bg-[#0F3460] hover:opacity-90 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-opacity"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span>All Stage 2 Sections</span>
            </button>

            <h2 className="text-sm sm:text-base font-bold text-[#F5EFE6] truncate min-w-0 text-right">
              {activeCategory.title}
            </h2>
          </div>
        </div>

        {/* Sub-View Content */}
        {activeCategory.isMindMap ? (
          <MedicallyCompromisedMindMap />
        ) : (
          <Stage2ModulesSection
            modules={activeModules}
            sectionTitle={activeCategory.title}
            sectionSubtitle={activeCategory.subtitle}
            defaultExpandAll
          />
        )}
      </div>
    );
  }

  return (
    <section dir="ltr" className="space-y-4 text-left">
      {/* Stage 2 Icon Grid Hub Header */}
      <div className="bg-[#0F3460] border border-[#F5EFE6]/15 rounded-2xl p-4 sm:p-5 text-white">
        <div className="space-y-1">
          <div className="text-xs font-mono-num font-bold text-[#DBEAFE] tabular-nums">
            Stage 2 · {visibleHubCards.length} Clinical Sections
          </div>
          <h1 className="text-lg sm:text-xl font-bold text-white leading-snug text-balance">
            Pretreatment Evaluation & Case Selection Hub
          </h1>
          <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
            Follow the sequential clinical workflow below to evaluate systemic stability, medical risks, local bone anatomy, and 3D CBCT safety margins.
          </p>
        </div>
      </div>

      {/* 2-Column Mobile / 3-Column Desktop Icon Grid Hub */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
        {visibleHubCards.map((card) => {
          const IconComponent = card.Icon;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => handleOpenSection(card.id)}
              className="btn-press group bg-[#F5EFE6] border border-[#0F3460]/20 hover:border-[#0F3460] active:scale-[0.98] rounded-2xl p-4 sm:p-5 text-left flex flex-col justify-between gap-3.5 min-h-[152px] transition-all"
            >
              <div className="flex items-start justify-between gap-2 w-full">
                <div className="w-11 h-11 rounded-xl bg-[#0F3460] text-white flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <IconComponent className="w-5 h-5" />
                </div>
                <span className="font-mono-num tabular-nums text-xs font-bold text-[#0F3460]/70">
                  {card.stepNumber}
                </span>
              </div>

              <div className="space-y-1 min-w-0 w-full">
                <h2 className="text-sm sm:text-base font-bold text-[#0F3460] leading-snug whitespace-normal break-words">
                  {card.title}
                </h2>
                <p className="text-xs text-[#1E2229]/75 leading-relaxed whitespace-normal break-words">
                  {card.subtitle}
                </p>
                <div className="pt-1 text-[11px] font-mono-num tabular-nums font-medium text-[#1E2229]/60">
                  {getCardMetaText(card)}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};

export default Stage2;
