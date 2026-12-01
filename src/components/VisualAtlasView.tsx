import React, { useMemo, useState } from 'react';
import { Layers } from 'lucide-react';
import type {
  AnatomyDiagram,
  AnatomyLoadError,
  ImplantFlashcard,
  Lang,
  LocalizedText,
} from '../types/implant';
import { pickText } from '../types/implant';
import { AnatomyGallerySection } from './AnatomyGallerySection';
import { FlipFlashcardsDeck } from './FlipFlashcardsDeck';
import { PureAnatomyGrid } from './PureAnatomyGrid';

interface VisualAtlasViewProps {
  flashcards: ImplantFlashcard[];
  anatomyDiagrams: AnatomyDiagram[];
  anatomyLoading?: boolean;
  anatomyError?: AnatomyLoadError | null;
  onRetryAnatomy?: () => void;
  lang: Lang;
  focusedFlashcardId?: string | null;
  onClearFocusedFlashcard?: () => void;
  focusedDiagramId?: string | null;
  onClearFocusedDiagram?: () => void;
}

interface JawStructureInfo {
  id: string;
  layer: 'cortical' | 'nerves' | 'sinus' | 'implants';
  title: LocalizedText;
  spec: string;
  detail: LocalizedText;
}

const JAW_STRUCTURES: JawStructureInfo[] = [
  {
    id: 'struct-sinus',
    layer: 'sinus',
    title: { ar: 'الجيب الفكي وغشاء شنايدر (Maxillary Sinus)', en: 'Maxillary Sinus & Schneiderian Membrane' },
    spec: 'RBH ≥ 5mm Crestal · < 4mm Lateral',
    detail: {
      ar: 'تجويف هوائي مبطن بغشاء مخاطي تنفسي سماكته 0.8–1.5 مم. يتطلب تقييم الحواجز العظمية (Septa) والشريان PSAA في CBCT.',
      en: 'Pneumatized cavity lined by 0.8–1.5 mm respiratory mucosa. Assess CBCT for Underwood septa and lateral wall PSAA artery.',
    },
  },
  {
    id: 'struct-cortical',
    layer: 'cortical',
    title: { ar: 'الصفيحة القشرية السنخية (Cortical Bone)', en: 'Alveolar Cortical Plates & Density' },
    spec: 'Buccal/Lingual ≥ 1.5 mm',
    detail: {
      ar: 'يجب الحفاظ على سماكة عظمية ≥ 1.5 مم دهليزياً ولسانياً حول الغرسة لضمان التروية الدموية ومنع الانحسار.',
      en: 'Preserve ≥ 1.5 mm buccal and lingual cortical plates around the fixture to maintain periosteal vascularization.',
    },
  },
  {
    id: 'struct-ian',
    layer: 'nerves',
    title: { ar: 'العصب السنخي السفلي والشريان تحت اللسان', en: 'IAN Canal, Mental Loop & Sublingual Artery' },
    spec: 'Safety Clearance ≥ 2.0 mm',
    detail: {
      ar: 'أقصى عمق حفر مسموح يجب أن يبقي 2.0 مم فوق سقف القناة العصبية. تجنب تقعر الحفرة اللسانية لحماية الشريان تحت اللسان.',
      en: 'Stop osteotomy ≥ 2.0 mm superior to the IAN canal roof; palpate lingual concavity to protect sublingual arterial branches.',
    },
  },
  {
    id: 'struct-zones',
    layer: 'implants',
    title: { ar: 'مناطق تموضع الغرسات الآمنة (Implant Zones)', en: 'Safe Prosthetic Implant Placement Zones' },
    spec: '1.5 mm Tooth · 3.0 mm Inter-Implant',
    detail: {
      ar: 'التزم بهامش 1.5 مم عن جذر السن المجاور و 3.0 مم بين الغرسات المتجاورة مع محور تعويضي يخرج من الحفرة المركزية.',
      en: 'Maintain ≥ 1.5 mm from adjacent tooth roots and ≥ 3.0 mm inter-implant spacing along the restorative central fossa axis.',
    },
  },
];

