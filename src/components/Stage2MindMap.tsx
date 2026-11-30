import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BrainCircuit,
  CheckCircle2,
  Compass,
  Info,
  Layers,
  Ruler,
  Scan,
  ShieldAlert,
  ShieldCheck,
  Volume2,
} from 'lucide-react';
import {
  resolveClinicalTermDetail,
  type ClinicalDetailPayload,
} from '../lib/clinicalGlossary';
import { speakAnatomyTerm } from '../lib/speech';

type NodeId = 'medical' | 'radiology' | 'bone_density' | 'spacing' | 'four_a';

interface MindMapNode {
  id: NodeId;
  title: string;
  subtitle: string;
  badge: string;
  icon: React.ReactNode;
  color: string;
  summary: string;
  keyPoints: string[];
}

const NODES: MindMapNode[] = [
  {
    id: 'medical',
    title: '1. Medical & Risk Assessment',
    subtitle: 'ASA Status • HbA1c • Bisphosphonates',
    badge: 'Live Risk Monitor',
    icon: <Activity className="w-5 h-5" />,
    color: 'from-rose-500 to-red-600',
    summary:
      'Systemic screening separates safe candidates from high-risk conditions like uncontrolled diabetes (HbA1c > 8%) or intravenous bisphosphonate therapy.',
    keyPoints: [
      'ASA I & II (Controlled HbA1c < 7.5%): Standard implant protocol with normal healing.',
      'Heavy Smoking (> 10 cig/day): Vasoconstriction impairs early angiogenesis; requires cessation protocol.',
      'IV Bisphosphonates / Active Radiotherapy: Absolute contraindication due to MRONJ/ORN risk.',
    ],
  },
  {
    id: 'radiology',
    title: '2. OPG vs. CBCT Imaging',
    subtitle: '2D Screening vs. 3D Cross-Sectional Precision',
    badge: '3D Laser Scan',
    icon: <Scan className="w-5 h-5" />,
    color: 'from-blue-500 to-indigo-600',
    summary:
      'CBCT eliminates the 20–25% magnification distortion of 2D OPG, revealing true buccolingual bone width, lingual concavities, and exact nerve distance.',
    keyPoints: [
      'Maintain a mandatory 2.0 mm safety zone above the Inferior Alveolar Canal (IAC).',
      'Detect submandibular lingual undercuts before drilling to avoid arterial perforation.',
      'Evaluate maxillary sinus floor thickness and ostium patency.',
    ],
  },
  {
    id: 'bone_density',
    title: '3. Bone Density (Misch D1–D4)',
    subtitle: 'Cortical vs. Trabecular Architecture',
    badge: 'Interactive Bone',
    icon: <Layers className="w-5 h-5" />,
    color: 'from-amber-500 to-orange-600',
    summary:
      'Bone density determines drill sequence, primary stability, and osseointegration healing duration from dense D1 mandible to soft D4 posterior maxilla.',
    keyPoints: [
      'D1 (>1250 HU): Dense oak-like cortex; requires profuse irrigation and bone tapping.',
      'D2 (850–1250 HU): Thick cortex + coarse trabeculae; ideal primary stability.',
      'D3 (350–850 HU): Thin cortex + fine trabeculae; anterior maxilla typical.',
      'D4 (<350 HU): Minimal cortex; requires undersized osteotomy and 6-month healing.',
    ],
  },
  {
    id: 'spacing',
    title: '4. 3D Spacing & Safety Rules',
    subtitle: '1.5mm • 3.0mm • 7.0mm • 2.0mm',
    badge: 'Live Simulator',
    icon: <Ruler className="w-5 h-5" />,
    color: 'from-teal-500 to-emerald-600',
    summary:
      'Proper spatial clearances preserve peri-implant blood supply, prevent crestal bone saucerization, and support interdental papillae.',
    keyPoints: [
      'Tooth-to-Implant: ≥ 1.5 mm to protect adjacent PDL vascularity.',
      'Implant-to-Implant: ≥ 3.0 mm to preserve inter-implant crestal bone height.',
      'Buccal Cortical Plate: ≥ 1.5–2.0 mm to prevent facial soft-tissue recession.',
    ],
  },
  {
    id: 'four_a',
    title: "5. The Four 'A's of Available Bone",
    subtitle: 'Height • Width • Length • Angulation',
    badge: '3D Geometry',
    icon: <Compass className="w-5 h-5" />,
    color: 'from-purple-500 to-violet-600',
    summary:
      'Every edentulous ridge is quantified across four geometric axes before selecting fixture diameter, length, and abutment angulation.',
    keyPoints: [
      'Height: Crest to opposing anatomical landmark minus 2.0 mm safety buffer.',
      'Width: Minimum 6.0 mm buccolingual crest width for a standard 4.0 mm implant.',
      'Length: Minimum 7.0 mm mesiodistal span for a single tooth replacement.',
      'Angulation: Implant axis must stay within 15–20° of occlusal load vector.',
    ],
  },
];

