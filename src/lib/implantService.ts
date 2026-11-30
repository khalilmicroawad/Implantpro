import { supabase, supabaseConfig } from './supabase';
import { getAnatomyImageCandidates } from './imagekit';
import {
  CLINICAL_ASSETS,
  SEED_CASES,
  SEED_CHECKLISTS,
  SEED_FLASHCARDS,
  SEED_LEVELS,
} from '../data/seedData';
import { buildClinicalStepsFromPoints, inferStageFromCategory } from './clinicalTextParser';
import {
  getDiagramFilename,
  type AnatomyDiagram,
  type AnatomyLabelPin,
  type AnatomySystem,
  type ClinicalCase,
  type ClinicalStageNumber,
  type ClinicalStepItem,
  type ClinicalStepSeverity,
  type ImplantFlashcard,
  type ImplantLesson,
  type ImplantLevel,
  type ImplantModule,
  type ImplantModuleCategory,
  type ImplantModuleSection,
  type LessonHotspot,
  type LessonQuiz,
  type LocalizedText,
  type PureAnatomyCategory,
  type SupabaseConnectionStatus,
  type SurgicalChecklist,
  type VideoChapter,
} from '../types/implant';

function toLocalized(arVal: unknown, enVal?: unknown, fallback?: LocalizedText): LocalizedText {
  if (arVal && typeof arVal === 'object' && 'ar' in (arVal as Record<string, unknown>)) {
    const obj = arVal as Record<string, unknown>;
    return {
      ar: String(obj.ar ?? obj.en ?? ''),
      en: String(obj.en ?? obj.ar ?? ''),
    };
  }
  const arStr = typeof arVal === 'string' && arVal.trim() ? arVal.trim() : '';
  const enStr = typeof enVal === 'string' && enVal.trim() ? enVal.trim() : '';
  if (arStr || enStr) {
    return { ar: arStr || enStr, en: enStr || arStr };
  }
  return fallback ?? { ar: '', en: '' };
}

function parseJsonField<T>(val: unknown, fallback: T): T {
  if (val === null || val === undefined) return fallback;
  if (typeof val === 'string') {
    try {
      return JSON.parse(val) as T;
    } catch {
      return fallback;
    }
  }
  return val as T;
}

function normalizeHotspot(row: Record<string, unknown>): LessonHotspot {
  return {
    id: String(row.id ?? `hs-${Date.now()}`),
    lesson_id: String(row.lesson_id ?? ''),
    x_percent: Number(row.x_percent ?? row.x ?? 50),
    y_percent: Number(row.y_percent ?? row.y ?? 50),
    title: toLocalized(row.title_ar ?? row.title ?? row.label, row.title_en ?? row.title ?? row.label),
    measurement: String(row.measurement ?? row.safety_spec ?? 'Clinical Landmark'),
    note: toLocalized(row.note_ar ?? row.note ?? row.description, row.note_en ?? row.note ?? row.description),
    severity: (['safe', 'caution', 'critical'].includes(String(row.severity))
      ? String(row.severity)
      : 'caution') as LessonHotspot['severity'],
  };
}

function inferAnatomySystem(
  rawSystem: unknown,
  iconType: ImplantFlashcard['iconType'],
  titleText: string
): AnatomySystem {
  const s = String(rawSystem ?? '').toLowerCase().trim();
  if (s === 'bones' || s === 'bone') return 'bones';
  if (s === 'muscles' || s === 'muscle') return 'muscles';
  if (s === 'neurovascular' || s === 'vessels' || s === 'nerves' || s === 'vascular') return 'neurovascular';
  if (iconType === 'muscle') return 'muscles';
  if (iconType === 'nerve' || iconType === 'vessel') return 'neurovascular';
  const lower = titleText.toLowerCase();
  if (lower.includes('muscle') || lower.includes('masseter') || lower.includes('عضل') || lower.includes('ماضغ')) {
    return 'muscles';
  }
  if (lower.includes('nerve') || lower.includes('artery') || lower.includes('عصب') || lower.includes('شريان')) {
    return 'neurovascular';
  }
  return 'bones';
}

function normalizeFlashcard(row: Record<string, unknown>): ImplantFlashcard {
  const rawCat = String(row.category ?? row.type ?? 'instruments').toLowerCase();
  const category: 'anatomy' | 'instruments' = rawCat.includes('anat') ? 'anatomy' : 'instruments';
  const rawIcon = String(row.icon_type ?? row.iconType ?? (category === 'anatomy' ? 'nerve' : 'pilot'));
  const validIcons = [
    'pilot',
    'twist',
    'countersink',
    'gauge',
    'wrench',
    'tap',
    'nerve',
    'sinus',
    'bone',
    'vessel',
    'muscle',
  ];
  const iconType = (validIcons.includes(rawIcon)
    ? rawIcon
    : category === 'anatomy'
      ? 'nerve'
      : 'pilot') as ImplantFlashcard['iconType'];

  const title = toLocalized(row.title_ar ?? row.title ?? row.name, row.title_en ?? row.title ?? row.name);
  const rawHotspots = parseJsonField<unknown[]>(row.hotspots, []);
  const hotspots = rawHotspots.map((h, i) =>
    normalizeHotspot({
      id: `hs-fc-${row.id ?? 'new'}-${i}`,
      ...(h as Record<string, unknown>),
    })
  );

  return {
    id: String(row.id ?? `fc-${Date.now()}`),
    lesson_id: row.lesson_id ? String(row.lesson_id) : undefined,
    category,
    anatomy_system:
      category === 'anatomy'
        ? inferAnatomySystem(row.anatomy_system ?? row.anatomySystem, iconType, `${title.ar} ${title.en}`)
        : undefined,
    imageUrl: row.image_url ? String(row.image_url) : row.imageUrl ? String(row.imageUrl) : undefined,
    hotspots: hotspots.length > 0 ? hotspots : undefined,
    title,
    subtitle: toLocalized(row.subtitle_ar ?? row.subtitle, row.subtitle_en ?? row.subtitle),
    diameter: String(row.diameter ?? row.dimension ?? row.spec ?? 'Standard'),
    rpm: String(row.rpm ?? '800 RPM'),
    torque: String(row.torque ?? '35 Ncm'),
    irrigation: toLocalized(row.irrigation_ar ?? row.irrigation, row.irrigation_en ?? row.irrigation, {
      ar: 'تبريد مستمر بمحلول ملحي 0.9%',
      en: 'Continuous 0.9% sterile saline irrigation',
    }),
    clinicalUsage: toLocalized(
      row.clinical_usage_ar ?? row.clinical_usage ?? row.usage ?? row.description,
      row.clinical_usage_en ?? row.clinical_usage ?? row.usage ?? row.description
    ),
    iconType,
  };
}

function normalizeQuiz(row: Record<string, unknown>): LessonQuiz {
  const rawOptions = parseJsonField<unknown[]>(row.options ?? row.choices, []);
  const options: LocalizedText[] = rawOptions.map((opt) =>
    typeof opt === 'string' ? { ar: opt, en: opt } : toLocalized(opt)
  );
  return {
    id: String(row.id ?? `q-${Date.now()}`),
    lesson_id: String(row.lesson_id ?? ''),
    question: toLocalized(row.question_ar ?? row.question, row.question_en ?? row.question),
    options: options.length > 0 ? options : [{ ar: 'نعم', en: 'Yes' }, { ar: 'لا', en: 'No' }],
    correctIndex: Number(row.correct_index ?? row.correctIndex ?? 0),
    explanation: toLocalized(row.explanation_ar ?? row.explanation, row.explanation_en ?? row.explanation),
  };
}

function normalizeLesson(row: Record<string, unknown>, levelNumberFallback: number): ImplantLesson {
  const chaptersRaw = parseJsonField<unknown[]>(row.chapters, []);
  const chapters: VideoChapter[] =
    chaptersRaw.length > 0
      ? chaptersRaw.map((ch) => {
          const c = ch as Record<string, unknown>;
          return {
            timeSeconds: Number(c.timeSeconds ?? c.time_seconds ?? 0),
            timeLabel: String(c.timeLabel ?? c.time_label ?? '00:00'),
            stepType: (c.stepType as VideoChapter['stepType']) ?? 'pilot',
            title: toLocalized(c.title_ar ?? c.title, c.title_en ?? c.title),
            description: toLocalized(c.description_ar ?? c.description, c.description_en ?? c.description),
          };
        })
      : [
          {
            timeSeconds: 0,
            timeLabel: '00:00',
            stepType: 'flap',
            title: { ar: 'التحضير الجراحي', en: 'Surgical Preparation' },
            description: { ar: 'تقييم المعالم التشريحية وتأمين التبريد.', en: 'Evaluate landmarks and establish saline irrigation.' },
          },
          {
            timeSeconds: 45,
            timeLabel: '00:45',
            stepType: 'pilot',
            title: { ar: 'المثقاب الاسترشادي 2.0 مم', en: '2.0mm Pilot Osteotomy' },
            description: { ar: 'تحديد المحور والعمق الآمن.', en: 'Establish axis and safe working depth.' },
          },
          {
            timeSeconds: 90,
            timeLabel: '01:30',
            stepType: 'implant',
            title: { ar: 'تثبيت الغرسة النهائي', en: 'Fixture Insertion & Torque Check' },
            description: { ar: 'قياس العزم النهائي 35 Ncm.', en: 'Verify 35 Ncm primary stability.' },
          },
        ];

  const pearlsRaw = parseJsonField<unknown[]>(row.pearls ?? row.clinical_pearls, []);
  const pearls: LocalizedText[] = pearlsRaw.map((p) =>
    typeof p === 'string' ? { ar: p, en: p } : toLocalized(p)
  );

  const redFlagsRaw = parseJsonField<unknown[]>(row.red_flags ?? row.redFlags ?? (row.red_flag ? [row.red_flag] : []), []);
  const redFlags: LocalizedText[] = redFlagsRaw.map((r) =>
    typeof r === 'string' ? { ar: r, en: r } : toLocalized(r)
  );

  const pocketRaw = parseJsonField<Record<string, unknown> | null>(row.pocket_protocol, null);

  return {
    id: String(row.id),
    level_id: String(row.level_id ?? `level-${levelNumberFallback}`),
    level_number: Number(row.level_number ?? levelNumberFallback),
    order_index: Number(row.order_index ?? 1),
    title: toLocalized(row.title_ar ?? row.title, row.title_en ?? row.title),
    summary: toLocalized(row.summary_ar ?? row.summary ?? row.description, row.summary_en ?? row.summary ?? row.description),
    durationMinutes: Number(row.duration_minutes ?? row.durationMinutes ?? 12),
    videoUrl: row.video_url ? String(row.video_url) : undefined,
    videoThumbnailUrl: String(row.video_thumbnail_url ?? row.thumbnail_url ?? CLINICAL_ASSETS.cbctMandible),
    chapters,
    hotspotImageUrl: String(row.hotspot_image_url ?? row.diagram_url ?? CLINICAL_ASSETS.cbctMandible),
    hotspots: [],
    beforeImageUrl: String(row.before_image_url ?? CLINICAL_ASSETS.preOpRidge),
    afterImageUrl: String(row.after_image_url ?? CLINICAL_ASSETS.postOpImplant),
    beforeLabel: toLocalized(row.before_label, undefined, { ar: 'قبل الإجراء (Pre-Op)', en: 'Pre-Op' }),
    afterLabel: toLocalized(row.after_label, undefined, { ar: 'بعد الإجراء (Post-Op)', en: 'Post-Op' }),
    flashcards: [],
    pearls:
      pearls.length > 0
        ? pearls
        : [
            {
              ar: 'التحقق المستمر من التبريد الموضعي بالمحلول الملحي المبرد لتفادي النخر الحراري > 47°C.',
              en: 'Maintain continuous chilled saline irrigation to keep bone temperature below 47°C.',
            },
          ],
    redFlags:
      redFlags.length > 0
        ? redFlags
        : [
            {
              ar: 'عدم تجاوز هوامش الأمان التشريحية (2.0 مم فوق IAN و 1.5 مم عن السن المجاور).',
              en: 'Never breach critical safety clearances (2.0 mm above IAN, 1.5 mm from adjacent tooth).',
            },
          ],
    quizzes: [],
    pocketProtocol: {
      rpmRange: String(pocketRaw?.rpmRange ?? row.rpm_range ?? '800–1,000 RPM · Implant 20 RPM'),
      insertionTorque: String(pocketRaw?.insertionTorque ?? row.torque_range ?? '30 – 45 Ncm'),
      safetyDistances: [
        { ar: 'فوق القناة العصبية IAN: ≥ 2.0 مم', en: 'Above IAN Canal: ≥ 2.0 mm' },
        { ar: 'من السن المجاور: ≥ 1.5 مم', en: 'Adjacent Tooth: ≥ 1.5 mm' },
      ],
      irrigationRule: {
        ar: 'تبريد مستمر بمحلول ملحي معقم 0.9%',
        en: 'Continuous sterile 0.9% saline irrigation',
      },
      drillingSequence: {
        ar: 'Lance → Pilot 2.0mm → Depth Check → Sequential Drills → Fixture',
        en: 'Lance → Pilot 2.0mm → Depth Check → Sequential Drills → Fixture',
      },
    },
    source: 'supabase',
  };
}

export async function testSupabaseConnection(): Promise<SupabaseConnectionStatus> {
  try {
    const { data, error, status, statusText } = await supabase
      .from('anatomy_diagrams')
      .select('*')
      .order('order_index', { ascending: true });

    if (error) {
      const rawJson = JSON.stringify({
        status,
        statusText,
        code: error.code,
        message: error.message,
        details: error.details,
        hint: error.hint,
      });
      return {
        checked: true,
        connected: false,
        localMode: true,
        levelCount: STANDARD_20_ANATOMY_DIAGRAMS.length,
        anatomyCount: STANDARD_20_ANATOMY_DIAGRAMS.length,
        error: error.message || `HTTP ${status} ${statusText || ''}`.trim() || rawJson,
        errorCode: error.code || (status ? `HTTP_${status}` : undefined),
        errorDetails: [error.details, error.hint].filter(Boolean).join(' · ') || undefined,
        rawError: rawJson,
        configNote: supabaseConfig.configNote,
      };
    }

    const rowCount = Array.isArray(data) ? data.length : 0;
    return {
      checked: true,
      connected: true,
      localMode: false,
      levelCount: rowCount,
      anatomyCount: rowCount,
      configNote: supabaseConfig.configNote,
    };
  } catch (err) {
    const rawJson =
      err instanceof Error
        ? JSON.stringify({ name: err.name, message: err.message })
        : JSON.stringify(err);
    return {
      checked: true,
      connected: false,
      localMode: true,
      levelCount: STANDARD_20_ANATOMY_DIAGRAMS.length,
      anatomyCount: STANDARD_20_ANATOMY_DIAGRAMS.length,
      error: err instanceof Error ? err.message : rawJson,
      errorCode: 'LOCAL_MODE',
      rawError: rawJson,
      configNote: supabaseConfig.configNote,
    };
  }
}