export const VisualAtlasView: React.FC<VisualAtlasViewProps> = ({
  flashcards,
  anatomyDiagrams,
  anatomyLoading,
  anatomyError,
  onRetryAnatomy,
  lang,
  focusedFlashcardId,
  onClearFocusedFlashcard,
  focusedDiagramId,
  onClearFocusedDiagram,
}) => {
  const [libraryScope, setLibraryScope] = useState<'all' | 'anatomy' | 'instruments'>('all');
  const [layers, setLayers] = useState({
    cortical: true,
    nerves: true,
    sinus: true,
    implants: true,
  });
  const [selectedStruct, setSelectedStruct] = useState<JawStructureInfo>(JAW_STRUCTURES[2]);

  const anatomyCards = useMemo(
    () => flashcards.filter((c) => c.category === 'anatomy'),
    [flashcards]
  );
  const instrumentCards = useMemo(
    () => flashcards.filter((c) => c.category === 'instruments'),
    [flashcards]
  );

  // If Global Search selected an instrument card, ensure instruments section is visible
  const focusedIsInstrument = useMemo(
    () => !!focusedFlashcardId && instrumentCards.some((c) => c.id === focusedFlashcardId),
    [focusedFlashcardId, instrumentCards]
  );
  const effectiveScope = focusedIsInstrument && libraryScope === 'anatomy' ? 'all' : libraryScope;

  const toggleLayer = (key: keyof typeof layers) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div dir="ltr" className="space-y-6 text-left">
      {/* Interactive Multi-Layer Surgical Jaw Diagram */}
      <section className="bg-[#F5EFE6] border border-[#0F3460]/20 rounded-2xl overflow-hidden text-[#1E2229]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 bg-[#0F3460] text-white border-b border-[#F5EFE6]/15">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#DBEAFE] font-semibold">
              <Layers className="w-4 h-4" />
              <span>Layered Anatomical Jaw Diagram</span>
            </div>
            <h2 className="text-base sm:text-lg font-bold text-white mt-0.5">
              Interactive Maxillo-Mandibular Layers &amp; Implant Zones
            </h2>
          </div>

          {/* Layer Toggles */}
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { key: 'cortical', en: 'Cortical Bone' },
                { key: 'nerves', en: 'Nerves & Vessels' },
                { key: 'sinus', en: 'Maxillary Sinus' },
                { key: 'implants', en: 'Implant Zones' },
              ] as const
            ).map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => toggleLayer(item.key)}
                className={`btn-press min-h-[38px] px-3 py-1.5 rounded-lg border text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
                  layers[item.key]
                    ? 'bg-[#F5EFE6] border-[#F5EFE6] text-[#1E2229]'
                    : 'bg-[#1E2229] border-[#F5EFE6]/15 text-white/80 hover:text-white'
                }`}
              >
                {item.en}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Interactive SVG Canvas */}
          <div className="lg:col-span-7 bg-[#1E2229] p-4 sm:p-5 flex items-center justify-center border-b lg:border-b-0 lg:border-e border-[#0F3460]/20">
            <svg viewBox="0 0 560 320" className="w-full max-w-[560px] h-auto select-none" role="img" aria-label="Maxilla and Mandible Anatomical Layers">
              {/* Background grid */}
              <defs>
                <pattern id="atlasGrid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#0F3460" strokeWidth="0.8" />
                </pattern>
              </defs>
              <rect width="560" height="320" fill="url(#atlasGrid)" rx="8" />

              {/* Cortical Bone Layer */}
              {layers.cortical && (
                <g
                  onClick={() => setSelectedStruct(JAW_STRUCTURES[1])}
                  className="cursor-pointer"
                >
                  {/* Maxilla */}
                  <path
                    d="M70 40 H470 L460 125 Q300 135 120 125 L70 40 Z"
                    fill="#0F3460"
                    stroke="#F5EFE6"
                    strokeOpacity="0.65"
                    strokeWidth="2"
                  />
                  {/* Mandible */}
                  <path
                    d="M80 185 Q280 198 465 170 L495 95 L525 110 L490 250 Q280 288 70 255 Z"
                    fill="#0F3460"
                    stroke="#F5EFE6"
                    strokeOpacity="0.85"
                    strokeWidth="2"
                  />
                  <text x="92" y="114" fill="#F5EFE6" fillOpacity="0.8" fontSize="10" fontFamily="monospace">MAXILLARY CREST</text>
                  <text x="92" y="206" fill="#F5EFE6" fillOpacity="0.8" fontSize="10" fontFamily="monospace">MANDIBULAR CORTEX (D1/D2)</text>
                </g>
              )}

              {/* Maxillary Sinus Layer */}
              {layers.sinus && (
                <g
                  onClick={() => setSelectedStruct(JAW_STRUCTURES[0])}
                  className="cursor-pointer"
                >
                  <path
                    d="M270 52 C330 46 420 56 432 88 C438 106 398 114 340 112 C292 110 258 94 270 52 Z"
                    fill="#DC2626"
                    fillOpacity="0.28"
                    stroke="#FCA5A5"
                    strokeWidth="2.5"
                  />
                  <text x="348" y="84" textAnchor="middle" fill="#FEE2E2" fontSize="10" fontWeight="bold">
                    MAXILLARY SINUS
                  </text>
                </g>
              )}

              {/* Implant Placement Zones */}
              {layers.implants && (
                <g
                  onClick={() => setSelectedStruct(JAW_STRUCTURES[3])}
                  className="cursor-pointer"
                >
                  {/* Maxillary Anterior/Premolar Zone */}
                  <rect x="175" y="68" width="18" height="58" rx="3" fill="#059669" fillOpacity="0.3" stroke="#6EE7B7" strokeWidth="2" />
                  <line x1="175" y1="84" x2="193" y2="82" stroke="#6EE7B7" strokeWidth="1.5" />
                  <line x1="175" y1="98" x2="193" y2="96" stroke="#6EE7B7" strokeWidth="1.5" />
                  <line x1="175" y1="112" x2="193" y2="110" stroke="#6EE7B7" strokeWidth="1.5" />

                  {/* Mandibular Molar Zone */}
                  <rect x="315" y="186" width="22" height="44" rx="3" fill="#FFFFFF" fillOpacity="0.2" stroke="#FFFFFF" strokeWidth="2" />
                  <line x1="315" y1="198" x2="337" y2="196" stroke="#FFFFFF" strokeWidth="1.5" />
                  <line x1="315" y1="210" x2="337" y2="208" stroke="#FFFFFF" strokeWidth="1.5" />
                  <line x1="315" y1="222" x2="337" y2="220" stroke="#FFFFFF" strokeWidth="1.5" />
                  {/* 2mm safety bar */}
                  <line x1="326" y1="230" x2="326" y2="244" stroke="#FCA5A5" strokeWidth="2" strokeDasharray="2 2" />
                  <text x="344" y="212" fill="#6EE7B7" fontSize="9.5" fontFamily="monospace">Ø4.5×10mm</text>
                  <text x="344" y="226" fill="#FFFFFF" fontSize="9" fontFamily="monospace">2.0mm Margin</text>
                </g>
              )}

              {/* Nerves & Arteries Layer */}
              {layers.nerves && (
                <g
                  onClick={() => setSelectedStruct(JAW_STRUCTURES[2])}
                  className="cursor-pointer"
                >
                  {/* IAN Canal */}
                  <path
                    d="M492 146 Q455 236 330 245 Q240 250 186 232"
                    fill="none"
                    stroke="#F59E0B"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                  {/* Mental Foramen */}
                  <circle cx="182" cy="230" r="8" fill="#1E2229" stroke="#F59E0B" strokeWidth="2.5" />
                  {/* Sublingual Artery */}
                  <path
                    d="M115 268 Q210 284 310 272"
                    fill="none"
                    stroke="#FCA5A5"
                    strokeWidth="3"
                    strokeDasharray="6 3"
                  />
                  <text x="200" y="264" fill="#FEF3C7" fontSize="9.5" fontFamily="monospace">
                    IAN CANAL &amp; MENTAL FORAMEN
                  </text>
                  <text x="120" y="295" fill="#FEE2E2" fontSize="9.5" fontFamily="monospace">
                    SUBLINGUAL ARTERY (LINGUAL ZONE)
                  </text>
                </g>
              )}
            </svg>
          </div>

          {/* Structure Clinical Spec Panel */}
          <div className="lg:col-span-5 p-5 flex flex-col justify-between gap-4">
            <div>
              <div className="text-xs text-[#1E2229]/75 mb-2">
                Tap any diagram layer or choose structure:
              </div>
              <div className="grid grid-cols-2 gap-2 mb-4">
                {JAW_STRUCTURES.map((st) => {
                  const active = selectedStruct.id === st.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setSelectedStruct(st)}
                      className={`btn-press min-h-[42px] text-start px-3 py-2 rounded-lg border text-xs font-semibold transition-colors ${
                        active
                          ? 'bg-[#0F3460] border-[#0F3460] text-white'
                          : 'bg-white border-[#0F3460]/20 text-[#1E2229] hover:border-[#0F3460]'
                      }`}
                    >
                      <div className="truncate">{pickText(st.title, 'en')}</div>
                    </button>
                  );
                })}
              </div>

              <div className="bg-white border border-[#0F3460]/20 rounded-xl p-4 space-y-2">
                <div className="text-xs font-mono-num font-semibold text-[#0F3460]">
                  {selectedStruct.spec}
                </div>
                <h3 className="text-sm sm:text-base font-bold text-[#1E2229]">
                  {pickText(selectedStruct.title, 'en')}
                </h3>
                <p className="text-xs sm:text-sm text-[#1E2229]/85 leading-relaxed">
                  {pickText(selectedStruct.detail, 'en')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Filterable Library Header: Anatomy (3 Systems) & Surgical Instruments */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#F5EFE6]">
              Anatomical Landmarks &amp; Surgical Instruments Library
            </h2>
            <p className="text-xs text-[#F5EFE6]/75">
              Anatomy of Head (Study &amp; Game Viewer), clinical landmarks, and surgical drill cards
            </p>
          </div>

          <div className="inline-flex items-center gap-1 p-1 bg-[#F5EFE6] border border-[#0F3460]/20 rounded-xl self-start">
            {(
              [
                { id: 'all', en: 'All' },
                { id: 'anatomy', en: 'Anatomy' },
                { id: 'instruments', en: 'Instruments' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setLibraryScope(tab.id)}
                className={`btn-press min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
                  effectiveScope === tab.id
                    ? 'bg-[#0F3460] text-white'
                    : 'text-[#1E2229] hover:text-[#0F3460]'
                }`}
              >
                {tab.en}
              </button>
            ))}
          </div>
        </div>

        {(effectiveScope === 'all' || effectiveScope === 'anatomy') && (
          <>
            <PureAnatomyGrid
              diagrams={anatomyDiagrams}
              loading={anatomyLoading}
              error={anatomyError}
              onRetry={onRetryAnatomy}
              lang={lang}
              focusedDiagramId={focusedDiagramId}
              onClearFocusedDiagram={onClearFocusedDiagram}
            />
            <AnatomyGallerySection
              cards={anatomyCards}
              lang={lang}
              focusedCardId={focusedFlashcardId}
              onClearFocusedCard={onClearFocusedFlashcard}
            />
          </>
        )}

        {(effectiveScope === 'all' || effectiveScope === 'instruments') && (
          <div className="bg-[#F5EFE6] border border-[#0F3460]/20 rounded-2xl p-4 sm:p-5 text-[#1E2229]">
            <FlipFlashcardsDeck
              cards={
                focusedIsInstrument
                  ? [
                      ...instrumentCards.filter((c) => c.id === focusedFlashcardId),
                      ...instrumentCards.filter((c) => c.id !== focusedFlashcardId),
                    ]
                  : instrumentCards
              }
              lang={lang}
            />
          </div>
        )}
      </section>
    </div>
  );
};
