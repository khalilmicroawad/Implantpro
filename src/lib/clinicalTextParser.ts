import type {
  ClinicalStageNumber,
  ClinicalStepItem,
  ClinicalStepSeverity,
  ImplantModuleCategory,
  ImplantModuleSection,
  StageDefinition,
} from '../types/implant';

export const CLINICAL_ROADMAP_STAGES: StageDefinition[] = [
  {
    stage_number: 1,
    badge_ar: 'الأساس الإلزامي',
    badge_en: 'Foundation',
    title_ar: 'التشريح الجراحي للرأس والفكين',
    title_en: 'Surgical Anatomy (Anatomy of Head)',
    subtitle_ar: '20 لوحة تشريحية تفاعلية لدراسة المعالم الحيوية والأعصاب والشرايين قبل أي إجراء جراحي',
    subtitle_en: '20 Interactive Plates covering skull osteology, nerves, arteries, sinuses, and muscles.',
    topics_en: ['Frontal & Lateral Skull', 'IAN & Mental Nerve', 'Maxillary Sinus', 'Facial Arteries'],
  },
  {
    stage_number: 2,
    title_ar: 'تقييم المريض والتخطيط قبل الجراحة',
    title_en: 'Patient Selection & Pre-op Assessment',
    subtitle_ar: 'تصنيف موانع الزراعة، قواعد المسافات السريرية، هوامش الأمان في CBCT وكثافة العظم D1–D4، وبروتوكول ما قبل الجراحة',
    subtitle_en: 'Contraindications & Triage, Clinical Space Rules, CBCT Safety Margins & D1–D4 Bone Density, and Pre-op Protocol.',
    topics_en: ['Contraindications & Triage', 'Clinical Space Rules', 'CBCT & D1–D4', 'Pre-op Protocol'],
  },
  {
    stage_number: 3,
    title_ar: 'الأدوات الجراحية وحقيبة الزراعة',
    title_en: 'Armamentarium & Surgical Kit',
    subtitle_ar: 'التعرف على المثاقب المتسلسلة، مفتاح العزم، وجهاز الفيزيودسبنسر وبروتوكول التبريد',
    subtitle_en: 'Sequential surgical drills, calibrated Torque Wrench, and Physiodispenser setup.',
    topics_en: ['Drills', 'Torque Wrench', 'Physiodispenser', 'Saline Irrigation'],
  },
  {
    stage_number: 4,
    title_ar: 'تصميم الفلاب وبروتوكول الحفر المتسلسل',
    title_en: 'Flap Design & Sequential Drilling',
    subtitle_ar: 'الشقوق الجراحية، رفع السمحاق دون شد، تسلسل الحفر، سرعة الدوران RPM والتبريد',
    subtitle_en: 'Crestal & releasing incisions, full-thickness flap elevation, drilling protocols, RPM & irrigation.',
    topics_en: ['Incisions', 'Flap Elevation', 'Drilling Protocols', 'RPM & Irrigation'],
  },
  {
    stage_number: 5,
    title_ar: 'تثبيت الغرسة والخياطة الجراحية',
    title_en: 'Implant Insertion & Suturing',
    subtitle_ar: 'تقييم الثبات الأولي، الاختيار بين برغي التغطية وعنق الشفاء، ومواد وتقنيات الخياطة',
    subtitle_en: 'Primary stability torque targets, Cover Screw vs Healing Abutment, and suturing techniques.',
    topics_en: ['Primary Stability', 'Cover Screw vs Healing Abutment', 'Suturing'],
  },
  {
    stage_number: 6,
    title_ar: 'التركيبات التعويضية والمتابعة السريرية',
    title_en: 'Prosthetics & Maintenance',
    subtitle_ar: 'أخذ الطبعات، اختيار الدعامات، ضبط الإطباق الوقائي للزرعات، وجدول المتابعة الدورية',
    subtitle_en: 'Open/closed-tray & digital impressions, abutments, implant-protected occlusion, and follow-up.',
    topics_en: ['Impressions', 'Abutments', 'Occlusion', 'Follow-up'],
  },
];