export async function fetchRoadmapData(): Promise<{
  levels: ImplantLevel[];
  fromSupabase: boolean;
}> {
  try {
    const { data: levelRows, error: levelError } = await supabase
      .from('implant_levels')
      .select('*')
      .order('level_number', { ascending: true });

    const { data: lessonRows, error: lessonError } = await supabase
      .from('implant_lessons')
      .select('*')
      .order('order_index', { ascending: true });

    if (levelError || !levelRows || levelRows.length === 0) {
      // If levels table is empty, check if custom lessons exist in implant_lessons to attach to seed levels
      if (!lessonError && lessonRows && lessonRows.length > 0) {
        const mergedLevels = SEED_LEVELS.map((lvl) => {
          const remoteLessons = lessonRows
            .filter(
              (r) =>
                String(r.level_id ?? '') === lvl.id ||
                Number(r.level_number ?? 0) === lvl.level_number
            )
            .map((r) => normalizeLesson(r as Record<string, unknown>, lvl.level_number));
          return {
            ...lvl,
            lessons: remoteLessons.length > 0 ? [...lvl.lessons, ...remoteLessons] : lvl.lessons,
          };
        });
        return { levels: mergedLevels, fromSupabase: true };
      }
      return { levels: SEED_LEVELS, fromSupabase: false };
    }

    const normalizedLevels: ImplantLevel[] = levelRows.map((raw) => {
      const row = raw as Record<string, unknown>;
      const lvlNum = Number(row.level_number ?? 1);
      const seedMatch = SEED_LEVELS.find((s) => s.level_number === lvlNum);
      const matchingRemoteLessons = (lessonRows ?? [])
        .filter((l) => {
          const lr = l as Record<string, unknown>;
          return String(lr.level_id ?? '') === String(row.id) || Number(lr.level_number ?? 0) === lvlNum;
        })
        .map((l) => normalizeLesson(l as Record<string, unknown>, lvlNum));

      return {
        id: String(row.id),
        level_number: lvlNum,
        title: toLocalized(row.title_ar ?? row.title, row.title_en ?? row.title, seedMatch?.title),
        subtitle: toLocalized(row.subtitle_ar ?? row.subtitle, row.subtitle_en ?? row.subtitle, seedMatch?.subtitle),
        description: toLocalized(row.description_ar ?? row.description, row.description_en ?? row.description, seedMatch?.description),
        lessons: matchingRemoteLessons.length > 0 ? matchingRemoteLessons : seedMatch?.lessons ?? [],
      };
    });

    return { levels: normalizedLevels, fromSupabase: true };
  } catch {
    return { levels: SEED_LEVELS, fromSupabase: false };
  }
}

export async function fetchLessonDetails(baseLesson: ImplantLesson): Promise<ImplantLesson> {
  try {
    const [hotspotsRes, flashcardsRes, quizzesRes] = await Promise.all([
      supabase.from('lesson_hotspots').select('*').eq('lesson_id', baseLesson.id),
      supabase.from('implant_flashcards').select('*').eq('lesson_id', baseLesson.id),
      supabase.from('lesson_quizzes').select('*').eq('lesson_id', baseLesson.id),
    ]);

    const hotspots =
      !hotspotsRes.error && hotspotsRes.data && hotspotsRes.data.length > 0
        ? hotspotsRes.data.map((r) => normalizeHotspot(r as Record<string, unknown>))
        : baseLesson.hotspots;

    const flashcards =
      !flashcardsRes.error && flashcardsRes.data && flashcardsRes.data.length > 0
        ? flashcardsRes.data.map((r) => normalizeFlashcard(r as Record<string, unknown>))
        : baseLesson.flashcards;

    const quizzes =
      !quizzesRes.error && quizzesRes.data && quizzesRes.data.length > 0
        ? quizzesRes.data.map((r) => normalizeQuiz(r as Record<string, unknown>))
        : baseLesson.quizzes;

    return {
      ...baseLesson,
      hotspots,
      flashcards,
      quizzes,
    };
  } catch {
    return baseLesson;
  }
}

export async function fetchAtlasFlashcards(): Promise<{
  flashcards: ImplantFlashcard[];
  fromSupabase: boolean;
}> {
  try {
    const { data, error } = await supabase.from('implant_flashcards').select('*');
    if (error || !data || data.length === 0) {
      return { flashcards: SEED_FLASHCARDS, fromSupabase: false };
    }
    return {
      flashcards: data.map((r) => normalizeFlashcard(r as Record<string, unknown>)),
      fromSupabase: true,
    };
  } catch {
    return { flashcards: SEED_FLASHCARDS, fromSupabase: false };
  }
}

export async function fetchClinicalCases(): Promise<{
  cases: ClinicalCase[];
  fromSupabase: boolean;
}> {
  try {
    const { data, error } = await supabase.from('clinical_cases').select('*');
    if (error || !data || data.length === 0) {
      return { cases: SEED_CASES, fromSupabase: false };
    }

    const mapped: ClinicalCase[] = data.map((raw, idx) => {
      const r = raw as Record<string, unknown>;
      const fallbackCase = SEED_CASES[idx % SEED_CASES.length];
      const step1 = parseJsonField<ClinicalCase['step1Eligibility'] | null>(r.step1_eligibility ?? r.step1, null);
      const step2 = parseJsonField<ClinicalCase['step2Dimensions'] | null>(r.step2_dimensions ?? r.step2, null);
      const step3 = parseJsonField<ClinicalCase['step3Protocol'] | null>(r.step3_protocol ?? r.step3, null);

      return {
        id: String(r.id ?? `case-sb-${idx}`),
        title: toLocalized(r.title_ar ?? r.title, r.title_en ?? r.title, fallbackCase.title),
        patientProfile: toLocalized(r.patient_profile_ar ?? r.patient_profile, r.patient_profile_en ?? r.patient_profile, fallbackCase.patientProfile),
        medicalHistory: toLocalized(r.medical_history_ar ?? r.medical_history, r.medical_history_en ?? r.medical_history, fallbackCase.medicalHistory),
        chiefComplaint: toLocalized(r.chief_complaint_ar ?? r.chief_complaint, r.chief_complaint_en ?? r.chief_complaint, fallbackCase.chiefComplaint),
        cbctImageUrl: String(r.cbct_image_url ?? fallbackCase.cbctImageUrl),
        siteTooth: String(r.site_tooth ?? r.tooth_site ?? '#46'),
        boneHeightMm: Number(r.bone_height_mm ?? r.bone_height ?? 12),
        boneWidthMm: Number(r.bone_width_mm ?? r.bone_width ?? 7),
        boneDensity: (['D1', 'D2', 'D3', 'D4'].includes(String(r.bone_density)) ? String(r.bone_density) : 'D2') as ClinicalCase['boneDensity'],
        vitalStructure: toLocalized(r.vital_structure_ar ?? r.vital_structure, r.vital_structure_en ?? r.vital_structure, fallbackCase.vitalStructure),
        step1Eligibility: step1 ?? fallbackCase.step1Eligibility,
        step2Dimensions: step2 ?? fallbackCase.step2Dimensions,
        step3Protocol: step3 ?? fallbackCase.step3Protocol,
        masteryPoints: Number(r.mastery_points ?? 150),
        source: 'supabase',
      };
    });

    return { cases: mapped, fromSupabase: true };
  } catch {
    return { cases: SEED_CASES, fromSupabase: false };
  }
}

export async function fetchSurgicalChecklists(): Promise<{
  checklists: SurgicalChecklist[];
  fromSupabase: boolean;
}> {
  try {
    const { data, error } = await supabase
      .from('surgical_checklists')
      .select('*')
      .order('order_index', { ascending: true });

    if (error || !data || data.length === 0) {
      return { checklists: SEED_CHECKLISTS, fromSupabase: false };
    }

    const mapped: SurgicalChecklist[] = data.map((raw, idx) => {
      const r = raw as Record<string, unknown>;
      const fallback = SEED_CHECKLISTS[idx % SEED_CHECKLISTS.length];
      const rawPhase = String(r.phase ?? fallback.phase).toLowerCase();
      const phase: SurgicalChecklist['phase'] = rawPhase.includes('intra')
        ? 'intraop'
        : rawPhase.includes('post')
          ? 'postop'
          : 'preop';
      const itemsRaw = parseJsonField<unknown[]>(r.items, []);
      const items =
        itemsRaw.length > 0
          ? itemsRaw.map((item, i) => {
              const obj = item as Record<string, unknown>;
              return {
                id: String(obj.id ?? `${r.id}-item-${i}`),
                text: typeof item === 'string' ? { ar: item, en: item } : toLocalized(obj.text_ar ?? obj.text, obj.text_en ?? obj.text),
                criticalSpec: obj.criticalSpec ? String(obj.criticalSpec) : undefined,
              };
            })
          : fallback.items;

      return {
        id: String(r.id),
        phase,
        order_index: Number(r.order_index ?? idx + 1),
        title: toLocalized(r.title_ar ?? r.title, r.title_en ?? r.title, fallback.title),
        subtitle: toLocalized(r.subtitle_ar ?? r.subtitle, r.subtitle_en ?? r.subtitle, fallback.subtitle),
        items,
      };
    });

    return { checklists: mapped, fromSupabase: true };
  } catch {
    return { checklists: SEED_CHECKLISTS, fromSupabase: false };
  }
}

export interface CreateLessonInput {
  levelId: string;
  levelNumber: number;
  titleAr: string;
  titleEn: string;
  summaryAr: string;
  summaryEn: string;
  videoUrl: string;
  hotspotImageUrl: string;
  chapters: VideoChapter[];
  pearls: LocalizedText[];
  redFlag: LocalizedText;
  hotspots: Array<{
    x_percent: number;
    y_percent: number;
    title: LocalizedText;
    measurement: string;
    note: LocalizedText;
    severity: 'safe' | 'caution' | 'critical';
  }>;
  quizzes: Array<{
    question: LocalizedText;
    options: LocalizedText[];
    correctIndex: number;
    explanation: LocalizedText;
  }>;
}

export async function insertLessonWithChildren(input: CreateLessonInput): Promise<{
  success: boolean;
  lessonId?: string;
  error?: string;
}> {
  try {
    const lessonPayload = {
      level_id: input.levelId,
      level_number: input.levelNumber,
      order_index: Math.floor(Date.now() / 1000) % 10000,
      title: input.titleAr || input.titleEn,
      title_ar: input.titleAr || input.titleEn,
      title_en: input.titleEn || input.titleAr,
      summary: input.summaryAr || input.summaryEn,
      summary_ar: input.summaryAr || input.summaryEn,
      summary_en: input.summaryEn || input.summaryAr,
      video_url: input.videoUrl || null,
      hotspot_image_url: input.hotspotImageUrl || CLINICAL_ASSETS.cbctMandible,
      chapters: input.chapters,
      clinical_pearls: input.pearls,
      red_flags: [input.redFlag],
    };

    const { data: insertedLesson, error: lessonErr } = await supabase
      .from('implant_lessons')
      .insert(lessonPayload)
      .select()
      .single();

    if (lessonErr || !insertedLesson) {
      return { success: false, error: lessonErr?.message || 'Failed to insert lesson' };
    }

    const lessonId = String((insertedLesson as Record<string, unknown>).id);

    if (input.hotspots.length > 0) {
      const hotspotRows = input.hotspots.map((h) => ({
        lesson_id: lessonId,
        x_percent: h.x_percent,
        y_percent: h.y_percent,
        title: h.title.ar || h.title.en,
        title_ar: h.title.ar,
        title_en: h.title.en,
        measurement: h.measurement,
        note: h.note.ar || h.note.en,
        note_ar: h.note.ar,
        note_en: h.note.en,
        severity: h.severity,
      }));
      const { error: hsErr } = await supabase.from('lesson_hotspots').insert(hotspotRows);
      if (hsErr) {
        return { success: true, lessonId, error: `Lesson saved, hotspot warning: ${hsErr.message}` };
      }
    }

    if (input.quizzes.length > 0) {
      const quizRows = input.quizzes.map((q) => ({
        lesson_id: lessonId,
        question: q.question.ar || q.question.en,
        question_ar: q.question.ar,
        question_en: q.question.en,
        options: q.options,
        correct_index: q.correctIndex,
        explanation: q.explanation.ar || q.explanation.en,
        explanation_ar: q.explanation.ar,
        explanation_en: q.explanation.en,
      }));
      const { error: qErr } = await supabase.from('lesson_quizzes').insert(quizRows);
      if (qErr) {
        return { success: true, lessonId, error: `Lesson saved, quiz warning: ${qErr.message}` };
      }
    }

    return { success: true, lessonId };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Unexpected insert error',
    };
  }
}

export async function deleteLessonFromSupabase(lessonId: string): Promise<{
  success: boolean;
  error?: string;
}> {
  try {
    // Clean up child records if foreign keys do not cascade
    await supabase.from('lesson_hotspots').delete().eq('lesson_id', lessonId);
    await supabase.from('lesson_quizzes').delete().eq('lesson_id', lessonId);

    const { error } = await supabase.from('implant_lessons').delete().eq('id', lessonId);
    if (error) {
      return { success: false, error: error.message };
    }
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Unexpected delete error',
    };
  }
}

