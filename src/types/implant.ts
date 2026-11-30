export type Lang = 'ar' | 'en';

export type TabId = 'roadmap' | 'anatomy' | 'atlas' | 'simulator' | 'checklists';

export type AnatomySystem = 'bones' | 'muscles' | 'neurovascular';

export type PureAnatomyCategory = 'bones' | 'muscles' | 'nerves_vessels' | 'teeth_tongue';

export interface AnatomyLabelPin {
  id: string;
  box_x: number;
  box_y: number;
  width?: number;
  height?: number;
  label_ar: string;
  label_en: string;
  target_x?: number;
  target_y?: number;
}

export interface AnatomyDiagram {
  id: string;
  slug: string;
  image_filename?: string;
  image_path?: string;
  category: PureAnatomyCategory;
  title?: string;
  title_ar: string;
  title_en: string;
  order_index: number;
  labels: AnatomyLabelPin[];
  source?: 'supabase' | 'seed';
}

export function getDiagramFilename(
  diagram: Pick<AnatomyDiagram, 'image_filename' | 'image_path' | 'slug'>
): string {
  return (diagram.image_filename || diagram.image_path || diagram.slug || '').trim();
}

export function getDiagramTitle(
  diagram: Pick<AnatomyDiagram, 'title' | 'title_en' | 'title_ar'>
): string {
  const candidate = (diagram.title || diagram.title_en || diagram.title_ar || '').trim();
  // Never leak raw filenames with extensions if title was accidentally populated with one
  return candidate.replace(/\.(webp|png|jpe?g|svg|avif)$/i, '').replace(/_/g, ' ').trim();
}

export interface LocalizedText {
  ar: string;
  en: string;
}

export function pickText(text: LocalizedText | string | undefined | null, lang: Lang): string {
  if (!text) return '';
  if (typeof text === 'string') return text;
  return text[lang] || text.ar || text.en || '';
}

export interface VideoChapter {
  timeSeconds: number;
  timeLabel: string;
  title: LocalizedText;
  description: LocalizedText;
  stepType: 'flap' | 'pilot' | 'twist' | 'depth' | 'implant' | 'suture';
}

export interface LessonHotspot {
  id: string;
  lesson_id: string;
  x_percent: number;
  y_percent: number;
  title: LocalizedText;
  measurement: string;
  note: LocalizedText;
  severity: 'safe' | 'caution' | 'critical';
}

export interface ImplantFlashcard {
  id: string;
  lesson_id?: string;
  category: 'anatomy' | 'instruments';
  anatomy_system?: AnatomySystem;
  imageUrl?: string;
  hotspots?: LessonHotspot[];
  title: LocalizedText;
  subtitle: LocalizedText;
  diameter: string;
  rpm: string;
  torque: string;
  irrigation: LocalizedText;
  clinicalUsage: LocalizedText;
  iconType:
    | 'pilot'
    | 'twist'
    | 'countersink'
    | 'gauge'
    | 'wrench'
    | 'tap'
    | 'nerve'
    | 'sinus'
    | 'bone'
    | 'vessel'
    | 'muscle';
}

export interface LessonQuiz {
  id: string;
  lesson_id: string;
  question: LocalizedText;
  options: LocalizedText[];
  correctIndex: number;
  explanation: LocalizedText;
}

export interface PocketProtocol {
  rpmRange: string;
  insertionTorque: string;
  safetyDistances: LocalizedText[];
  irrigationRule: LocalizedText;
  drillingSequence: LocalizedText;
}

export interface ImplantLesson {
  id: string;
  level_id: string;
  level_number: number;
  order_index: number;
  title: LocalizedText;
  summary: LocalizedText;
  durationMinutes: number;
  videoUrl?: string;
  videoThumbnailUrl: string;
  chapters: VideoChapter[];
  hotspotImageUrl: string;
  hotspots: LessonHotspot[];
  beforeImageUrl: string;
  afterImageUrl: string;
  beforeLabel: LocalizedText;
  afterLabel: LocalizedText;
  flashcards: ImplantFlashcard[];
  pearls: LocalizedText[];
  redFlags: LocalizedText[];
  quizzes: LessonQuiz[];
  pocketProtocol: PocketProtocol;
  source?: 'supabase' | 'seed';
}