interface Stage2MindMapProps {
  onInspectDetail?: (detail: ClinicalDetailPayload) => void;
}

export const Stage2MindMap: React.FC<Stage2MindMapProps> = ({ onInspectDetail }) => {
  const [selectedNode, setSelectedNode] = useState<MindMapNode>(NODES[0]);

  // Interactive States for the 5 Custom Animations
  const [patientProfile, setPatientProfile] = useState<'healthy' | 'diabetic' | 'bisphos'>('healthy');
  const [scanMode, setScanMode] = useState<'OPG' | 'CBCT'>('CBCT');
  const [boneType, setBoneType] = useState<'D1' | 'D2' | 'D3' | 'D4'>('D2');
  const [toothGap, setToothGap] = useState<number>(1.8);
  const [activeFourA, setActiveFourA] = useState<'Height' | 'Width' | 'Length' | 'Angulation'>('Width');

  const speak = (text: string) => {
    speakAnatomyTerm(text, true, 0.9);
  };

  return (
    <div className="space-y-6" dir="ltr">
      {/* Top Interactive Mind Map Hub */}
      <div className="bg-slate-950 text-white rounded-3xl p-5 sm:p-8 shadow-xl border border-slate-800 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:20px_20px] opacity-40 pointer-events-none" />

        <div className="relative z-10 flex flex-col items-center text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/30 text-teal-300 text-xs font-semibold">
            <BrainCircuit className="w-4 h-4" />
            <span>Stage 2 · Interactive Clinical Mind Map</span>
          </div>

          <div className="mt-4 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-teal-500 to-cyan-600 text-slate-950 font-extrabold text-base sm:text-lg shadow-lg shadow-teal-500/20">
            Patient Selection &amp; Pre-Op Assessment
          </div>

          {/* Animated SVG Connector Lines */}
          <svg viewBox="0 0 600 40" className="w-full max-w-2xl h-10 hidden sm:block" aria-hidden="true">
            <path
              d="M300,0 L300,20 M60,20 L540,20 M60,20 L60,40 M180,20 L180,40 M300,20 L300,40 M420,20 L420,40 M540,20 L540,40"
              stroke="#334155"
              strokeWidth="2"
              fill="none"
            />
            <circle cx="300" cy="20" r="4" fill="#14b8a6" />
          </svg>

          {/* 5 Branch Nodes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 w-full mt-4 sm:mt-0">
            {NODES.map((node) => {
              const isSelected = selectedNode.id === node.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setSelectedNode(node)}
                  className={`text-left p-4 rounded-2xl border transition-all duration-200 group ${
                    isSelected
                      ? 'bg-slate-900 border-teal-400 ring-2 ring-teal-400/30 scale-[1.02]'
                      : 'bg-slate-900/70 border-slate-800 hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div
                      className={`p-2 rounded-xl bg-gradient-to-br ${node.color} text-white shadow-sm`}
                    >
                      {node.icon}
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                      {node.badge}
                    </span>
                  </div>
                  <h3 className="font-bold text-sm sm:text-base text-white group-hover:text-teal-300 transition">
                    {node.title}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">{node.subtitle}</p>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Active Node Custom Animation + Clinical Breakdown */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-lg p-5 sm:p-7 space-y-5">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-teal-600">
              {selectedNode.badge}
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-0.5">
              {selectedNode.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => speak(`${selectedNode.title}. ${selectedNode.summary}`)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-teal-50 text-teal-700 hover:bg-teal-100 text-xs font-bold transition shrink-0"
          >
            <Volume2 className="w-4 h-4" />
            <span>Listen</span>
          </button>
        </div>

        {/* ============================================================ */}
        {/* CUSTOM BUILT ANIMATION STAGE (Switches per Selected Node)    */}
        {/* ============================================================ */}
        <div className="bg-slate-950 rounded-2xl p-4 sm:p-6 text-white border border-slate-800">
          {/* ANIMATION 1: SYSTEMIC RISK & ECG MONITOR */}
          {selectedNode.id === 'medical' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-rose-400">
                  Interactive Systemic Risk Simulator
                </span>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPatientProfile('healthy')}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                      patientProfile === 'healthy'
                        ? 'bg-emerald-500 text-slate-950'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    Healthy (ASA I)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPatientProfile('diabetic')}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                      patientProfile === 'diabetic'
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    HbA1c 7.2%
                  </button>
                  <button
                    type="button"
                    onClick={() => setPatientProfile('bisphos')}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                      patientProfile === 'bisphos'
                        ? 'bg-rose-500 text-white'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    IV Bisphosphonate
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center bg-slate-900/90 p-4 rounded-xl border border-slate-800">
                <svg viewBox="0 0 320 110" className="w-full h-28 bg-slate-950 rounded-lg p-2">
                  <path
                    d="M0,55 L60,55 L75,25 L90,85 L105,15 L120,90 L135,55 L200,55 L215,25 L230,85 L245,15 L260,90 L275,55 L320,55"
                    fill="none"
                    stroke={
                      patientProfile === 'healthy'
                        ? '#10b981'
                        : patientProfile === 'diabetic'
                          ? '#f59e0b'
                          : '#f43f5e'
                    }
                    strokeWidth="3"
                    className="animate-ecg"
                  />
                </svg>

                <div className="space-y-2">
                  {patientProfile === 'healthy' && (
                    <div className="flex items-start gap-2.5 text-emerald-300">
                      <ShieldCheck className="w-6 h-6 shrink-0" />
                      <div>
                        <p className="font-bold text-sm">Cleared for Surgery (98% Success)</p>
                        <p className="text-xs text-slate-300 mt-1">
                          Normal angiogenesis and osteoblast activity. Proceed with standard protocol.
                        </p>
                      </div>
                    </div>
                  )}
                  {patientProfile === 'diabetic' && (
                    <div className="flex items-start gap-2.5 text-amber-300">
                      <AlertTriangle className="w-6 h-6 shrink-0" />
                      <div>
                        <p className="font-bold text-sm">Relative Risk — Caution</p>
                        <p className="text-xs text-slate-300 mt-1">
                          Controlled diabetic (HbA1c &lt; 7.5%). Prescribe pre-op antibiotic prophylaxis &amp; chlorhexidine rinse.
                        </p>
                      </div>
                    </div>
                  )}
                  {patientProfile === 'bisphos' && (
                    <div className="flex items-start gap-2.5 text-rose-400">
                      <ShieldAlert className="w-6 h-6 shrink-0" />
                      <div>
                        <p className="font-bold text-sm">ABSOLUTE CONTRAINDICATION</p>
                        <p className="text-xs text-slate-300 mt-1">
                          Severe risk of Medication-Related Osteonecrosis of the Jaw (MRONJ). Do NOT place implants.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ANIMATION 2: LIVE CBCT LASER SCANNER */}
          {selectedNode.id === 'radiology' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-blue-400">
                  Animated CBCT Cross-Sectional Slice
                </span>
                <div className="flex gap-1.5">
                  {(['OPG', 'CBCT'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setScanMode(m)}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                        scanMode === m ? 'bg-blue-500 text-white' : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {m} View
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center bg-slate-900/90 p-4 rounded-xl border border-slate-800">
                <svg viewBox="0 0 260 150" className="w-full h-36 bg-slate-950 rounded-lg relative">
                  {scanMode === 'CBCT' ? (
                    <>
                      <path
                        d="M95,25 C85,25 75,65 80,105 C85,135 175,135 180,105 C185,65 175,25 165,25 Z"
                        fill="#1e293b"
                        stroke="#60a5fa"
                        strokeWidth="2.5"
                      />
                      <rect
                        x="118"
                        y="26"
                        width="24"
                        height="58"
                        rx="3"
                        fill="rgba(20,184,166,0.25)"
                        stroke="#14b8a6"
                        strokeWidth="2"
                        strokeDasharray="4 2"
                      />
                      <line x1="130" y1="84" x2="130" y2="104" stroke="#10b981" strokeWidth="2" />
                      <text x="136" y="97" fill="#34d399" fontSize="9" fontWeight="bold">
                        2.0mm Safe
                      </text>
                      <circle cx="130" cy="114" r="9" fill="#f59e0b" />
                      <text x="144" y="117" fill="#fbbf24" fontSize="9" fontWeight="bold">
                        IAC Nerve
                      </text>
                    </>
                  ) : (
                    <>
                      <path
                        d="M20,50 Q130,95 240,50 L230,115 Q130,145 30,115 Z"
                        fill="#1e293b"
                        stroke="#94a3b8"
                        strokeWidth="2"
                      />
                      <text x="55" y="92" fill="#f87171" fontSize="11" fontWeight="bold">
                        2D Only: No Buccolingual Width!
                      </text>
                    </>
                  )}
                  <line
                    x1="15"
                    y1="15"
                    x2="245"
                    y2="15"
                    stroke="#38bdf8"
                    strokeWidth="2"
                    className="animate-laser"
                  />
                </svg>

                <div className="text-xs space-y-2 text-slate-300">
                  <p className="font-bold text-blue-300 text-sm">
                    {scanMode === 'CBCT'
                      ? 'CBCT 3D Cross-Section (1:1 True Scale)'
                      : 'Panoramic OPG (20–25% Distortion)'}
                  </p>
                  <p>
                    {scanMode === 'CBCT'
                      ? 'Shows exact buccal-lingual bone thickness (7.2 mm) and confirms 2.0 mm clearance above the Inferior Alveolar Canal.'
                      : 'Useful for initial screening only—cannot detect lingual undercuts or true ridge width.'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* ANIMATION 3: BONE DENSITY D1–D4 */}
          {selectedNode.id === 'bone_density' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                  Misch Bone Architecture Visualizer
                </span>
                <div className="flex gap-1.5">
                  {(['D1', 'D2', 'D3', 'D4'] as const).map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setBoneType(d)}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                        boneType === d
                          ? 'bg-amber-500 text-slate-950'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center bg-slate-900/90 p-4 rounded-xl border border-slate-800">
                <svg viewBox="0 0 220 120" className="w-full h-32 bg-slate-950 rounded-lg">
                  <rect
                    x="15"
                    y="12"
                    width="190"
                    height="96"
                    rx="12"
                    fill="#0f172a"
                    stroke="#f59e0b"
                    strokeWidth={
                      boneType === 'D1' ? 14 : boneType === 'D2' ? 9 : boneType === 'D3' ? 4 : 2
                    }
                  />
                  {Array.from({
                    length:
                      boneType === 'D1' ? 38 : boneType === 'D2' ? 22 : boneType === 'D3' ? 10 : 4,
                  }).map((_, i) => (
                    <circle
                      key={i}
                      cx={32 + ((i * 37) % 155)}
                      cy={30 + ((i * 29) % 60)}
                      r={boneType === 'D1' ? 5 : 4}
                      fill="#fbbf24"
                      opacity="0.8"
                    />
                  ))}
                </svg>

                <div className="space-y-1.5 text-xs">
                  <p className="font-bold text-amber-300 text-sm">
                    {boneType === 'D1' && 'D1: Dense Cortical (>1250 HU)'}
                    {boneType === 'D2' && 'D2: Thick Cortex + Coarse Trabeculae (850–1250 HU)'}
                    {boneType === 'D3' && 'D3: Thin Cortex + Fine Trabeculae (350–850 HU)'}
                    {boneType === 'D4' && 'D4: Minimal Cortex / Soft Bone (<350 HU)'}
                  </p>
                  <p className="text-slate-300">
                    {boneType === 'D1' &&
                      'Anterior Mandible. Use profuse saline cooling + Bone Tap to avoid pressure necrosis.'}
                    {boneType === 'D2' &&
                      'Anterior/Posterior Mandible. Highest implant survival rate with standard drilling.'}
                    {boneType === 'D3' &&
                      'Anterior Maxilla. Gentle drilling; avoid countersink drill to preserve crestal grip.'}
                    {boneType === 'D4' &&
                      'Posterior Maxilla. Undersize osteotomy by 1 drill step for primary stability.'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* ANIMATION 4: LIVE SPACING & SAFETY RULER */}
          {selectedNode.id === 'spacing' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-teal-400">
                  Interactive Tooth-to-Implant Distance Simulator
                </span>
                <span
                  className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                    toothGap >= 1.5
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-rose-500/20 text-rose-300'
                  }`}
                >
                  {toothGap >= 1.5
                    ? `Safe Zone: ${toothGap.toFixed(1)} mm (≥ 1.5 mm)`
                    : `Danger! Bone Loss Risk: ${toothGap.toFixed(1)} mm`}
                </span>
              </div>

              <svg viewBox="0 0 400 160" className="w-full h-40 bg-slate-900 rounded-xl p-2">
                <rect x="20" y="80" width="360" height="68" rx="10" fill="#1e293b" />
                <line
                  x1="20"
                  y1="134"
                  x2="380"
                  y2="134"
                  stroke="#f59e0b"
                  strokeWidth="5"
                  strokeDasharray="8 4"
                />
                <text x="28" y="126" fill="#fbbf24" fontSize="10" fontWeight="bold">
                  Inferior Alveolar Nerve (≥ 2.0 mm clearance)
                </text>

                {/* Natural Tooth */}
                <path
                  d="M70,30 C70,16 115,16 115,30 L110,80 L100,114 L85,114 L75,80 Z"
                  fill="#f8fafc"
                />
                <text x="77" y="52" fill="#0f172a" fontSize="10" fontWeight="bold">
                  Tooth
                </text>

                {/* Moving Implant */}
                <g transform={`translate(${122 + toothGap * 24}, 0)`}>
                  <rect x="0" y="28" width="34" height="30" rx="8" fill="#cbd5e1" />
                  <rect x="7" y="58" width="20" height="52" rx="3" fill="#14b8a6" />
                  <line x1="7" y1="68" x2="27" y2="68" stroke="#0f172a" strokeWidth="2" />
                  <line x1="7" y1="78" x2="27" y2="78" stroke="#0f172a" strokeWidth="2" />
                  <line x1="7" y1="88" x2="27" y2="88" stroke="#0f172a" strokeWidth="2" />
                  <line x1="7" y1="98" x2="27" y2="98" stroke="#0f172a" strokeWidth="2" />
                </g>

                <line
                  x1="115"
                  y1="70"
                  x2={129 + toothGap * 24}
                  y2="70"
                  stroke={toothGap >= 1.5 ? '#10b981' : '#f43f5e'}
                  strokeWidth="3"
                />
                <text
                  x="116"
                  y="62"
                  fill={toothGap >= 1.5 ? '#34d399' : '#fb7185'}
                  fontSize="11"
                  fontWeight="bold"
                >
                  {toothGap.toFixed(1)} mm
                </text>
              </svg>

              <div className="space-y-1">
                <div className="flex justify-between text-xs text-slate-300">
                  <span>Slide to Move Implant Position:</span>
                  <span className="font-bold text-teal-400">{toothGap.toFixed(1)} mm</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="3.5"
                  step="0.1"
                  value={toothGap}
                  onChange={(e) => setToothGap(parseFloat(e.target.value))}
                  className="w-full accent-teal-500 cursor-pointer"
                />
              </div>
            </div>
          )}

          {/* ANIMATION 5: 3D ISOMETRIC FOUR 'A's JAW BLOCK */}
          {selectedNode.id === 'four_a' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-purple-400">
                  3D Available Bone Geometry (Tap Axis)
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(['Height', 'Width', 'Length', 'Angulation'] as const).map((axis) => (
                    <button
                      key={axis}
                      type="button"
                      onClick={() => setActiveFourA(axis)}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                        activeFourA === axis
                          ? 'bg-purple-500 text-white'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {axis}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center bg-slate-900/90 p-4 rounded-xl border border-slate-800">
                <svg viewBox="0 0 240 150" className="w-full h-36 bg-slate-950 rounded-lg animate-float">
                  <polygon
                    points="50,45 140,25 190,45 100,65"
                    fill="#475569"
                    stroke="#a855f7"
                    strokeWidth="2"
                  />
                  <polygon
                    points="50,45 100,65 100,125 50,105"
                    fill="#334155"
                    stroke="#a855f7"
                    strokeWidth="2"
                  />
                  <polygon
                    points="100,65 190,45 190,105 100,125"
                    fill="#1e293b"
                    stroke="#a855f7"
                    strokeWidth="2"
                  />

                  {activeFourA === 'Height' && (
                    <>
                      <line x1="38" y1="45" x2="38" y2="105" stroke="#34d399" strokeWidth="3" />
                      <text x="8" y="80" fill="#34d399" fontSize="10" fontWeight="bold">
                        ≥10mm
                      </text>
                    </>
                  )}
                  {activeFourA === 'Width' && (
                    <>
                      <line x1="50" y1="36" x2="100" y2="56" stroke="#38bdf8" strokeWidth="3" />
                      <text x="52" y="30" fill="#38bdf8" fontSize="10" fontWeight="bold">
                        ≥6.0mm
                      </text>
                    </>
                  )}
                  {activeFourA === 'Length' && (
                    <>
                      <line x1="105" y1="73" x2="195" y2="53" stroke="#fbbf24" strokeWidth="3" />
                      <text x="135" y="82" fill="#fbbf24" fontSize="10" fontWeight="bold">
                        ≥7.0mm
                      </text>
                    </>
                  )}
                  {activeFourA === 'Angulation' && (
                    <>
                      <line
                        x1="120"
                        y1="12"
                        x2="120"
                        y2="95"
                        stroke="#f43f5e"
                        strokeWidth="3"
                        strokeDasharray="4 2"
                      />
                      <text x="126" y="24" fill="#fb7185" fontSize="10" fontWeight="bold">
                        ≤15° Tilt
                      </text>
                    </>
                  )}
                </svg>

                <div className="text-xs space-y-1.5 text-slate-300">
                  <p className="font-bold text-purple-300 text-sm">
                    {activeFourA === 'Height' && 'Bone Height (Vertical Dimension)'}
                    {activeFourA === 'Width' && 'Bone Width (Buccolingual Thickness)'}
                    {activeFourA === 'Length' && 'Bone Length (Mesiodistal Span)'}
                    {activeFourA === 'Angulation' && 'Bone Angulation (Load Trajectory)'}
                  </p>
                  <p>
                    {activeFourA === 'Height' &&
                      'Measured from alveolar crest to maxillary sinus or mandibular canal minus 2.0 mm safety zone.'}
                    {activeFourA === 'Width' &&
                      'Requires at least 6.0 mm width to place a 4.0 mm implant with 1.0–1.5 mm cortical walls.'}
                    {activeFourA === 'Length' &&
                      'Requires at least 7.0 mm mesiodistal space (1.5 mm + 4.0 mm implant + 1.5 mm).'}
                    {activeFourA === 'Angulation' &&
                      'Must align within 15–20° of occlusal forces to avoid off-axis bending stress.'}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Clinical Summary & Decision Rules */}
        <p className="text-sm text-slate-700 leading-relaxed">{selectedNode.summary}</p>

        <div className="space-y-2">
          {selectedNode.keyPoints.map((pt, i) => {
            const colonIdx = pt.indexOf(':');
            const heading = colonIdx > 0 ? pt.slice(0, colonIdx).trim() : selectedNode.title;
            const badgeMatch = pt.match(
              /(?:≥|≤|>|<)?\s*\d+(?:\.\d+)?(?:\s*[–-]\s*\d+(?:\.\d+)?)?\s*(?:mm|%|HU|°|cig\/day|month)/i
            );
            const badge = badgeMatch ? badgeMatch[0].trim() : selectedNode.badge;

            return (
              <div
                key={i}
                className="flex items-start justify-between gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs sm:text-sm text-slate-800"
              >
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                  <span>{pt}</span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {onInspectDetail && (
                    <button
                      type="button"
                      onClick={() =>
                        onInspectDetail(
                          resolveClinicalTermDetail(heading, {
                            badge,
                            detail: pt,
                            categoryLabel: `Stage 2 · ${selectedNode.title}`,
                          })
                        )
                      }
                      aria-label={`Inspect ${heading}`}
                      title="Simplified explanation"
                      className="p-1.5 rounded-lg bg-white border border-slate-200 text-teal-700 hover:border-teal-400"
                    >
                      <Info className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => speak(pt)}
                    aria-label="Pronounce clinical point"
                    className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-teal-700"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