export async function insertClinicalCaseInSupabase(payload: {
  titleAr: string;
  titleEn: string;
  patientProfileAr: string;
  medicalHistoryAr: string;
  siteTooth: string;
  boneHeightMm: number;
  boneWidthMm: number;
  boneDensity: 'D1' | 'D2' | 'D3' | 'D4';
  vitalStructureAr: string;
  cbctImageUrl: string;
}): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await supabase.from('clinical_cases').insert({
      title: payload.titleAr || payload.titleEn,
      title_ar: payload.titleAr,
      title_en: payload.titleEn || payload.titleAr,
      patient_profile: payload.patientProfileAr,
      patient_profile_ar: payload.patientProfileAr,
      medical_history: payload.medicalHistoryAr,
      medical_history_ar: payload.medicalHistoryAr,
      site_tooth: payload.siteTooth,
      bone_height_mm: payload.boneHeightMm,
      bone_width_mm: payload.boneWidthMm,
      bone_density: payload.boneDensity,
      vital_structure: payload.vitalStructureAr,
      vital_structure_ar: payload.vitalStructureAr,
      cbct_image_url: payload.cbctImageUrl || CLINICAL_ASSETS.cbctMandible,
      mastery_points: 150,
    });
    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Unexpected error saving case',
    };
  }
}

export interface CreateAnatomyCardInput {
  anatomySystem: AnatomySystem;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  safetyMetric: string;
  irrigationAr: string;
  clinicalUsageAr: string;
  clinicalUsageEn: string;
  iconType: 'bone' | 'muscle' | 'nerve' | 'vessel' | 'sinus';
  imageUrl: string;
  lessonId?: string;
  hotspots: Array<{
    x_percent: number;
    y_percent: number;
    title: LocalizedText;
    measurement: string;
    note: LocalizedText;
    severity: 'safe' | 'caution' | 'critical';
  }>;
}

export async function insertAnatomyCardInSupabase(
  input: CreateAnatomyCardInput
): Promise<{ success: boolean; error?: string }> {
  try {
    const lessonId = input.lessonId || 'lesson-1-1';
    const hotspotsJson = input.hotspots.map((h, idx) => ({
      id: `hs-anat-${Date.now()}-${idx}`,
      lesson_id: lessonId,
      x_percent: h.x_percent,
      y_percent: h.y_percent,
      title: h.title,
      measurement: h.measurement,
      note: h.note,
      severity: h.severity,
    }));

    const { error } = await supabase.from('implant_flashcards').insert({
      lesson_id: lessonId,
      category: 'anatomy',
      anatomy_system: input.anatomySystem,
      title: input.titleAr || input.titleEn,
      title_ar: input.titleAr || input.titleEn,
      title_en: input.titleEn || input.titleAr,
      subtitle: input.subtitleAr || input.subtitleEn,
      subtitle_ar: input.subtitleAr || input.subtitleEn,
      subtitle_en: input.subtitleEn || input.subtitleAr,
      diameter: input.safetyMetric || 'Clinical Spec',
      rpm: input.anatomySystem === 'bones' ? 'CBCT Cortical Map' : input.anatomySystem === 'muscles' ? 'Biomechanics' : 'Neurovascular Margin',
      torque: input.anatomySystem === 'neurovascular' ? 'Zero Tolerance' : 'Surgical Reference',
      irrigation: input.irrigationAr || input.clinicalUsageAr,
      irrigation_ar: input.irrigationAr || input.clinicalUsageAr,
      irrigation_en: input.clinicalUsageEn || input.irrigationAr,
      clinical_usage: input.clinicalUsageAr || input.clinicalUsageEn,
      clinical_usage_ar: input.clinicalUsageAr || input.clinicalUsageEn,
      clinical_usage_en: input.clinicalUsageEn || input.clinicalUsageAr,
      icon_type: input.iconType,
      image_url: input.imageUrl || CLINICAL_ASSETS.cbctMandible,
      hotspots: hotspotsJson,
    });

    if (error) {
      return { success: false, error: error.message };
    }
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Unexpected error saving anatomy card',
    };
  }
}

function normalizePureAnatomyCategory(raw: unknown): PureAnatomyCategory {
  const s = String(raw ?? '').toLowerCase().trim();
  if (s.includes('musc')) return 'muscles';
  if (s.includes('nerv') || s.includes('vess') || s.includes('neuro')) return 'nerves_vessels';
  if (s.includes('teeth') || s.includes('tooth') || s.includes('tongue')) return 'teeth_tongue';
  return 'bones';
}

function normalizeAnatomyLabelPin(raw: unknown, idx: number): AnatomyLabelPin {
  const r = (raw ?? {}) as Record<string, unknown>;
  const boxX = Number(r.box_x ?? r.boxX ?? r.x ?? 10);
  const boxY = Number(r.box_y ?? r.boxY ?? r.y ?? 10);
  const rawWidth = r.width !== undefined && r.width !== null && r.width !== '' ? Number(r.width) : 18;
  const rawHeight = r.height !== undefined && r.height !== null && r.height !== '' ? Number(r.height) : 7;

  const hasTarget = r.target_x !== undefined || r.targetX !== undefined;
  const targetX = hasTarget ? Number(r.target_x ?? r.targetX) : undefined;
  const targetY = hasTarget ? Number(r.target_y ?? r.targetY ?? 50) : undefined;

  return {
    id: String(r.id ?? `lbl-${idx}-${Date.now()}`),
    box_x: Math.max(0, Math.min(98, Number.isFinite(boxX) ? boxX : 10)),
    box_y: Math.max(0, Math.min(98, Number.isFinite(boxY) ? boxY : 10)),
    width: Math.max(3, Math.min(98, Number.isFinite(rawWidth) ? rawWidth : 18)),
    height: Math.max(2.5, Math.min(98, Number.isFinite(rawHeight) ? rawHeight : 7)),
    label_ar: String(r.label_ar ?? r.labelAr ?? r.label ?? r.label_en ?? ''),
    label_en: String(r.label_en ?? r.labelEn ?? r.label ?? r.label_ar ?? ''),
    ...(targetX !== undefined && targetY !== undefined && Number.isFinite(targetX) && Number.isFinite(targetY)
      ? {
          target_x: Math.max(0, Math.min(100, targetX)),
          target_y: Math.max(0, Math.min(100, targetY)),
        }
      : {}),
  };
}

function normalizeSlugKey(slug: string): string {
  return slug
    .trim()
    .replace(/^.*\//, '')
    .split('?')[0]
    .replace(/\.(webp|png|jpe?g|svg|avif)$/i, '')
    .toLowerCase();
}

function mergeWithStandard20Diagrams(remoteDiagrams: AnatomyDiagram[]): AnatomyDiagram[] {
  const seenKeys = new Set(remoteDiagrams.map((d) => normalizeSlugKey(d.slug)));
  const merged = [...remoteDiagrams];

  for (const fallbackItem of buildLocal20AnatomyDiagrams()) {
    const key = normalizeSlugKey(fallbackItem.slug);
    if (!seenKeys.has(key)) {
      merged.push(fallbackItem);
      seenKeys.add(key);
    }
  }

  return merged.sort((a, b) => a.order_index - b.order_index);
}

const LOCAL_ANATOMY_PIN_OVERRIDES_KEY = 'implantpro_local_anatomy_pins_v1';

function readLocalAnatomyPinOverrides(): Record<string, AnatomyLabelPin[]> {
  try {
    const raw = localStorage.getItem(LOCAL_ANATOMY_PIN_OVERRIDES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const out: Record<string, AnatomyLabelPin[]> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (Array.isArray(v)) {
        out[k] = v.map((lbl, idx) => normalizeAnatomyLabelPin(lbl, idx));
      }
    }
    return out;
  } catch {
    return {};
  }
}

function writeLocalAnatomyPinOverride(slug: string, labels: AnatomyLabelPin[]): void {
  try {
    const existing = readLocalAnatomyPinOverrides();
    existing[normalizeSlugKey(slug)] = labels;
    localStorage.setItem(LOCAL_ANATOMY_PIN_OVERRIDES_KEY, JSON.stringify(existing));
  } catch {
    // Ignore storage quota errors
  }
}

function applyLocalPinOverrides(diagrams: AnatomyDiagram[]): AnatomyDiagram[] {
  const overrides = readLocalAnatomyPinOverrides();
  if (Object.keys(overrides).length === 0) return diagrams;
  return diagrams.map((d) => {
    const overrideLabels = overrides[normalizeSlugKey(d.slug)];
    return overrideLabels ? { ...d, labels: overrideLabels } : d;
  });
}

export async function fetchAnatomyDiagrams(): Promise<{
  diagrams: AnatomyDiagram[];
  fromSupabase: boolean;
  localMode?: boolean;
  error?: string;
  errorCode?: string;
  errorDetails?: string;
  rawError?: string;
}> {
  try {
    const { data, error } = await supabase
      .from('anatomy_diagrams')
      .select('*')
      .order('order_index', { ascending: true });

    if (error || !data || data.length === 0) {
      return {
        diagrams: applyLocalPinOverrides(buildLocal20AnatomyDiagrams()),
        fromSupabase: false,
        localMode: true,
      };
    }

    const mapped: AnatomyDiagram[] = data.map((raw, idx) => {
      const r = raw as Record<string, unknown>;
      const rawLabels = parseJsonField<unknown[]>(r.labels ?? r.pins ?? r.hotspots, []);
      const imageFilename = r.image_filename ? String(r.image_filename).trim() : undefined;
      const imagePath = r.image_path ? String(r.image_path).trim() : undefined;
      const slug = String(
        imageFilename || imagePath || r.slug || r.image_slug || r.filename || r.image_url || ''
      ).trim();
      const rawTitle = r.title ? String(r.title).trim() : undefined;
      const rawTitleEn = String(r.title_en ?? r.title ?? r.title_ar ?? '').trim();
      return {
        id: String(r.id ?? `anat-sb-${idx}`),
        slug,
        ...(imageFilename ? { image_filename: imageFilename } : {}),
        ...(imagePath ? { image_path: imagePath } : {}),
        category: normalizePureAnatomyCategory(r.category),
        ...(rawTitle ? { title: rawTitle } : {}),
        title_ar: String(r.title_ar ?? r.title ?? r.title_en ?? ''),
        title_en: rawTitleEn,
        order_index: Number(r.order_index ?? idx + 1),
        labels: rawLabels.map((lbl, lIdx) => normalizeAnatomyLabelPin(lbl, lIdx)),
        source: 'supabase',
      };
    });

    const complete20 = applyLocalPinOverrides(mergeWithStandard20Diagrams(mapped));

    return { diagrams: complete20, fromSupabase: true, localMode: false };
  } catch {
    // Zero-crash guarantee: automatically fall back to all 20 built-in ImageKit diagrams
    return {
      diagrams: applyLocalPinOverrides(buildLocal20AnatomyDiagrams()),
      fromSupabase: false,
      localMode: true,
    };
  }
}

export interface UpsertAnatomyDiagramInput {
  id?: string;
  slug: string;
  category: PureAnatomyCategory;
  title_ar: string;
  title_en: string;
  order_index: number;
  labels: AnatomyLabelPin[];
}

export async function upsertAnatomyDiagramInSupabase(
  input: UpsertAnatomyDiagramInput
): Promise<{ success: boolean; diagramId?: string; savedTo?: 'supabase' | 'local'; error?: string }> {
  // Always cache pin edits locally so visual coordinate edits persist immediately even offline
  writeLocalAnatomyPinOverride(input.slug, input.labels);

  try {
    const payload = {
      slug: input.slug.trim(),
      category: input.category,
      title_ar: input.title_ar.trim() || input.title_en.trim(),
      title_en: input.title_en.trim() || input.title_ar.trim(),
      order_index: Number(input.order_index) || 1,
      labels: input.labels,
    };

    if (input.id && !input.id.startsWith('seed-') && !input.id.startsWith('local-')) {
      const { error } = await supabase
        .from('anatomy_diagrams')
        .update(payload)
        .eq('id', input.id);
      if (error) {
        return {
          success: true,
          diagramId: input.id,
          savedTo: 'local',
          error: error.message || JSON.stringify(error),
        };
      }
      return { success: true, diagramId: input.id, savedTo: 'supabase' };
    }

    const { data, error } = await supabase
      .from('anatomy_diagrams')
      .insert(payload)
      .select()
      .single();

    if (error) {
      return {
        success: true,
        diagramId: input.id,
        savedTo: 'local',
        error: error.message || JSON.stringify(error),
      };
    }
    return {
      success: true,
      diagramId: data ? String((data as Record<string, unknown>).id) : input.id,
      savedTo: 'supabase',
    };
  } catch (err) {
    return {
      success: true,
      diagramId: input.id,
      savedTo: 'local',
      error: err instanceof Error ? err.message : JSON.stringify(err),
    };
  }
}

export async function deleteAnatomyDiagramFromSupabase(
  diagramId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await supabase
      .from('anatomy_diagrams')
      .delete()
      .eq('id', diagramId);
    if (error) {
      return {
        success: false,
        error: error.message || JSON.stringify(error),
      };
    }
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : JSON.stringify(err),
    };
  }
}