export const IMPLANT_MODULE_CATEGORIES: Array<{
  id: ImplantModuleCategory;
  defaultStage: ClinicalStageNumber;
  shortEn: string;
  titleEn: string;
  titleAr: string;
}> = [
  {
    id: 'preop_planning',
    defaultStage: 2,
    shortEn: 'CBCT & Planning',
    titleEn: 'Pre-op Assessment & 3D Planning',
    titleAr: 'التقييم قبل الجراحة والتخطيط ثلاثي الأبعاد',
  },
  {
    id: 'implant_dimensions',
    defaultStage: 2,
    shortEn: 'Implant Sizing',
    titleEn: 'Implant Sizing & 3D Positioning',
    titleAr: 'قياسات الزرعات والمسافات الآمنة',
  },
  {
    id: 'armamentarium',
    defaultStage: 3,
    shortEn: 'Surgical Kit',
    titleEn: 'Armamentarium & Surgical Kit',
    titleAr: 'الأدوات الجراحية وحقيبة الزراعة',
  },
  {
    id: 'flap_designs',
    defaultStage: 4,
    shortEn: 'Flap Designs',
    titleEn: 'Flap Designs & Incisions',
    titleAr: 'أنواع الفلاب والشقوق الجراحية',
  },
  {
    id: 'drilling_protocols',
    defaultStage: 4,
    shortEn: 'Drilling Protocols',
    titleEn: 'Drilling Sequences & Bone Density',
    titleAr: 'أنواع الدريلينك وكثافة العظم',
  },
  {
    id: 'suturing',
    defaultStage: 5,
    shortEn: 'Insertion & Suturing',
    titleEn: 'Implant Insertion & Suturing',
    titleAr: 'تثبيت الغرسة وأنواع السوتشر والخياطة',
  },
  {
    id: 'prosthetics',
    defaultStage: 6,
    shortEn: 'Prosthetics',
    titleEn: 'Prosthetics & Maintenance',
    titleAr: 'التركيبات التعويضية والمتابعة السريرية',
  },
];

export function defaultCategoryForStage(stage: ClinicalStageNumber): ImplantModuleCategory {
  if (stage === 2) return 'implant_dimensions';
  if (stage === 3) return 'armamentarium';
  if (stage === 4) return 'drilling_protocols';
  if (stage === 5) return 'suturing';
  return 'prosthetics';
}

export function inferStageFromCategory(category: ImplantModuleCategory): ClinicalStageNumber {
  const match = IMPLANT_MODULE_CATEGORIES.find((c) => c.id === category);
  return match?.defaultStage ?? 2;
}

// Matches clinical numbers with units (e.g., "1.5 mm", "3.0 mm", "800 rpm", "35 Ncm", "4-0", "45°", "D1-D4")
const MEASUREMENT_REGEX =
  /(?:[≥≤><~±]\s*)?\d+(?:\.\d+)?(?:\s*[–-]\s*\d+(?:\.\d+)?)?\s*(?:mm|cm|rpm|ncm|n·cm|degrees?|deg|°|%|weeks?|months?|days?|hours?|gauge|ga)\b|\b[2-7]-0\b|\bD[1-4](?:\s*[–-]\s*D[1-4])?\b/gi;

export function extractClinicalMeasurements(text: string): string[] {
  const matches = text.match(MEASUREMENT_REGEX) ?? [];
  const seen = new Set<string>();
  const cleaned: string[] = [];

  for (const raw of matches) {
    const normalized = raw.replace(/\s+/g, ' ').trim();
    const key = normalized.toLowerCase();
    if (normalized && !seen.has(key)) {
      seen.add(key);
      cleaned.push(normalized);
    }
  }
  return cleaned;
}

const KNOWN_SURGICAL_TERMS = [
  'CBCT',
  'Primary Stability',
  'Cover Screw',
  'Healing Abutment',
  'Torque Wrench',
  'Physiodispenser',
  'Pilot Drill',
  'Lance Bur',
  'Countersink',
  'Bone Tap',
  'Paralleling Pin',
  'Depth Gauge',
  'Inferior Alveolar Nerve',
  'Mental Foramen',
  'Maxillary Sinus',
  'Schneiderian Membrane',
  'Mucoperiosteal Flap',
  'Crestal Incision',
  'Periosteal Release',
  'Horizontal Mattress',
  'Simple Interrupted',
  'Osseointegration',
  'Osseodensification',
  'Insertion Torque',
  'Platform Switching',
  'Emergence Profile',
  'Implant-Protected Occlusion',
  'Open-Tray Impression',
  'Closed-Tray Impression',
  'Scan Body',
  'Titanium Base',
  'Screw-Retained',
  'Cement-Retained',
  'Peri-implantitis',
  'Keratinized Mucosa',
  'Buccal Plate',
  'Saline Irrigation',
  'PTFE',
  'Monofilament Nylon',
  '15C Blade',
];

