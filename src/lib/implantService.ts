import { supabase, supabaseConfig } from './supabase';
import {
  CLINICAL_ASSETS,
  SEED_CASES,
  SEED_CHECKLISTS,
  SEED_FLASHCARDS,
  SEED_LEVELS,
} from '../data/seedData';
import type {
  AnatomyDiagram,
  AnatomyLabelPin,
  AnatomySystem,
  ClinicalCase,
  ImplantFlashcard,
  ImplantLesson,
  ImplantLevel,
  LessonHotspot,
  LessonQuiz,
  LocalizedText,
  PureAnatomyCategory,
  SupabaseConnectionStatus,
  SurgicalChecklist,
  VideoChapter,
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
        levelCount: 0,
        anatomyCount: 0,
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
      levelCount: 0,
      anatomyCount: 0,
      error: err instanceof Error ? err.message : rawJson,
      errorCode: 'FETCH_EXCEPTION',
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

export async function fetchAnatomyDiagrams(): Promise<{
  diagrams: AnatomyDiagram[];
  fromSupabase: boolean;
  error?: string;
  errorCode?: string;
  errorDetails?: string;
  rawError?: string;
}> {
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
        diagrams: [],
        fromSupabase: false,
        error: error.message || `HTTP ${status} ${statusText || ''}`.trim() || rawJson,
        errorCode: error.code || (status ? `HTTP_${status}` : undefined),
        errorDetails: [error.details, error.hint].filter(Boolean).join(' · ') || undefined,
        rawError: rawJson,
      };
    }

    const mapped: AnatomyDiagram[] = (data ?? []).map((raw, idx) => {
      const r = raw as Record<string, unknown>;
      const rawLabels = parseJsonField<unknown[]>(r.labels ?? r.pins ?? r.hotspots, []);
      return {
        id: String(r.id ?? `anat-sb-${idx}`),
        slug: String(r.slug ?? r.image_slug ?? r.filename ?? r.image_url ?? ''),
        category: normalizePureAnatomyCategory(r.category),
        title_ar: String(r.title_ar ?? r.title ?? r.title_en ?? ''),
        title_en: String(r.title_en ?? r.title ?? r.title_ar ?? ''),
        order_index: Number(r.order_index ?? idx + 1),
        labels: rawLabels.map((lbl, lIdx) => normalizeAnatomyLabelPin(lbl, lIdx)),
        source: 'supabase',
      };
    });

    return { diagrams: mapped, fromSupabase: true };
  } catch (err) {
    const rawJson =
      err instanceof Error
        ? JSON.stringify({ name: err.name, message: err.message })
        : JSON.stringify(err);
    return {
      diagrams: [],
      fromSupabase: false,
      error: err instanceof Error ? err.message : rawJson,
      errorCode: 'FETCH_EXCEPTION',
      rawError: rawJson,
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
): Promise<{ success: boolean; diagramId?: string; error?: string }> {
  try {
    const payload = {
      slug: input.slug.trim(),
      category: input.category,
      title_ar: input.title_ar.trim() || input.title_en.trim(),
      title_en: input.title_en.trim() || input.title_ar.trim(),
      order_index: Number(input.order_index) || 1,
      labels: input.labels,
    };

    if (input.id) {
      const { error } = await supabase
        .from('anatomy_diagrams')
        .update(payload)
        .eq('id', input.id);
      if (error) {
        return {
          success: false,
          error: error.message || JSON.stringify(error),
        };
      }
      return { success: true, diagramId: input.id };
    }

    const { data, error } = await supabase
      .from('anatomy_diagrams')
      .insert(payload)
      .select()
      .single();

    if (error) {
      return {
        success: false,
        error: error.message || JSON.stringify(error),
      };
    }
    return {
      success: true,
      diagramId: data ? String((data as Record<string, unknown>).id) : undefined,
    };
  } catch (err) {
    return {
      success: false,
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