export const STANDARD_20_ANATOMY_DIAGRAMS: Array<{
  slug: string;
  category: PureAnatomyCategory;
  title_ar: string;
  title_en: string;
  order_index: number;
  labels: AnatomyLabelPin[];
}> = [
  {
    slug: 'Frontal_skull.jpg',
    category: 'bones',
    title_ar: 'الجمجمة - المنظر الأمامي',
    title_en: 'Frontal Skull',
    order_index: 1,
    labels: [
      { id: 'fs-1', label_ar: 'العظم الجبهي', label_en: 'Frontal Bone', box_x: 4, box_y: 14, width: 20, height: 8 },
      { id: 'fs-2', label_ar: 'الحجاج والعظم الوجني', label_en: 'Orbit & Zygomatic Bone', box_x: 75, box_y: 38, width: 22, height: 8 },
      { id: 'fs-3', label_ar: 'الفك العلوي', label_en: 'Maxilla', box_x: 4, box_y: 56, width: 18, height: 8 },
      { id: 'fs-4', label_ar: 'الفك السفلي والثقبة الذقنية', label_en: 'Mandible & Mental Foramen', box_x: 75, box_y: 74, width: 22, height: 8 },
    ],
  },
  {
    slug: 'Lateral_skull.jpg',
    category: 'bones',
    title_ar: 'الجمجمة - المنظر الجانبي',
    title_en: 'Lateral Skull',
    order_index: 2,
    labels: [
      { id: 'ls-1', label_ar: 'العظم الصدغي', label_en: 'Temporal Bone', box_x: 74, box_y: 34, width: 21, height: 8 },
      { id: 'ls-2', label_ar: 'القوس الوجنية', label_en: 'Zygomatic Arch', box_x: 4, box_y: 44, width: 20, height: 8 },
      { id: 'ls-3', label_ar: 'الناتئ الخشائي', label_en: 'Mastoid Process', box_x: 74, box_y: 62, width: 21, height: 8 },
      { id: 'ls-4', label_ar: 'رأد الفك السفلي واللقمة', label_en: 'Mandibular Ramus & Condyle', box_x: 4, box_y: 72, width: 22, height: 8 },
    ],
  },
  {
    slug: 'Inferior_skull.jpg',
    category: 'bones',
    title_ar: 'قاعدة الجمجمة - المنظر السفلي',
    title_en: 'Inferior Skull',
    order_index: 3,
    labels: [
      { id: 'is-1', label_ar: 'الحنك الصلب والعظم الحنكي', label_en: 'Hard Palate & Palatine Bone', box_x: 4, box_y: 18, width: 22, height: 8 },
      { id: 'is-2', label_ar: 'الثقبة البيضية والشوكية', label_en: 'Foramen Ovale & Spinosum', box_x: 75, box_y: 44, width: 22, height: 8 },
      { id: 'is-3', label_ar: 'القناة السباتية', label_en: 'Carotid Canal', box_x: 4, box_y: 56, width: 20, height: 8 },
      { id: 'is-4', label_ar: 'الثقبة العظمى', label_en: 'Foramen Magnum', box_x: 75, box_y: 70, width: 20, height: 8 },
    ],
  },
  {
    slug: 'Midsagittal_skull.jpg',
    category: 'bones',
    title_ar: 'المقطع السهمي الناصف للجمجمة',
    title_en: 'Midsagittal Skull',
    order_index: 4,
    labels: [
      { id: 'ms-1', label_ar: 'الجيب الجبهي', label_en: 'Frontal Sinus', box_x: 4, box_y: 22, width: 19, height: 8 },
      { id: 'ms-2', label_ar: 'الصفيحة المصفوية والسرج التركي', label_en: 'Cribriform Plate & Sella Turcica', box_x: 74, box_y: 28, width: 23, height: 8 },
      { id: 'ms-3', label_ar: 'الجيب الوتدي', label_en: 'Sphenoid Sinus', box_x: 74, box_y: 52, width: 20, height: 8 },
      { id: 'ms-4', label_ar: 'الناتئ الحنكي للفك العلوي', label_en: 'Palatine Process of Maxilla', box_x: 4, box_y: 66, width: 22, height: 8 },
    ],
  },
  {
    slug: 'Skull_arteries.jpg',
    category: 'nerves_vessels',
    title_ar: 'شرايين الجمجمة والوجه',
    title_en: 'Skull Arteries',
    order_index: 5,
    labels: [
      { id: 'sa-1', label_ar: 'الشريان السباتي الظاهر', label_en: 'External Carotid Artery', box_x: 4, box_y: 72, width: 22, height: 8 },
      { id: 'sa-2', label_ar: 'الشريان الفكي', label_en: 'Maxillary Artery', box_x: 4, box_y: 44, width: 20, height: 8 },
      { id: 'sa-3', label_ar: 'الشريان الصدغي السطحي', label_en: 'Superficial Temporal Artery', box_x: 74, box_y: 22, width: 23, height: 8 },
      { id: 'sa-4', label_ar: 'الشريان الوجهي واللساني', label_en: 'Facial & Lingual Arteries', box_x: 74, box_y: 64, width: 22, height: 8 },
    ],
  },
  {
    slug: 'Nasal_septum.jpg',
    category: 'bones',
    title_ar: 'الحاجز الأنفي',
    title_en: 'Nasal Septum',
    order_index: 6,
    labels: [
      { id: 'ns-1', label_ar: 'الصفيحة العمودية للعظم الغربالي', label_en: 'Perpendicular Plate of Ethmoid', box_x: 4, box_y: 26, width: 23, height: 8 },
      { id: 'ns-2', label_ar: 'غضروف الحاجز الأنفي', label_en: 'Septal Nasal Cartilage', box_x: 4, box_y: 52, width: 21, height: 8 },
      { id: 'ns-3', label_ar: 'عظم الميكعة (Vomer)', label_en: 'Vomer Bone', box_x: 75, box_y: 48, width: 20, height: 8 },
      { id: 'ns-4', label_ar: 'قاع جوف الأنف والحنك', label_en: 'Nasal Floor & Hard Palate', box_x: 75, box_y: 72, width: 22, height: 8 },
    ],
  },
  {
    slug: 'Paranasal_sinuses.jpg',
    category: 'bones',
    title_ar: 'الجيوب المجاورة للأنف',
    title_en: 'Paranasal Sinuses',
    order_index: 7,
    labels: [
      { id: 'ps-1', label_ar: 'الجيب الجبهي', label_en: 'Frontal Sinus', box_x: 4, box_y: 18, width: 19, height: 8 },
      { id: 'ps-2', label_ar: 'الخلايا الغربالية', label_en: 'Ethmoid Air Cells', box_x: 75, box_y: 34, width: 20, height: 8 },
      { id: 'ps-3', label_ar: 'الجيب الفكي وغشاء شنايدر', label_en: 'Maxillary Sinus', box_x: 4, box_y: 54, width: 21, height: 8 },
      { id: 'ps-4', label_ar: 'الجيب الوتدي', label_en: 'Sphenoid Sinus', box_x: 75, box_y: 60, width: 20, height: 8 },
    ],
  },
  {
    slug: 'Leteral_muscles_layer_1.jpg',
    category: 'muscles',
    title_ar: 'عضلات الوجه الجانبية - الطبقة 1',
    title_en: 'Lateral Muscles Layer 1',
    order_index: 8,
    labels: [
      { id: 'm1-1', label_ar: 'العضلة الصدغية', label_en: 'Temporalis Muscle', box_x: 74, box_y: 20, width: 20, height: 8 },
      { id: 'm1-2', label_ar: 'العضلة الدويرية العينية', label_en: 'Orbicularis Oculi', box_x: 4, box_y: 32, width: 20, height: 8 },
      { id: 'm1-3', label_ar: 'العضلة الماضغة', label_en: 'Masseter Muscle', box_x: 74, box_y: 58, width: 20, height: 8 },
      { id: 'm1-4', label_ar: 'العضلة الدويرية الفموية', label_en: 'Orbicularis Oris', box_x: 4, box_y: 64, width: 20, height: 8 },
    ],
  },
  {
    slug: 'Lateral_muscles_layer_2.jpg',
    category: 'muscles',
    title_ar: 'عضلات الوجه الجانبية - الطبقة 2',
    title_en: 'Lateral Muscles Layer 2',
    order_index: 9,
    labels: [
      { id: 'm2-1', label_ar: 'العضلة الوجنية الكبيرة', label_en: 'Zygomaticus Major', box_x: 4, box_y: 42, width: 20, height: 8 },
      { id: 'm2-2', label_ar: 'العضلة المبوقة', label_en: 'Buccinator Muscle', box_x: 4, box_y: 62, width: 20, height: 8 },
      { id: 'm2-3', label_ar: 'العضلة الماضغة العميقة', label_en: 'Deep Masseter', box_x: 74, box_y: 52, width: 20, height: 8 },
      { id: 'm2-4', label_ar: 'العضلة القترائية', label_en: 'Sternocleidomastoid', box_x: 74, box_y: 78, width: 22, height: 8 },
    ],
  },
  {
    slug: 'Lateral_muscles_layer_3.jpg',
    category: 'muscles',
    title_ar: 'عضلات الوجه الجانبية - الطبقة 3',
    title_en: 'Lateral Muscles Layer 3',
    order_index: 10,
    labels: [
      { id: 'm3-1', label_ar: 'وتر العضلة الصدغية', label_en: 'Temporalis Tendon', box_x: 74, box_y: 26, width: 21, height: 8 },
      { id: 'm3-2', label_ar: 'العضلة الجناحية الوحشية', label_en: 'Lateral Pterygoid', box_x: 4, box_y: 46, width: 20, height: 8 },
      { id: 'm3-3', label_ar: 'العضلة الجناحية الإنسية', label_en: 'Medial Pterygoid', box_x: 74, box_y: 62, width: 20, height: 8 },
      { id: 'm3-4', label_ar: 'العضلة الذقنية وخافضة الشفة', label_en: 'Mentalis & Depressor Labii', box_x: 4, box_y: 72, width: 22, height: 8 },
    ],
  },
  {
    slug: 'Lateral_muscles_layer_4.jpg',
    category: 'muscles',
    title_ar: 'عضلات الوجه الجانبية - الطبقة 4',
    title_en: 'Lateral Muscles Layer 4',
    order_index: 11,
    labels: [
      { id: 'm4-1', label_ar: 'العصب السنخي السفلي', label_en: 'Inferior Alveolar Nerve', box_x: 74, box_y: 52, width: 22, height: 8 },
      { id: 'm4-2', label_ar: 'العصب اللساني', label_en: 'Lingual Nerve', box_x: 4, box_y: 58, width: 19, height: 8 },
      { id: 'm4-3', label_ar: 'العصب تحت الحجاج', label_en: 'Infraorbital Nerve', box_x: 4, box_y: 36, width: 20, height: 8 },
      { id: 'm4-4', label_ar: 'العضلة الضرسية اللامية', label_en: 'Mylohyoid Muscle', box_x: 74, box_y: 74, width: 20, height: 8 },
    ],
  },
  {
    slug: 'Lateral_muscles_layer_5.jpg',
    category: 'muscles',
    title_ar: 'عضلات الوجه الجانبية - الطبقة 5',
    title_en: 'Lateral Muscles Layer 5',
    order_index: 12,
    labels: [
      { id: 'm5-1', label_ar: 'المفصل الفكي الصدغي', label_en: 'Temporomandibular Joint (TMJ)', box_x: 73, box_y: 34, width: 24, height: 8 },
      { id: 'm5-2', label_ar: 'الصفيحة الجناحية الوحشية', label_en: 'Lateral Pterygoid Plate', box_x: 4, box_y: 44, width: 22, height: 8 },
      { id: 'm5-3', label_ar: 'العضلة المضيقة العلوية للبلعوم', label_en: 'Superior Pharyngeal Constrictor', box_x: 74, box_y: 60, width: 23, height: 8 },
      { id: 'm5-4', label_ar: 'الشريان تحت اللسان', label_en: 'Sublingual Artery', box_x: 4, box_y: 72, width: 20, height: 8 },
    ],
  },
  {
    slug: 'Mouth.jpg',
    category: 'teeth_tongue',
    title_ar: 'تجويف الفم - المنظر الأمامي',
    title_en: 'Mouth',
    order_index: 13,
    labels: [
      { id: 'mo-1', label_ar: 'الحنك الصلب والرخو', label_en: 'Hard & Soft Palate', box_x: 4, box_y: 18, width: 20, height: 8 },
      { id: 'mo-2', label_ar: 'اللهاة والأقواس الحنكية', label_en: 'Uvula & Palatoglossal Arch', box_x: 75, box_y: 30, width: 22, height: 8 },
      { id: 'mo-3', label_ar: 'اللثة المتقرنة والدهليز', label_en: 'Keratinized Gingiva & Vestibule', box_x: 4, box_y: 68, width: 22, height: 8 },
      { id: 'mo-4', label_ar: 'لجام اللسان وأرضية الفم', label_en: 'Lingual Frenulum & Floor', box_x: 75, box_y: 72, width: 22, height: 8 },
    ],
  },
  {
    slug: 'Lateral_mouth.jpg',
    category: 'teeth_tongue',
    title_ar: 'تجويف الفم - المقطع الجانبي',
    title_en: 'Lateral Mouth',
    order_index: 14,
    labels: [
      { id: 'lm-1', label_ar: 'الحنك الصلب', label_en: 'Hard Palate', box_x: 4, box_y: 24, width: 18, height: 8 },
      { id: 'lm-2', label_ar: 'الحنك الرخو', label_en: 'Soft Palate', box_x: 75, box_y: 30, width: 18, height: 8 },
      { id: 'lm-3', label_ar: 'العضلة الذقنية اللسانية', label_en: 'Genioglossus Muscle', box_x: 4, box_y: 58, width: 21, height: 8 },
      { id: 'lm-4', label_ar: 'العظم اللامي ولسان المزمار', label_en: 'Hyoid Bone & Epiglottis', box_x: 75, box_y: 70, width: 22, height: 8 },
    ],
  },
  {
    slug: 'Tongue.jpg',
    category: 'teeth_tongue',
    title_ar: 'تشريح اللسان',
    title_en: 'Tongue',
    order_index: 15,
    labels: [
      { id: 'tg-1', label_ar: 'الحليمات الكأسية', label_en: 'Circumvallate Papillae', box_x: 4, box_y: 34, width: 21, height: 8 },
      { id: 'tg-2', label_ar: 'التلم الانتهائي والثقبة العوراء', label_en: 'Sulcus Terminalis & Foramen Cecum', box_x: 74, box_y: 38, width: 23, height: 8 },
      { id: 'tg-3', label_ar: 'اللسان الأمامي والحليمات الفطرية', label_en: 'Anterior Dorsum & Fungiform', box_x: 4, box_y: 66, width: 22, height: 8 },
      { id: 'tg-4', label_ar: 'اللوزة اللسانية', label_en: 'Lingual Tonsil', box_x: 75, box_y: 18, width: 19, height: 8 },
    ],
  },
  {
    slug: 'Marginal_Gingiva.jpg',
    category: 'teeth_tongue',
    title_ar: 'اللثة الحافية والأنسجة الداعمة',
    title_en: 'Marginal Gingiva',
    order_index: 16,
    labels: [
      { id: 'mg-1', label_ar: 'الميزاب اللثوي الحر', label_en: 'Free Gingival Groove', box_x: 4, box_y: 26, width: 20, height: 8 },
      { id: 'mg-2', label_ar: 'اللثة الملتصقة المتقرنة', label_en: 'Attached Keratinized Gingiva', box_x: 74, box_y: 44, width: 23, height: 8 },
      { id: 'mg-3', label_ar: 'الموصل المخاطي اللثوي', label_en: 'Mucogingival Junction (MGJ)', box_x: 4, box_y: 58, width: 22, height: 8 },
      { id: 'mg-4', label_ar: 'الحليمة بين السنية', label_en: 'Interdental Papilla', box_x: 74, box_y: 22, width: 20, height: 8 },
    ],
  },
  {
    slug: 'Tooth.jpg',
    category: 'teeth_tongue',
    title_ar: 'التشريح الداخلي للسن',
    title_en: 'Tooth',
    order_index: 17,
    labels: [
      { id: 'th-1', label_ar: 'الميناء والعاج', label_en: 'Enamel & Dentin', box_x: 4, box_y: 18, width: 18, height: 8 },
      { id: 'th-2', label_ar: 'حجرة اللب والقناة الجذرية', label_en: 'Pulp Chamber & Root Canal', box_x: 75, box_y: 38, width: 22, height: 8 },
      { id: 'th-3', label_ar: 'الرباط حول السني', label_en: 'Periodontal Ligament (PDL)', box_x: 4, box_y: 56, width: 22, height: 8 },
      { id: 'th-4', label_ar: 'العظم السنخي والذروة', label_en: 'Alveolar Bone & Apical Foramen', box_x: 75, box_y: 74, width: 22, height: 8 },
    ],
  },
  {
    slug: 'Teeth.jpg',
    category: 'teeth_tongue',
    title_ar: 'الأسنان وتشريح الجذور',
    title_en: 'Teeth',
    order_index: 18,
    labels: [
      { id: 'ts-1', label_ar: 'القواطع المركزية والجانبية', label_en: 'Central & Lateral Incisors', box_x: 4, box_y: 22, width: 22, height: 8 },
      { id: 'ts-2', label_ar: 'الأنياب', label_en: 'Canines', box_x: 75, box_y: 34, width: 18, height: 8 },
      { id: 'ts-3', label_ar: 'الضواحك الأولى والثانية', label_en: 'First & Second Premolars', box_x: 4, box_y: 54, width: 22, height: 8 },
      { id: 'ts-4', label_ar: 'الأرحاء', label_en: 'Molars', box_x: 75, box_y: 68, width: 18, height: 8 },
    ],
  },
  {
    slug: 'Permanent_teeth.jpg',
    category: 'teeth_tongue',
    title_ar: 'الأسنان الدائمة',
    title_en: 'Permanent Teeth',
    order_index: 19,
    labels: [
      { id: 'pt-1', label_ar: 'الرباعية السنية العلوية', label_en: 'Maxillary Arch (16 Teeth)', box_x: 4, box_y: 20, width: 22, height: 8 },
      { id: 'pt-2', label_ar: 'الضاحك الأول العلوي', label_en: 'Maxillary First Premolar', box_x: 75, box_y: 34, width: 22, height: 8 },
      { id: 'pt-3', label_ar: 'الرحى الأولى السفلية', label_en: 'Mandibular First Molar', box_x: 4, box_y: 66, width: 22, height: 8 },
      { id: 'pt-4', label_ar: 'القوس السنية السفلية', label_en: 'Mandibular Arch (16 Teeth)', box_x: 75, box_y: 74, width: 22, height: 8 },
    ],
  },
  {
    slug: 'Deciduous_teeth.jpg',
    category: 'teeth_tongue',
    title_ar: 'الأسنان اللبنية',
    title_en: 'Deciduous Teeth',
    order_index: 20,
    labels: [
      { id: 'dt-1', label_ar: 'القاطع المركزي اللبني', label_en: 'Primary Central Incisor', box_x: 4, box_y: 22, width: 22, height: 8 },
      { id: 'dt-2', label_ar: 'الناب اللبني', label_en: 'Primary Canine', box_x: 75, box_y: 38, width: 20, height: 8 },
      { id: 'dt-3', label_ar: 'الرحى اللبنية الأولى', label_en: 'Primary First Molar', box_x: 4, box_y: 58, width: 21, height: 8 },
      { id: 'dt-4', label_ar: 'الرحى اللبنية الثانية', label_en: 'Primary Second Molar', box_x: 75, box_y: 70, width: 21, height: 8 },
    ],
  },
];