export interface ImplantLevel {
  id: string;
  level_number: number;
  title: LocalizedText;
  subtitle: LocalizedText;
  description: LocalizedText;
  lessons: ImplantLesson[];
}

export interface CaseOption {
  id: string;
  label: LocalizedText;
  isCorrect: boolean;
  feedback: LocalizedText;
  alertType: 'success' | 'danger' | 'warning';
}

export interface ClinicalCase {
  id: string;
  title: LocalizedText;
  patientProfile: LocalizedText;
  medicalHistory: LocalizedText;
  chiefComplaint: LocalizedText;
  cbctImageUrl: string;
  siteTooth: string;
  boneHeightMm: number;
  boneWidthMm: number;
  boneDensity: 'D1' | 'D2' | 'D3' | 'D4';
  vitalStructure: LocalizedText;
  step1Eligibility: {
    prompt: LocalizedText;
    options: CaseOption[];
  };
  step2Dimensions: {
    prompt: LocalizedText;
    options: CaseOption[];
  };
  step3Protocol: {
    prompt: LocalizedText;
    options: CaseOption[];
  };
  masteryPoints: number;
  source?: 'supabase' | 'seed';
}

export interface ChecklistItem {
  id: string;
  text: LocalizedText;
  criticalSpec?: string;
}

export interface SurgicalChecklist {
  id: string;
  phase: 'preop' | 'intraop' | 'postop';
  order_index: number;
  title: LocalizedText;
  subtitle: LocalizedText;
  items: ChecklistItem[];
}

export interface EmergencyScenario {
  id: string;
  title: LocalizedText;
  trigger: LocalizedText;
  immediateActions: LocalizedText[];
  redFlagWarning: LocalizedText;
}

export interface SupabaseConnectionStatus {
  checked: boolean;
  connected: boolean;
  localMode?: boolean;
  levelCount: number;
  anatomyCount: number;
  error?: string;
  errorCode?: string;
  errorDetails?: string;
  rawError?: string;
  configNote?: string;
}

export interface AnatomyLoadError {
  message: string;
  code?: string;
  details?: string;
  rawError?: string;
}

export type StageNumber = 1 | 2 | 3 | 4 | 5 | 6;
export type ClinicalStageNumber = 2 | 3 | 4 | 5 | 6;

export interface StageDefinition {
  stage_number: StageNumber;
  badge_ar?: string;
  badge_en?: string;
  title_ar: string;
  title_en: string;
  subtitle_ar: string;
  subtitle_en: string;
  topics_en: string[];
}

export type ImplantModuleCategory =
  | 'implant_dimensions'
  | 'flap_designs'
  | 'suturing'
  | 'drilling_protocols'
  | 'preop_planning'
  | 'armamentarium'
  | 'prosthetics';

export type ClinicalStepSeverity = 'critical' | 'caution' | 'safe' | 'info';

export interface ClinicalStepItem {
  id?: string;
  title: string;
  badge: string;
  severity?: ClinicalStepSeverity;
  detail: string;
}

export interface ImplantModuleSection {
  heading: string;
  context_ar?: string;
  summary_en?: string;
  key_terms_en?: string[];
  key_points: string[];
  clinical_steps?: ClinicalStepItem[];
  clinical_tip?: string;
  measurements?: string;
}

export interface ImplantModule {
  id: string;
  stage_number: ClinicalStageNumber;
  order_index: number;
  category: ImplantModuleCategory;
  title_en: string;
  summary_ar?: string;
  summary_en?: string;
  raw_text?: string;
  structured_content: ImplantModuleSection[];
  created_at?: string;
  source?: 'supabase' | 'local' | 'seed';
}