export function extractEnglishClinicalTerms(text: string): string[] {
  const found: string[] = [];
  const seen = new Set<string>();

  for (const term of KNOWN_SURGICAL_TERMS) {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (new RegExp(`\\b${escaped}\\b`, 'i').test(text)) {
      const key = term.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        found.push(term);
      }
    }
  }

  // Also capture capitalized multi-word English medical phrases (2-3 words)
  const phraseMatches =
    text.match(/\b[A-Z][a-zA-Z0-9-]{2,}(?:\s+[A-Z][a-zA-Z0-9-]{2,}){1,2}\b/g) ?? [];
  for (const phrase of phraseMatches) {
    const trimmed = phrase.trim();
    if (/^(Step|Figure|Table|Note|Clinical Tip|Remember|Avoid)\b/i.test(trimmed)) continue;
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      found.push(trimmed);
    }
  }

  return found.slice(0, 6);
}

function cleanLine(line: string): string {
  return line
    .replace(/^[\s•·▪▸►\-*–—]+/, '')
    .replace(/^\d+[.)]\s+/, '')
    .replace(/\*\*/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function isLikelyHeading(rawLine: string): boolean {
  const trimmed = rawLine.trim();
  if (!trimmed) return false;
  if (/^#{1,4}\s+/.test(trimmed)) return true;

  if (/^[•·▪▸►\-*]/.test(trimmed)) return false;

  const withoutNum = trimmed.replace(/^\d+[.)]\s+/, '').replace(/^#{1,4}\s+/, '').trim();
  if (withoutNum.endsWith(':') && withoutNum.length <= 85) return true;

  const wordCount = withoutNum.split(/\s+/).length;
  if (
    wordCount >= 1 &&
    wordCount <= 9 &&
    withoutNum.length <= 72 &&
    !/[.!?]$/.test(withoutNum) &&
    !/^(tip|note|pearl|warning|caution|red flag)\s*:/i.test(withoutNum)
  ) {
    return true;
  }

  return false;
}

function isClinicalTipLine(line: string): boolean {
  return /^(clinical\s*tip|clinical\s*pearl|pearl|tip|note|warning|caution|red\s*flag|important)\s*[:\-–]/i.test(
    line.trim()
  );
}

function stripTipPrefix(line: string): string {
  return line
    .replace(/^(clinical\s*tip|clinical\s*pearl|pearl|tip|note|warning|caution|red\s*flag|important)\s*[:\-–]\s*/i, '')
    .trim();
}

function splitLongParagraphToBullets(paragraph: string): string[] {
  const cleaned = cleanLine(paragraph);
  if (!cleaned) return [];
  if (cleaned.length <= 130) return [cleaned];

  const sentences = cleaned
    .split(/(?<!\d)(?<!\b(?:Dr|Fig|approx|vs|min|max|e\.g|i\.e))\.\s+(?=[A-Z0-9])/g)
    .map((s) => s.trim().replace(/\.+$/, ''))
    .filter((s) => s.length > 0);

  return sentences.length > 0 ? sentences : [cleaned];
}

function inferStepSeverity(text: string): ClinicalStepSeverity {
  if (/\b(contraindicated|avoid|never|necrosis|nerve|mronj|47°c|paresthesia|radiotherapy|iv bisphosphonate|recent mi)\b/i.test(text)) {
    return 'critical';
  }
  if (/\b(caution|warning|risk|undersize|smoking|hba1c|oral bisphosphonate|50 ncm|tension)\b/i.test(text)) {
    return 'caution';
  }
  if (/\b(preserve|maintain|confirm|verify|ideal|safe|stable|primary stability|30–45|1\.5 mm|3\.0 mm)\b/i.test(text)) {
    return 'safe';
  }
  return 'info';
}

export function buildClinicalStepsFromPoints(
  points: string[],
  fallbackHeading: string
): ClinicalStepItem[] {
  return points.map((point, idx) => {
    const colonIdx = point.indexOf(':');
    let title = '';
    let detail = point;

    if (colonIdx > 3 && colonIdx <= 60) {
      title = point.slice(0, colonIdx).trim();
      detail = point.slice(colonIdx + 1).trim() || point;
    } else {
      const words = point.split(/\s+/);
      title = words.length > 6 ? `${words.slice(0, 6).join(' ')}…` : point;
      detail = point;
    }

    const measurements = extractClinicalMeasurements(point);
    const terms = extractEnglishClinicalTerms(point);
    const badge =
      measurements[0] ||
      terms[0] ||
      (fallbackHeading.length <= 26 ? fallbackHeading : `Clinical Rule ${idx + 1}`);

    return {
      title,
      badge,
      severity: inferStepSeverity(point),
      detail,
    };
  });
}

export function parseTextbookToClinicalCards(
  rawText: string,
  category: ImplantModuleCategory,
  moduleTitleEn?: string,
  contextAr?: string
): ImplantModuleSection[] {
  const normalized = rawText.replace(/\r\n/g, '\n').trim();
  if (!normalized) return [];

  const categoryMeta = IMPLANT_MODULE_CATEGORIES.find((c) => c.id === category);
  const defaultHeading =
    moduleTitleEn?.trim() || categoryMeta?.titleEn || 'Clinical Protocol';

  const lines = normalized.split('\n');
  const sections: ImplantModuleSection[] = [];
  let current: {
    heading: string;
    key_points: string[];
    clinical_tip?: string;
  } | null = null;

  const ensureCurrent = (fallbackHeading = defaultHeading) => {
    if (!current) {
      current = {
        heading: fallbackHeading,
        key_points: [],
      };
    }
    return current;
  };

  const flushCurrent = () => {
    if (!current) return;
    if (current.key_points.length === 0 && !current.clinical_tip) {
      current = null;
      return;
    }
    const allText = [current.heading, ...current.key_points, current.clinical_tip ?? ''].join(' ');
    const measurementsArr = extractClinicalMeasurements(allText);
    const termsArr = extractEnglishClinicalTerms(allText);
    const clinicalSteps = buildClinicalStepsFromPoints(current.key_points, current.heading);
    sections.push({
      heading: current.heading,
      ...(sections.length === 0 && contextAr?.trim()
        ? { context_ar: contextAr.trim() }
        : {}),
      ...(termsArr.length > 0 ? { key_terms_en: termsArr } : {}),
      key_points: current.key_points,
      ...(clinicalSteps.length > 0 ? { clinical_steps: clinicalSteps } : {}),
      ...(current.clinical_tip ? { clinical_tip: current.clinical_tip } : {}),
      ...(measurementsArr.length > 0 ? { measurements: measurementsArr.join(' · ') } : {}),
    });
    current = null;
  };

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i].trim();
    if (!rawLine) continue;

    if (isClinicalTipLine(rawLine)) {
      const target = ensureCurrent();
      const tipText = cleanLine(stripTipPrefix(rawLine));
      if (tipText) {
        target.clinical_tip = target.clinical_tip
          ? `${target.clinical_tip} ${tipText}`
          : tipText;
      }
      continue;
    }

    const nextNonEmpty = lines.slice(i + 1).find((l) => l.trim().length > 0)?.trim();
    if (isLikelyHeading(rawLine) && (nextNonEmpty || sections.length > 0 || !current)) {
      if (current && (current.key_points.length > 0 || current.clinical_tip)) {
        flushCurrent();
      }
      const cleanHeading = rawLine
        .replace(/^#{1,4}\s+/, '')
        .replace(/^\d+[.)]\s+/, '')
        .replace(/:+$/, '')
        .replace(/\*\*/g, '')
        .trim();

      if (!current) {
        current = { heading: cleanHeading || defaultHeading, key_points: [] };
      } else {
        current.heading = cleanHeading || current.heading;
      }
      continue;
    }

    const target = ensureCurrent();
    const isBullet = /^[•·▪▸►\-*]|\d+[.)]\s+/.test(rawLine);
    if (isBullet) {
      const point = cleanLine(rawLine);
      if (point) {
        if (point.length > 160) {
          target.key_points.push(...splitLongParagraphToBullets(point));
        } else {
          target.key_points.push(point);
        }
      }
    } else {
      target.key_points.push(...splitLongParagraphToBullets(rawLine));
    }
  }

  flushCurrent();

  if (sections.length === 0) {
    const fallbackPoints = normalized
      .split('\n')
      .map(cleanLine)
      .filter(Boolean);
    if (fallbackPoints.length > 0) {
      const allText = fallbackPoints.join(' ');
      const measurementsArr = extractClinicalMeasurements(allText);
      const termsArr = extractEnglishClinicalTerms(allText);
      const clinicalSteps = buildClinicalStepsFromPoints(fallbackPoints, defaultHeading);
      sections.push({
        heading: defaultHeading,
        ...(contextAr?.trim() ? { context_ar: contextAr.trim() } : {}),
        ...(termsArr.length > 0 ? { key_terms_en: termsArr } : {}),
        key_points: fallbackPoints,
        ...(clinicalSteps.length > 0 ? { clinical_steps: clinicalSteps } : {}),
        ...(measurementsArr.length > 0 ? { measurements: measurementsArr.join(' · ') } : {}),
      });
    }
  }

  return sections;
}