export function buildLocal20AnatomyDiagrams(): AnatomyDiagram[] {
  return STANDARD_20_ANATOMY_DIAGRAMS.map((item) => ({
    id: `local-${item.order_index}`,
    slug: item.slug,
    category: item.category,
    title_ar: item.title_ar,
    title_en: item.title_en,
    order_index: item.order_index,
    labels: item.labels,
    source: 'seed',
  }));
}

function verifyImageUrlInBrowser(url: string): Promise<boolean> {
  return new Promise((resolve) => {
    if (!url || typeof Image === 'undefined') {
      resolve(false);
      return;
    }
    const img = new Image();
    img.referrerPolicy = 'no-referrer';
    let settled = false;
    const timer = window.setTimeout(() => {
      if (!settled) {
        settled = true;
        resolve(false);
      }
    }, 6500);

    img.onload = () => {
      if (!settled) {
        settled = true;
        window.clearTimeout(timer);
        resolve(true);
      }
    };
    img.onerror = () => {
      if (!settled) {
        settled = true;
        window.clearTimeout(timer);
        resolve(false);
      }
    };
    img.src = url;
  });
}

export interface SyncAnatomyResult {
  success: boolean;
  localMode: boolean;
  diagrams: AnatomyDiagram[];
  seeded: boolean;
  totalLabels: number;
  verifiedImageKitCount: number;
  failedUrls: string[];
  error?: string;
}

export async function syncAllAnatomyDiagrams(): Promise<SyncAnatomyResult> {
  let mapped: AnatomyDiagram[] = [];
  let seeded = false;
  let localMode = false;

  try {
    const initialRes = await supabase
      .from('anatomy_diagrams')
      .select('*')
      .order('order_index', { ascending: true });

    if (initialRes.error) {
      localMode = true;
      mapped = buildLocal20AnatomyDiagrams();
    } else {
      let rows = initialRes.data ?? [];

      // Automatically seed/upsert any missing slugs out of the 20 standard diagrams
      const existingKeys = new Set(
        rows.map((raw) => {
          const r = raw as Record<string, unknown>;
          return normalizeSlugKey(
            String(r.image_filename ?? r.image_path ?? r.slug ?? '')
          );
        })
      );
      const missingItems = STANDARD_20_ANATOMY_DIAGRAMS.filter(
        (item) => !existingKeys.has(normalizeSlugKey(item.slug))
      );

      if (missingItems.length > 0) {
        const seedPayload = missingItems.map((item) => ({
          slug: item.slug,
          category: item.category,
          title_ar: item.title_ar,
          title_en: item.title_en,
          order_index: item.order_index,
          labels: item.labels,
        }));

        let upsertRes = await supabase
          .from('anatomy_diagrams')
          .upsert(seedPayload, { onConflict: 'slug' })
          .select();

        if (upsertRes.error && upsertRes.error.code === '42P10') {
          upsertRes = await supabase
            .from('anatomy_diagrams')
            .insert(seedPayload)
            .select();
        }

        if (!upsertRes.error) {
          seeded = true;
          const refetchRes = await supabase
            .from('anatomy_diagrams')
            .select('*')
            .order('order_index', { ascending: true });

          if (!refetchRes.error && refetchRes.data) {
            rows = refetchRes.data;
          }
        }
      }

      const remoteMapped = rows.map((raw, idx) => {
        const r = raw as Record<string, unknown>;
        const rawLabels = parseJsonField<unknown[]>(r.labels ?? r.pins ?? r.hotspots, []);
        const imageFilename = r.image_filename ? String(r.image_filename).trim() : undefined;
        const imagePath = r.image_path ? String(r.image_path).trim() : undefined;
        const slug = String(
          imageFilename || imagePath || r.slug || r.image_slug || r.filename || r.image_url || ''
        ).trim();
        const rawTitle = r.title ? String(r.title).trim() : undefined;
        const rawTitleEn = String(r.title_en ?? r.title ?? r.title_ar ?? '').trim();
        return {
          id: String(r.id ?? `anat-sb-${idx}`),
          slug,
          ...(imageFilename ? { image_filename: imageFilename } : {}),
          ...(imagePath ? { image_path: imagePath } : {}),
          category: normalizePureAnatomyCategory(r.category),
          ...(rawTitle ? { title: rawTitle } : {}),
          title_ar: String(r.title_ar ?? r.title ?? r.title_en ?? ''),
          title_en: rawTitleEn,
          order_index: Number(r.order_index ?? idx + 1),
          labels: rawLabels.map((lbl, lIdx) => normalizeAnatomyLabelPin(lbl, lIdx)),
          source: 'supabase' as const,
        };
      });

      mapped = mergeWithStandard20Diagrams(remoteMapped);
    }
  } catch {
    // Graceful zero-crash fallback when Supabase fails to fetch
    localMode = true;
    mapped = buildLocal20AnatomyDiagrams();
  }

  // Verify ImageKit URLs concurrently (including .webp/.png/.jpg & space/hyphen fallbacks)
  const verificationResults = await Promise.all(
    mapped.map(async (diag) => {
      const candidates = getAnatomyImageCandidates(getDiagramFilename(diag), 'thumb');
      for (const candidateUrl of candidates) {
        const ok = await verifyImageUrlInBrowser(candidateUrl);
        if (ok) {
          return { url: candidateUrl, ok: true };
        }
      }
      return { url: candidates[0] ?? getDiagramFilename(diag), ok: false };
    })
  );

  const verifiedImageKitCount = verificationResults.filter((r) => r.ok).length;
  const failedUrls = verificationResults.filter((r) => !r.ok).map((r) => r.url);
  const totalLabels = mapped.reduce((sum, d) => sum + d.labels.length, 0);

  return {
    success: true,
    localMode,
    diagrams: mapped,
    seeded,
    totalLabels,
    verifiedImageKitCount,
    failedUrls,
  };
}

const LOCAL_MODULES_STORAGE_KEY = 'implantpro_local_modules_v1';

export const SEED_IMPLANT_MODULES: ImplantModule[] = [
  // STAGE 2: Patient Selection & Pre-op Assessment
  {
    id: 'seed-stage2-contraindications',
    stage_number: 2,
    order_index: 1,
    category: 'preop_planning',
    title_en: 'Contraindications & Triage',
    summary_en:
      'Screen every patient before surgery to separate absolute contraindications (do not place implants) from relative risks that require medical optimization first.',
    source: 'seed',
    structured_content: [
      {
        heading: 'Medical Risk Stratification',
        summary_en: 'Tap any clinical rule card below for why it matters and exact surgical action.',
        key_terms_en: [
          'IV Bisphosphonates',
          'Recent MI <6m',
          'Head/Neck Radiotherapy',
          'HbA1c ≤ 7.0%',
          'Smoking Cessation Protocol',
          'Oral Bisphosphonates',
        ],
        measurements: 'HbA1c ≤ 7.0% · Recent MI <6m',
        clinical_steps: [
          {
            title: 'IV Bisphosphonates',
            badge: 'High MRONJ Risk',
            severity: 'critical',
            detail:
              'Why it matters: Intravenous antiresorptives (e.g., zoledronic acid) halt jawbone turnover and blood supply, causing high risk of Medication-Related Osteonecrosis of the Jaw (MRONJ). What to do: Elective implants are contraindicated; refer to the physician and use non-surgical prosthetics.',
          },
          {
            title: 'Recent MI or CVA (< 6 Months)',
            badge: 'Absolute Contraindication',
            severity: 'critical',
            detail:
              'Why it matters: Surgical stress and vasoconstrictors within 6 months of a heart attack (MI) or stroke (CVA) carry life-threatening cardiac risk. What to do: Defer all elective implant surgery for at least 6 months and obtain written cardiology clearance.',
          },
          {
            title: 'Head & Neck Radiotherapy',
            badge: 'Osteoradionecrosis Risk',
            severity: 'critical',
            detail:
              'Why it matters: High-dose jaw radiation damages small bone vessels permanently, impairing osseointegration and triggering non-healing bone necrosis. What to do: Avoid routine placement in irradiated fields unless managed with a specialist oncology surgical team.',
          },
          {
            title: 'Glycemic Control (Diabetes Mellitus)',
            badge: 'HbA1c ≤ 7.0%',
            severity: 'caution',
            detail:
              'Why it matters: Elevated blood glucose impairs white blood cell defense and collagen healing, increasing early infection and implant failure. What to do: Confirm a current HbA1c ≤ 7.0% before scheduling surgery; postpone if uncontrolled.',
          },
          {
            title: 'Smoking Cessation Protocol',
            badge: 'Stop 2 Wks Pre-Op',
            severity: 'caution',
            detail:
              'Why it matters: Nicotine constricts gingival capillaries and cuts oxygen delivery to the healing osteotomy, doubling failure rates. What to do: Require complete smoking cessation 1–2 weeks before surgery and 4–8 weeks after placement.',
          },
        ],
        key_points: [
          'Absolute Contraindications: IV Bisphosphonates, Recent MI <6m, and active Head/Neck Radiotherapy.',
          'Relative Contraindications: Require HbA1c ≤ 7.0% control and a structured Smoking Cessation Protocol.',
        ],
        clinical_tip:
          'Always record full medication history including antiresorptives, anticoagulants, and recent HbA1c labs before booking surgery.',
      },
    ],
  },
  {
    id: 'seed-stage2-space-rules',
    stage_number: 2,
    order_index: 2,
    category: 'implant_dimensions',
    title_en: 'Clinical Space Rules',
    summary_en:
      'Respect exact horizontal and vertical clearances to preserve interproximal bone peaks, protect adjacent roots, and leave enough room for the final crown.',
    source: 'seed',
    structured_content: [
      {
        heading: 'Mesiodistal & Interocclusal Clearances',
        summary_en: 'Tap any spacing rule to review bone biology and clinical sizing math.',
        key_terms_en: [
          'Tooth-to-Implant Safety Zone',
          'Implant-to-Implant Spacing',
          'Total Mesiodistal Width',
          'Interocclusal Clearance',
        ],
        measurements: '1.5 mm · 3.0 mm · 7.0 mm · 7–8 mm',
        clinical_steps: [
          {
            title: 'Tooth-to-Implant Safety Zone',
            badge: '≥ 1.5 mm Clearance',
            severity: 'safe',
            detail:
              'Why it matters: Encroaching closer than 1.5 mm to a natural root destroys the interproximal bone peak and causes black triangles (papilla loss). What to do: Keep at least 1.5 mm of horizontal bone between the implant and every neighboring root.',
          },
          {
            title: 'Implant-to-Implant Spacing',
            badge: '≥ 3.0 mm Spacing',
            severity: 'info',
            detail:
              'Why it matters: Each implant undergoes ~1.5 mm lateral bone remodeling around its collar; closer than 3.0 mm merges both zones and flattens the crest. What to do: Maintain at least 3.0 mm between adjacent implant fixtures.',
          },
          {
            title: 'Standard 4.0 mm Fixture Ridge Gap',
            badge: '≥ 7.0 mm Total Width',
            severity: 'info',
            detail:
              'Why it matters: A 4.0 mm implant needs 1.5 mm clearance on both mesial and distal sides (1.5 + 4.0 + 1.5 = 7.0 mm). What to do: Measure the mesiodistal gap before surgery; use a narrower implant (3.3–3.5 mm) if space is 6.0–6.5 mm.',
          },
          {
            title: 'Vertical Interocclusal Clearance',
            badge: '7–8 mm Height',
            severity: 'caution',
            detail:
              'Why it matters: Less than 7 mm vertical space leaves inadequate room for the abutment and crown thickness, leading to crown fracture or screw loosening. What to do: Verify 7–8 mm from bone crest to opposing cusp tip before placement.',
          },
        ],
        key_points: [
          'Maintain ≥ 1.5 mm tooth-to-implant safety zones and ≥ 3.0 mm implant-to-implant spacing.',
          'Ensure ≥ 7.0 mm total horizontal width for a standard 4.0 mm fixture and 7–8 mm vertical interocclusal clearance.',
        ],
        clinical_tip:
          'Formula: Ideal Implant Diameter = Mesiodistal Edentulous Span (mm) − 3.0 mm.',
      },
    ],
  },
  {
    id: 'seed-stage2-cbct-density',
    stage_number: 2,
    order_index: 3,
    category: 'preop_planning',
    title_en: 'CBCT Safety Margins & D1–D4 Bone Density',
    summary_en:
      'Use 3D CBCT cross-sections to protect the Inferior Alveolar Canal by 2.0 mm and adapt your final drill protocol to D1–D4 bone quality.',
    source: 'seed',
    structured_content: [
      {
        heading: 'CBCT Vital Landmarks & Bone Density Drilling Rules',
        summary_en: 'Tap any rule card to inspect why the margin or drill change is critical.',
        key_terms_en: [
          'CBCT',
          'Inferior Alveolar Canal',
          'Countersink + Tap',
          'Undersized Osteotomy (-0.5 mm)',
        ],
        measurements: '2.0 mm safety zone · ≥ 6.0 mm width · -0.5 mm undersized',
        clinical_steps: [
          {
            title: 'Inferior Alveolar Canal Safety Zone',
            badge: '2.0 mm Above Roof',
            severity: 'critical',
            detail:
              'Why it matters: Surgical drill tips extend 0.5–1.0 mm past laser depth markings, and nerve compression causes permanent lip numbness (paresthesia). What to do: Stop every osteotomy and implant apex at least 2.0 mm above the CBCT canal roof.',
          },
          {
            title: 'Buccolingual Ridge Width Requirement',
            badge: '≥ 6.0 mm Ridge Width',
            severity: 'safe',
            detail:
              'Why it matters: Thin facial bone (< 1.0 mm) resorbs rapidly after placement, exposing implant threads. What to do: Verify ≥ 6.0 mm ridge width on CBCT for a 4.0 mm implant so ≥ 1.0 mm buccal and lingual bone walls remain intact.',
          },
          {
            title: 'D1 Dense Cortical Bone (> 1250 HU)',
            badge: 'Countersink + Tap',
            severity: 'info',
            detail:
              'Why it matters: Thick cortical bone (anterior mandible) resists threading and can overheat bone (> 47°C) or exceed 50 Ncm pressure necrosis. What to do: Use a Countersink and Bone Tap with chilled saline before seating the fixture.',
          },
          {
            title: 'D4 Soft Trabecular Bone (< 350 HU)',
            badge: 'Undersized (-0.5 mm)',
            severity: 'caution',
            detail:
              'Why it matters: Loose posterior maxillary trabeculae yield poor primary stability if drilled to full width. What to do: Skip the Countersink, undersize the final twist drill by 0.5 mm, and seat a tapered implant gently.',
          },
        ],
        key_points: [
          'Preserve a strict 2.0 mm safety zone superior to the Inferior Alveolar Canal roof on CBCT.',
          'D1 dense cortical bone requires Countersink + Tap; D4 soft trabecular bone requires Undersized Osteotomy (-0.5 mm).',
        ],
        clinical_tip:
          'Never rely solely on 2D panoramic X-rays in the posterior mandible due to 15–25% vertical magnification distortion.',
      },
    ],
  },
  {
    id: 'seed-stage2-preop-protocol',
    stage_number: 2,
    order_index: 4,
    category: 'preop_planning',
    title_en: 'Pre-op Protocol',
    summary_en:
      'Execute the time-critical prophylaxis, intraoral antisepsis, and surgical guide verification checklist immediately prior to making the incision.',
    source: 'seed',
    structured_content: [
      {
        heading: 'Pre-Incision Prophylaxis & Guide Readiness',
        summary_en: 'Tap any step below for exact dosing, alternatives, and clinical reasoning.',
        key_terms_en: [
          '2g Amoxicillin',
          '0.12% Chlorhexidine Rinse',
          'Surgical Guide Verification',
        ],
        measurements: '1 Hour Before · 1 Minute Before',
        clinical_steps: [
          {
            title: 'Pre-op Antibiotic Loading Dose',
            badge: '2g Amoxicillin · 1 Hr Prior',
            severity: 'safe',
            detail:
              'Why it matters: Achieving peak blood antibiotic levels before incision lowers early bacterial contamination and implant failure. What to do: Give 2g Amoxicillin orally 1 hour before surgery (use 600 mg Clindamycin or 500 mg Azithromycin if penicillin-allergic).',
          },
          {
            title: 'Pre-Incision Antiseptic Rinse',
            badge: '0.12% Chlorhexidine · 60s',
            severity: 'safe',
            detail:
              'Why it matters: Reduces salivary bacterial load by over 90% right before exposing bone. What to do: Have the patient rinse thoroughly with 15 mL of 0.12% Chlorhexidine for 60 seconds immediately before draping.',
          },
          {
            title: 'Surgical Guide Seating Verification',
            badge: 'Check All Windows',
            severity: 'info',
            detail:
              'Why it matters: Even a 1 mm gap on a tooth-borne guide causes major apical angular error near nerves or roots. What to do: Confirm complete, rock-free seating through every buccal inspection window prior to drilling.',
          },
        ],
        key_points: [
          '1 Hour Before: 2g Amoxicillin prophylactic loading dose.',
          '1 Minute Before: 0.12% Chlorhexidine Rinse followed by Surgical Guide Verification.',
        ],
      },
    ],
  },

  // STAGE 3: Armamentarium & Surgical Kit
  {
    id: 'seed-mod-surgical-kit',
    stage_number: 3,
    order_index: 1,
    category: 'armamentarium',
    title_en: 'Surgical Kit Sequence: Drills, Pins & Depth Gauges',
    summary_en:
      'Master every bur and alignment indicator in the surgical cassette from initial cortical marking to final depth and parallelism checks.',
    source: 'seed',
    structured_content: [
      {
        heading: 'Osteotomy Cutting Drills & Indicators',
        summary_en: 'Tap any instrument card to inspect its clinical role and speed limits.',
        key_terms_en: ['Lance Bur', 'Pilot Drill', 'Paralleling Pin', 'Depth Gauge', 'Countersink', 'Bone Tap'],
        measurements: '2.0 mm Pilot Drill · 2.8 mm · 3.2 mm · 3.5 mm',
        clinical_steps: [
          {
            title: 'Lance Bur (Precision Cortical Marker)',
            badge: '800–1,000 RPM',
            severity: 'info',
            detail:
              'Why it matters: Sloped or dense cortical crests cause flat drills to slip off target. What to do: Perforate 2–3 mm into the cortical plate at the exact mesiodistal and buccolingual entry point before switching to the pilot drill.',
          },
          {
            title: '2.0 mm Pilot Drill (3D Axis & Depth)',
            badge: '2.0 mm Working Depth',
            severity: 'safe',
            detail:
              'Why it matters: Sets the permanent 3D prosthetic trajectory and final depth of your osteotomy. What to do: Advance smoothly with gentle pumping motions under full saline irrigation while reading laser depth bands.',
          },
          {
            title: 'Paralleling Pin & Depth Gauge Check',
            badge: 'Verify Alignment',
            severity: 'safe',
            detail:
              'Why it matters: Angulation is easiest to correct after the narrow 2.0 mm drill before bone is widened. What to do: Place the Paralleling Pin, inspect from facial and occlusal views (and X-ray if needed), and sound all 4 walls with a Depth Gauge.',
          },
          {
            title: 'Countersink & Bone Tap (D1 Bone Only)',
            badge: 'D1 Cortical Relief',
            severity: 'caution',
            detail:
              'Why it matters: Prevents excessive crestal torque (> 50 Ncm) and pressure necrosis in rock-hard cortical bone. What to do: Use Countersink and Bone Tap only in dense D1 bone; skip both in soft D3/D4 ridges.',
          },
        ],
        key_points: [
          'Lance Bur / Precision Drill: Perforates dense cortical crest without slipping off the ridge.',
          '2.0 mm Pilot Drill: Establishes initial working depth and 3D prosthetic axis using laser depth bands.',
          'Paralleling Pin & Depth Gauge: Confirms mesiodistal/buccolingual angulation and verifies intact bony walls.',
          'Countersink & Bone Tap: Relieves crestal cortical pressure exclusively in dense D1 bone.',
        ],
        clinical_tip:
          'Always inspect drill flutes before sterilization; discard surgical drills after 20–30 osteotomies to prevent thermal trauma.',
      },
    ],
  },
  {
    id: 'seed-mod-physiodispenser',
    stage_number: 3,
    order_index: 2,
    category: 'armamentarium',
    title_en: 'Physiodispenser Setup, Irrigation & Torque Wrench',
    summary_en:
      'Calibrate your 20:1 surgical motor, chilled saline cooling pump, and calibrated torque ratchet to avoid thermal bone injury and control insertion force.',
    source: 'seed',
    structured_content: [
      {
        heading: 'Physiodispenser & Torque Wrench Calibration',
        summary_en: 'Tap any parameter card for exact surgical motor and ratchet settings.',
        key_terms_en: ['Physiodispenser', 'Torque Wrench', 'Saline Irrigation', 'Insertion Torque'],
        measurements: '20:1 contra-angle · 800–1,200 RPM · 20–25 RPM insertion · 35 Ncm',
        clinical_steps: [
          {
            title: '20:1 Contra-Angle & Saline Pump',
            badge: '20:1 · 0.9% Saline',
            severity: 'critical',
            detail:
              'Why it matters: Drilling without verified saline flow heats bone above 47°C within seconds, killing osteocytes. What to do: Set handpiece reduction to 20:1, prime sterile chilled 0.9% saline tubing, and test spray before touching bone.',
          },
          {
            title: 'Osteotomy Drilling Mode',
            badge: '800–1,200 RPM',
            severity: 'info',
            detail:
              'Why it matters: High-speed cutting with sharp flutes removes bone cleanly with minimal vibration when paired with cooling. What to do: Program drilling speed at 800–1,200 RPM with a 45–50 Ncm motor torque ceiling.',
          },
          {
            title: 'Fixture Insertion & Torque Wrench Check',
            badge: '20–25 RPM · 35 Ncm',
            severity: 'safe',
            detail:
              'Why it matters: Slow insertion protects bone threads and gives tactile feedback on primary stability. What to do: Switch motor to 20–25 RPM (35–45 Ncm limit) and finish final seating with a calibrated manual Torque Wrench.',
          },
        ],
        key_points: [
          'Set Physiodispenser handpiece reduction ratio to 20:1 with sterile 0.9% chilled Saline Irrigation at maximum flow.',
          'Program Drilling mode at 800–1,200 RPM with high torque limit (45–50 Ncm) for sharp cutting.',
          'Switch to Fixture Insertion mode at 20–25 RPM with 35–45 Ncm torque limit, finishing with calibrated Torque Wrench.',
        ],
        clinical_tip:
          'Verify the irrigation tubing pump is primed and flowing before the drill contacts cortical bone.',
      },
    ],
  },

  // STAGE 4: Flap Design & Sequential Drilling
  {
    id: 'seed-mod-flap',
    stage_number: 4,
    order_index: 1,
    category: 'flap_designs',
    title_en: 'Surgical Flap Designs & Full-Thickness Elevation',
    summary_en:
      'Choose the right incision design, elevate a clean full-thickness mucoperiosteal flap, and release periosteum when tension-free closure is required.',
    source: 'seed',
    structured_content: [
      {
        heading: 'Mid-Crestal, Envelope & Trapezoidal Flaps',
        summary_en: 'Tap any surgical flap rule card for anatomical safety and closure guidance.',
        key_terms_en: ['Crestal Incision', '15C Blade', 'Mucoperiosteal Flap', 'Keratinized Mucosa', 'Periosteal Release', 'Trapezoidal Flap'],
        measurements: '15C blade · ≥ 2.0 mm keratinized · 45° divergent base · 1.0 mm release',
        clinical_steps: [
          {
            title: 'Mid-Crestal Incision in Keratinized Mucosa',
            badge: '15C Blade · ≥ 2.0 mm Band',
            severity: 'safe',
            detail:
              'Why it matters: Bisecting keratinized tissue preserves firm attached gingiva around both buccal and lingual sides of the implant. What to do: Cut straight down to bone in one clean stroke using a fresh No. 15C blade.',
          },
          {
            title: 'Full-Thickness Subperiosteal Elevation',
            badge: '1–2 Teeth Envelope',
            severity: 'info',
            detail:
              'Why it matters: Keeping the periosteum intact preserves the flap’s blood supply and prevents ragged soft-tissue tearing. What to do: Extend sulcular incisions 1–2 teeth mesially/distally and lift cleanly against bone.',
          },
          {
            title: 'Trapezoidal Vertical Releases',
            badge: '45° Divergent Base',
            severity: 'caution',
            detail:
              'Why it matters: Narrow flap bases choke off blood flow, and cutting through a papilla causes permanent aesthetic recession. What to do: Place releases at tooth line angles (1.5 mm from papillae) with a wider apical base, and avoid lingual mandible releases.',
          },
          {
            title: 'Periosteal Scoring Release',
            badge: '1.0 mm Tension-Free',
            severity: 'caution',
            detail:
              'Why it matters: Suturing under tension blanches capillaries and leads to wound opening or bone graft exposure. What to do: Score the inner periosteum ~1.0 mm deep apical to the mucogingival junction until margins touch passively.',
          },
        ],
        key_points: [
          'Perform a mid-crestal incision bisecting available Keratinized Mucosa using a fresh 15C Blade.',
          'Extend sulcular incisions 1–2 teeth mesially and distally to gain tension-free Mucoperiosteal Flap reflection.',
          'Place vertical releasing incisions at tooth line angles, keeping the flap base wider than the crestal margin.',
          'Score the periosteum 1.0 mm deep apical to the mucogingival junction for passive tension-free closure.',
        ],
        clinical_tip:
          'Never place vertical releasing incisions on the lingual aspect of the mandible to protect the lingual nerve and sublingual vessels.',
      },
    ],
  },
  {
    id: 'seed-mod-drilling',
    stage_number: 4,
    order_index: 2,
    category: 'drilling_protocols',
    title_en: 'Sequential Osteotomy Drilling & RPM / Irrigation Control',
    summary_en:
      'Enlarge the osteotomy sequentially using intermittent pumping passes and copious chilled saline irrigation so bone temperature stays safely below 47°C.',
    source: 'seed',
    structured_content: [
      {
        heading: 'Standard Sequential Drilling Protocol',
        summary_en: 'Tap any drilling step to review speed, cooling, and bone density adjustments.',
        key_terms_en: ['Lance Bur', 'Pilot Drill', 'Paralleling Pin', 'Saline Irrigation', 'Osseodensification'],
        measurements: '800–1,200 RPM · < 47°C thermal limit · 3–4 sec pass',
        clinical_steps: [
          {
            title: 'Cortical Entry & 2.0 mm Pilot Osteotomy',
            badge: '800–1,200 RPM',
            severity: 'info',
            detail:
              'Why it matters: Clean cortical marking prevents skidding, and the 2.0 mm pilot sets your exact depth and axis. What to do: Mark with Lance Bur, advance 2.0 mm Pilot Drill to planned depth, then verify angle with a Paralleling Pin.',
          },
          {
            title: 'Sequential Diameter Enlargement',
            badge: '2.8 → 3.2 → 3.5 mm',
            severity: 'safe',
            detail:
              'Why it matters: Jumping drill sizes creates high friction and eccentric wobble that ruins primary stability. What to do: Step up sequentially through each drill diameter with gentle up-and-down pumping so bone chips flush out.',
          },
          {
            title: 'Thermal Protection Limit (< 47°C)',
            badge: '< 47°C · 3–4s Passes',
            severity: 'critical',
            detail:
              'Why it matters: Bone heated above 47°C for 1 minute undergoes thermal osteonecrosis and fails to osseointegrate. What to do: Limit continuous bone contact to 3–4 seconds per pass under continuous chilled 0.9% saline irrigation.',
          },
          {
            title: 'Soft D4 Bone Adaptation',
            badge: '-0.5 mm / CCW Mode',
            severity: 'caution',
            detail:
              'Why it matters: Full-diameter drilling in soft posterior maxilla leaves too little bone engagement for primary stability. What to do: Undersize the final drill by 0.5 mm or use counter-clockwise Osseodensification burs to condense trabeculae.',
          },
        ],
        key_points: [
          'Step 1: Mark osteotomy entry point with a precision Lance Bur at 800–1,000 RPM.',
          'Step 2: Advance the 2.0 mm Pilot Drill to working depth and insert a Paralleling Pin to check 3D alignment.',
          'Step 3: Enlarge sequentially (2.8 mm → 3.2 mm → 3.5 mm) using gentle up-and-down pumping under chilled Saline Irrigation.',
          'Step 4: Keep drilling intervals under 3–4 seconds per pass so bone temperature never exceeds 47°C.',
        ],
        clinical_tip:
          'In soft D4 bone, undersize the final drill by 0.5 mm or use CCW Osseodensification to condense trabeculae.',
      },
    ],
  },

  // STAGE 5: Implant Insertion & Suturing
  {
    id: 'seed-mod-insertion',
    stage_number: 5,
    order_index: 1,
    category: 'suturing',
    title_en: 'Implant Insertion, Primary Stability & Cover Screw vs Healing Abutment',
    summary_en:
      'Seat the implant under controlled insertion torque and choose between submerged Cover Screw healing or one-stage Healing Abutment based on stability.',
    source: 'seed',
    structured_content: [
      {
        heading: 'Insertion Torque & Healing Component Decision',
        summary_en: 'Tap any clinical threshold card to inspect torque rules and component choices.',
        key_terms_en: ['Primary Stability', 'Insertion Torque', 'Cover Screw', 'Healing Abutment', 'Osseointegration'],
        measurements: '20–25 RPM · 30–45 Ncm · 10–15 Ncm hand driver · 8–12 weeks',
        clinical_steps: [
          {
            title: 'Controlled Fixture Insertion',
            badge: '20–25 RPM · 30–45 Ncm',
            severity: 'safe',
            detail:
              'Why it matters: High speed or torque > 50 Ncm crushes crestal cortical bone and causes marginal bone loss. What to do: Insert at 20–25 RPM without saline once apex engages, targeting 30–45 Ncm final seating torque.',
          },
          {
            title: 'Cover Screw (Two-Stage Submerged)',
            badge: 'Use if Torque < 25 Ncm',
            severity: 'caution',
            detail:
              'Why it matters: Low-torque implants, grafted sites, or sinus lifts fail if subjected to tongue or chewing forces early. What to do: Place a Cover Screw (10–15 Ncm hand-tight) and close mucosa completely over the fixture.',
          },
          {
            title: 'Healing Abutment (One-Stage)',
            badge: 'Use if Torque ≥ 30 Ncm',
            severity: 'safe',
            detail:
              'Why it matters: Eliminates a second uncovery surgery and sculpts the gingival emergence cuff immediately when stability is strong. What to do: Confirm ≥ 30 Ncm torque and ≥ 2 mm keratinized tissue, seat flush, and tighten to 10–15 Ncm by hand.',
          },
        ],
        key_points: [
          'Insert implant at 20–25 RPM without irrigation once apex engages bone, aiming for 30–45 Ncm Insertion Torque.',
          'Choose Cover Screw (two-stage submerged healing) if Primary Stability < 25 Ncm, GBR grafting, or sinus lift was performed.',
          'Choose Healing Abutment (one-stage transgingival) when Primary Stability ≥ 30 Ncm with thick Keratinized Mucosa.',
          'Tighten Cover Screw or Healing Abutment gently by hand driver to 10–15 Ncm only.',
        ],
        clinical_tip:
          'Avoid seating torque above 50 Ncm in dense D1 crestal bone to prevent pressure-induced marginal bone resorption.',
      },
    ],
  },
  {
    id: 'seed-mod-suturing',
    stage_number: 5,
    order_index: 2,
    category: 'suturing',
    title_en: 'Suture Materials & Tension-Free Closure Techniques',
    summary_en:
      'Use non-wicking monofilament sutures and layer Horizontal Mattress plus Simple Interrupted stitches to achieve passive, plaque-resistant wound closure.',
    source: 'seed',
    structured_content: [
      {
        heading: 'Suture Selection & Layered Closure Protocol',
        summary_en: 'Tap any suturing card to see material biology and knot placement rules.',
        key_terms_en: ['PTFE', 'Monofilament Nylon', 'Horizontal Mattress', 'Simple Interrupted'],
        measurements: '4-0 PTFE · 5-0 Monofilament · 3–4 mm bite · 7–14 days removal',
        clinical_steps: [
          {
            title: 'Non-Resorbable Monofilament Suture',
            badge: '4-0 PTFE / 5-0 Nylon',
            severity: 'safe',
            detail:
              'Why it matters: Braided sutures wick oral bacteria deep into the surgical site, whereas monofilament PTFE or Nylon resists bacterial wicking. What to do: Select 4-0/5-0 PTFE or Nylon for implant and GBR flaps.',
          },
          {
            title: 'Horizontal Mattress (Tension Relief)',
            badge: '3–4 mm From Margin',
            severity: 'info',
            detail:
              'Why it matters: Takes mechanical pull off the fragile incision edge and everts broad connective tissue surfaces to speed sealing. What to do: Place Horizontal Mattress sutures 3–4 mm away from the incision line before closing edges.',
          },
          {
            title: 'Simple Interrupted & Suture Removal',
            badge: '7–14 Days Removal',
            severity: 'safe',
            detail:
              'Why it matters: Aligns papillae cleanly without strangulating blood supply when tied gently. What to do: Space Simple Interrupted sutures 3–4 mm apart, confirm zero tissue blanching, and remove at 7–14 days.',
          },
        ],
        key_points: [
          'Use non-resorbable 4-0 or 5-0 PTFE / Monofilament Nylon for GBR and implant closure to minimize plaque wicking.',
          'Place Horizontal Mattress sutures 3–4 mm from the incision line first to evert connective tissue margins.',
          'Close papillae and crestal edges with Simple Interrupted sutures spaced 3–4 mm apart.',
          'Confirm zero tissue blanching before finishing and schedule suture removal at 7–14 days.',
        ],
        clinical_tip:
          'Remember: Horizontal Mattress resists flap tension; Simple Interrupted sutures align wound margins cleanly.',
      },
    ],
  },

  // STAGE 6: Prosthetics & Maintenance
  {
    id: 'seed-mod-impressions-abutments',
    stage_number: 6,
    order_index: 1,
    category: 'prosthetics',
    title_en: 'Impressions (Open/Closed Tray & Scan Body) & Abutment Selection',
    summary_en:
      'Confirm osseointegration at 8–12 weeks, capture an accurate analog or digital implant transfer, and select screw-retained Ti-Base prosthetics whenever possible.',
    source: 'seed',
    structured_content: [
      {
        heading: 'Prosthetic Impression & Abutment Protocol',
        summary_en: 'Tap any prosthetic rule card to review tray selection, X-ray verification, and cement safety.',
        key_terms_en: [
          'Osseointegration',
          'Open-Tray Impression',
          'Closed-Tray Impression',
          'Scan Body',
          'Titanium Base',
          'Screw-Retained',
          'Cement-Retained',
        ],
        measurements: '8–12 weeks healing · > 15° divergence · 30–35 Ncm prosthetic screw',
        clinical_steps: [
          {
            title: 'Verify Osseointegration Before Loading',
            badge: '8–12 Weeks Healing',
            severity: 'info',
            detail:
              'Why it matters: Premature prosthetic loading before secondary bone integration causes fibrous failure. What to do: Confirm absence of mobility, pain, and crestal radiolucency at 8–12 weeks (longer if grafted) prior to final impressions.',
          },
          {
            title: 'Open-Tray vs Closed-Tray Selection',
            badge: 'Open-Tray if > 15° / Multi',
            severity: 'info',
            detail:
              'Why it matters: Pulling a closed tray off angled (> 15°) or multiple copings distorts the impression elastomer. What to do: Use Closed-Tray for single parallel fixtures and splinted Open-Tray for multiple or angled implants.',
          },
          {
            title: 'Digital Scan Body & Radiograph Check',
            badge: 'Periapical X-Ray Check',
            severity: 'caution',
            detail:
              'Why it matters: Even tiny soft-tissue pinching beneath an impression coping or Scan Body ruins crown fit. What to do: Tighten hand-tight and take a periapical radiograph perpendicular to the platform to prove zero gap.',
          },
          {
            title: 'Screw-Retained Ti-Base Preference',
            badge: 'Zero Subgingival Cement',
            severity: 'safe',
            detail:
              'Why it matters: Excess subgingival cement is a leading cause of preventable peri-implantitis. What to do: Choose Screw-Retained crowns bonded extraorally to a Titanium Base whenever screw access permits.',
          },
        ],
        key_points: [
          'Verify Osseointegration clinically and radiographically after 8–12 weeks before taking final impressions.',
          'Use Closed-Tray Impression for single parallel implants; use Open-Tray Impression (splinted) for multiple or > 15° angled fixtures.',
          'For digital workflows, torque Scan Body hand-tight and verify seating with a periapical radiograph.',
          'Prefer Screw-Retained restorations on a Titanium Base when screw access allows to eliminate subgingival cement residue.',
        ],
        clinical_tip:
          'Always take a periapical X-ray after seating impression copings or final abutments to confirm zero gap.',
      },
    ],
  },
  {
    id: 'seed-mod-occlusion-maintenance',
    stage_number: 6,
    order_index: 2,
    category: 'prosthetics',
    title_en: 'Implant-Protected Occlusion & Long-Term Maintenance',
    summary_en:
      'Calibrate axial, light-contact occlusion to compensate for the lack of a periodontal ligament, double-torque abutment screws, and maintain 6-month hygiene recalls.',
    source: 'seed',
    structured_content: [
      {
        heading: 'Occlusion Calibration & Peri-Implant Maintenance',
        summary_en: 'Tap any occlusion or recall rule card to inspect exact force control steps.',
        key_terms_en: ['Implant-Protected Occlusion', 'Peri-implantitis', 'Keratinized Mucosa'],
        measurements: '12 µm Shimstock · 0° lateral contact · 30–35 Ncm ×2 · 6 months recall',
        clinical_steps: [
          {
            title: 'Shimstock Light-Bite Calibration',
            badge: '12 µm Shimstock Rule',
            severity: 'critical',
            detail:
              'Why it matters: Natural teeth compress 25–100 µm into their PDL under bite; rigid implants absorb full occlusal overload if contacts are equal. What to do: Adjust so 12 µm Shimstock slides out on light bite and holds only on heavy clenching.',
          },
          {
            title: 'Eliminate Lateral Excursive Forces',
            badge: '0° Lateral Contact',
            severity: 'critical',
            detail:
              'Why it matters: Non-axial shear forces concentrate stress at the crestal bone collar and fatigue abutment screws. What to do: Remove all working/non-working lateral interferences and narrow the occlusal table by ~30%.',
          },
          {
            title: 'Double-Torque Prosthetic Screw',
            badge: '30–35 Ncm (Wait 10m)',
            severity: 'safe',
            detail:
              'Why it matters: Microscopic surface settling drops initial screw preload by ~10% within minutes. What to do: Torque to manufacturer spec (30–35 Ncm), wait 10 minutes, and re-torque once more before sealing the screw channel.',
          },
          {
            title: '6-Month Hygiene & Radiographic Recall',
            badge: '≤ 0.2 mm/yr Bone Loss',
            severity: 'caution',
            detail:
              'Why it matters: Early mucositis is reversible, whereas advanced peri-implantitis bone loss is difficult to regenerate. What to do: Recall every 6 months using plastic/titanium instruments and monitor annual radiographs.',
          },
        ],
        key_points: [
          'Establish Implant-Protected Occlusion: Shimstock (12 µm) slides freely under light bite and holds only under heavy clenching.',
          'Eliminate all non-working and working lateral excursive interferences on implant crowns; narrow occlusal table by 30%.',
          'Deliver final abutment screw torque to manufacturer spec (30–35 Ncm) twice, 10 minutes apart to counter settling.',
          'Schedule recall hygiene every 6 months using plastic/titanium curettes and annual radiographic check for Peri-implantitis.',
        ],
        clinical_tip:
          'Warn patients to report any crown mobility or screw loosening immediately—never let a loose crown fracture the abutment screw.',
      },
    ],
  },
];

function normalizeStageNumber(rawStage: unknown, category: ImplantModuleCategory): ClinicalStageNumber {
  const n = Number(rawStage);
  if (n === 2 || n === 3 || n === 4 || n === 5 || n === 6) return n;
  return inferStageFromCategory(category);
}

function normalizeModuleCategory(raw: unknown): ImplantModuleCategory {
  const s = String(raw ?? '').toLowerCase().trim();
  if (s === 'preop_planning' || s.includes('preop') || s.includes('cbct') || s.includes('plan')) {
    return 'preop_planning';
  }
  if (s === 'armamentarium' || s.includes('arm') || s.includes('kit') || s.includes('physio')) {
    return 'armamentarium';
  }
  if (s === 'flap_designs' || s.includes('flap')) return 'flap_designs';
  if (s === 'drilling_protocols' || s.includes('drill')) return 'drilling_protocols';
  if (s === 'suturing' || s.includes('sutur') || s.includes('insert')) return 'suturing';
  if (s === 'prosthetics' || s.includes('prosth') || s.includes('occlus') || s.includes('abut')) {
    return 'prosthetics';
  }
  return 'implant_dimensions';
}

function normalizeClinicalSteps(
  raw: unknown,
  fallbackPoints: string[],
  fallbackHeading: string
): ClinicalStepItem[] {
  const parsed = parseJsonField<unknown[]>(raw, []);
  if (Array.isArray(parsed) && parsed.length > 0) {
    const cleaned = parsed
      .map((item) => {
        const obj = (item ?? {}) as Record<string, unknown>;
        const sev = String(obj.severity ?? 'info');
        const severity: ClinicalStepSeverity =
          sev === 'critical' || sev === 'caution' || sev === 'safe' || sev === 'info'
            ? sev
            : 'info';
        return {
          ...(obj.id ? { id: String(obj.id) } : {}),
          title: String(obj.title ?? '').trim(),
          badge: String(obj.badge ?? 'Clinical Rule').trim(),
          severity,
          detail: String(obj.detail ?? '').trim(),
        };
      })
      .filter((step) => step.title && step.detail);
    if (cleaned.length > 0) return cleaned;
  }
  return buildClinicalStepsFromPoints(fallbackPoints, fallbackHeading);
}

function normalizeStructuredSections(raw: unknown): ImplantModuleSection[] {
  const parsed = parseJsonField<unknown[]>(raw, []);
  if (!Array.isArray(parsed)) return [];
  return parsed
    .map((item) => {
      const obj = (item ?? {}) as Record<string, unknown>;
      const heading = String(obj.heading ?? 'Clinical Protocol').trim();
      const keyPointsRaw = parseJsonField<unknown[]>(obj.key_points ?? obj.keyPoints, []);
      const key_points = Array.isArray(keyPointsRaw)
        ? keyPointsRaw.map((p) => String(p).trim()).filter(Boolean)
        : [];
      const keyTermsRaw = parseJsonField<unknown[]>(obj.key_terms_en ?? obj.keyTermsEn, []);
      const key_terms_en = Array.isArray(keyTermsRaw)
        ? keyTermsRaw.map((t) => String(t).trim()).filter(Boolean)
        : [];
      const clinical_steps = normalizeClinicalSteps(
        obj.clinical_steps ?? obj.clinicalSteps,
        key_points,
        heading
      );
      return {
        heading,
        ...(obj.context_ar ? { context_ar: String(obj.context_ar).trim() } : {}),
        ...(obj.summary_en ? { summary_en: String(obj.summary_en).trim() } : {}),
        ...(key_terms_en.length > 0 ? { key_terms_en } : {}),
        key_points,
        ...(clinical_steps.length > 0 ? { clinical_steps } : {}),
        ...(obj.clinical_tip ? { clinical_tip: String(obj.clinical_tip).trim() } : {}),
        ...(obj.measurements ? { measurements: String(obj.measurements).trim() } : {}),
      };
    })
    .filter((s) => s.heading || s.key_points.length > 0 || (s.clinical_steps?.length ?? 0) > 0);
}

function sortModulesByStageAndOrder(list: ImplantModule[]): ImplantModule[] {
  return [...list].sort((a, b) => {
    if (a.stage_number !== b.stage_number) return a.stage_number - b.stage_number;
    return a.order_index - b.order_index;
  });
}

function readLocalModules(): ImplantModule[] {
  try {
    const raw = localStorage.getItem(LOCAL_MODULES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown[];
    if (!Array.isArray(parsed)) return [];
    return parsed.map((row, idx) => {
      const r = (row ?? {}) as Record<string, unknown>;
      const category = normalizeModuleCategory(r.category);
      return {
        id: String(r.id ?? `local-mod-${idx}`),
        stage_number: normalizeStageNumber(r.stage_number, category),
        order_index: Number(r.order_index ?? 100 + idx),
        category,
        title_en: String(r.title_en ?? r.title ?? 'Clinical Reference'),
        summary_ar: r.summary_ar ? String(r.summary_ar) : undefined,
        summary_en: r.summary_en ? String(r.summary_en) : undefined,
        raw_text: r.raw_text ? String(r.raw_text) : undefined,
        structured_content: normalizeStructuredSections(r.structured_content),
        created_at: r.created_at ? String(r.created_at) : undefined,
        source: 'local',
      };
    });
  } catch {
    return [];
  }
}

function writeLocalModules(modules: ImplantModule[]): void {
  try {
    localStorage.setItem(LOCAL_MODULES_STORAGE_KEY, JSON.stringify(modules));
  } catch {
    // Ignore storage quota errors
  }
}

export async function fetchImplantModules(stageFilter?: ClinicalStageNumber): Promise<{
  modules: ImplantModule[];
  fromSupabase: boolean;
}> {
  const localModules = readLocalModules();

  const applyFilter = (all: ImplantModule[]) => {
    const sorted = sortModulesByStageAndOrder(all);
    return stageFilter ? sorted.filter((m) => m.stage_number === stageFilter) : sorted;
  };

  try {
    let query = supabase
      .from('implant_modules')
      .select('*')
      .order('order_index', { ascending: true });

    if (stageFilter) {
      query = query.eq('stage_number', stageFilter);
    }

    const { data, error } = await query;

    if (error || !data) {
      // Retry without order_index/stage_number filter in case remote table uses created_at only
      const fallbackRes = await supabase
        .from('implant_modules')
        .select('*')
        .order('created_at', { ascending: true });

      if (fallbackRes.error || !fallbackRes.data) {
        return {
          modules: applyFilter([...SEED_IMPLANT_MODULES, ...localModules]),
          fromSupabase: false,
        };
      }

      const mappedFallback: ImplantModule[] = fallbackRes.data.map((raw, idx) => {
        const r = raw as Record<string, unknown>;
        const category = normalizeModuleCategory(r.category);
        return {
          id: String(r.id ?? `sb-mod-${idx}`),
          stage_number: normalizeStageNumber(r.stage_number, category),
          order_index: Number(r.order_index ?? 10 + idx),
          category,
          title_en: String(r.title_en ?? r.title ?? 'Clinical Reference'),
          summary_ar: r.summary_ar ? String(r.summary_ar) : undefined,
          summary_en: r.summary_en ? String(r.summary_en) : undefined,
          raw_text: r.raw_text ? String(r.raw_text) : undefined,
          structured_content: normalizeStructuredSections(r.structured_content),
          created_at: r.created_at ? String(r.created_at) : undefined,
          source: 'supabase',
        };
      });

      const seenIds = new Set(mappedFallback.map((m) => m.id));
      const unsyncedLocal = localModules.filter((m) => !seenIds.has(m.id));
      const combined = [...mappedFallback, ...unsyncedLocal];
      const combinedIds = new Set(combined.map((m) => m.id));
      const supplementalSeeds = SEED_IMPLANT_MODULES.filter((s) => !combinedIds.has(s.id));

      return {
        modules: applyFilter([...combined, ...supplementalSeeds]),
        fromSupabase: true,
      };
    }

    const remoteModules: ImplantModule[] = data.map((raw, idx) => {
      const r = raw as Record<string, unknown>;
      const category = normalizeModuleCategory(r.category);
      return {
        id: String(r.id ?? `sb-mod-${idx}`),
        stage_number: normalizeStageNumber(r.stage_number, category),
        order_index: Number(r.order_index ?? 10 + idx),
        category,
        title_en: String(r.title_en ?? r.title ?? 'Clinical Reference'),
        summary_ar: r.summary_ar ? String(r.summary_ar) : undefined,
        summary_en: r.summary_en ? String(r.summary_en) : undefined,
        raw_text: r.raw_text ? String(r.raw_text) : undefined,
        structured_content: normalizeStructuredSections(r.structured_content),
        created_at: r.created_at ? String(r.created_at) : undefined,
        source: 'supabase',
      };
    });

    const seenIds = new Set(remoteModules.map((m) => m.id));
    const unsyncedLocal = localModules.filter((m) => !seenIds.has(m.id));
    const combined = [...remoteModules, ...unsyncedLocal];

    if (combined.length === 0) {
      return { modules: applyFilter(SEED_IMPLANT_MODULES), fromSupabase: true };
    }

    const combinedIds = new Set(combined.map((m) => m.id));
    const supplementalSeeds = SEED_IMPLANT_MODULES.filter((s) => !combinedIds.has(s.id));

    return {
      modules: applyFilter([...combined, ...supplementalSeeds]),
      fromSupabase: true,
    };
  } catch {
    return {
      modules: applyFilter([...SEED_IMPLANT_MODULES, ...localModules]),
      fromSupabase: false,
    };
  }
}

export async function saveImplantModule(input: {
  stage_number: ClinicalStageNumber;
  order_index?: number;
  category: ImplantModuleCategory;
  title_en: string;
  summary_ar?: string;
  raw_text: string;
  structured_content: ImplantModuleSection[];
}): Promise<{
  success: boolean;
  module: ImplantModule;
  savedTo: 'supabase' | 'local';
  warning?: string;
}> {
  const cleanTitle = input.title_en.trim();
  const orderIndex = input.order_index ?? Math.floor(Date.now() / 1000) % 10000;
  const payloadWithStage = {
    stage_number: input.stage_number,
    order_index: orderIndex,
    category: input.category,
    title_en: cleanTitle,
    ...(input.summary_ar?.trim() ? { summary_ar: input.summary_ar.trim() } : {}),
    raw_text: input.raw_text.trim(),
    structured_content: input.structured_content,
  };

  try {
    let { data, error } = await supabase
      .from('implant_modules')
      .insert(payloadWithStage)
      .select()
      .single();

    // If remote table doesn't yet have stage_number / order_index / summary_ar columns, retry base schema
    if (error) {
      const legacyPayload = {
        category: input.category,
        title_en: cleanTitle,
        raw_text: input.raw_text.trim(),
        structured_content: input.structured_content,
      };
      const retry = await supabase
        .from('implant_modules')
        .insert(legacyPayload)
        .select()
        .single();
      data = retry.data;
      error = retry.error;
    }

    if (!error && data) {
      const r = data as Record<string, unknown>;
      const saved: ImplantModule = {
        id: String(r.id ?? `sb-mod-${Date.now()}`),
        stage_number: input.stage_number,
        order_index: Number(r.order_index ?? orderIndex),
        category: normalizeModuleCategory(r.category ?? input.category),
        title_en: String(r.title_en ?? cleanTitle),
        summary_ar: r.summary_ar ? String(r.summary_ar) : input.summary_ar?.trim(),
        raw_text: r.raw_text ? String(r.raw_text) : input.raw_text,
        structured_content: normalizeStructuredSections(
          r.structured_content ?? input.structured_content
        ),
        created_at: r.created_at ? String(r.created_at) : new Date().toISOString(),
        source: 'supabase',
      };
      return { success: true, module: saved, savedTo: 'supabase' };
    }

    const localMod: ImplantModule = {
      id: `local-mod-${Date.now()}`,
      stage_number: input.stage_number,
      order_index: orderIndex,
      category: input.category,
      title_en: cleanTitle,
      summary_ar: input.summary_ar?.trim(),
      raw_text: input.raw_text.trim(),
      structured_content: input.structured_content,
      created_at: new Date().toISOString(),
      source: 'local',
    };
    const existing = readLocalModules();
    writeLocalModules([...existing, localMod]);
    return {
      success: true,
      module: localMod,
      savedTo: 'local',
      warning: error?.message,
    };
  } catch (err) {
    const localMod: ImplantModule = {
      id: `local-mod-${Date.now()}`,
      stage_number: input.stage_number,
      order_index: orderIndex,
      category: input.category,
      title_en: cleanTitle,
      summary_ar: input.summary_ar?.trim(),
      raw_text: input.raw_text.trim(),
      structured_content: input.structured_content,
      created_at: new Date().toISOString(),
      source: 'local',
    };
    const existing = readLocalModules();
    writeLocalModules([...existing, localMod]);
    return {
      success: true,
      module: localMod,
      savedTo: 'local',
      warning: err instanceof Error ? err.message : undefined,
    };
  }
}

export async function deleteImplantModule(moduleId: string): Promise<{ success: boolean }> {
  const existing = readLocalModules();
  if (existing.some((m) => m.id === moduleId)) {
    writeLocalModules(existing.filter((m) => m.id !== moduleId));
  }
  if (!moduleId.startsWith('local-') && !moduleId.startsWith('seed-')) {
    try {
      await supabase.from('implant_modules').delete().eq('id', moduleId);
    } catch {
      // Ignore network errors on remote delete
    }
  }
  return { success: true };
}

