import type { ImplantModuleCategory, ImplantModuleSection } from '../types/implant';

export const IMPLANT_MODULE_CATEGORIES: Array<{
  id: ImplantModuleCategory;
  shortEn: string;
  titleEn: string;
  titleAr: string;
}> = [
  {
    id: 'implant_dimensions',
    shortEn: 'Implant Sizing',
    titleEn: 'Implant Sizing & 3D Positioning',
    titleAr: 'قياسات الزرعات والمسافات الآمنة',
  },
  {
    id: 'flap_designs',
    shortEn: 'Flap Designs',
    titleEn: 'Flap Designs & Incisions',
    titleAr: 'أنواع الفلاب والشقوق الجراحية',
  },
  {
    id: 'suturing',
    shortEn: 'Suturing',
    titleEn: 'Suture Materials & Techniques',
    titleAr: 'أنواع السوتشر وطرق الخياطة',
  },
  {
    id: 'drilling_protocols',
    shortEn: 'Drilling Protocols',
    titleEn: 'Drilling Sequences & Bone Density',
    titleAr: 'أنواع الدريلينك وكثافة العظم',
  },
];

// Matches clinical numbers with units (e.g., "1.5 mm", "3.0 mm", "800 rpm", "35 Ncm", "4-0", "45°")
const MEASUREMENT_REGEX =
  /(?:[≥≤><~±]\s*)?\d+(?:\.\d+)?(?:\s*[–-]\s*\d+(?:\.\d+)?)?\s*(?:mm|cm|rpm|ncm|n·cm|degrees?|deg|°|%|weeks?|months?|days?|hours?|gauge|ga)\b|\b[2-7]-0\b/gi;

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

  // Bullet lines are points, not headings (unless numbered section header ending with colon)
  if (/^[•·▪▸►\-*]/.test(trimmed)) return false;

  const withoutNum = trimmed.replace(/^\d+[.)]\s+/, '').replace(/^#{1,4}\s+/, '').trim();
  if (withoutNum.endsWith(':') && withoutNum.length <= 85) return true;

  // Short standalone title line without sentence-ending period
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

  // Split by sentence boundaries while avoiding breaking decimals like "1.5 mm" or "Dr."
  const sentences = cleaned
    .split(/(?<!\d)(?<!\b(?:Dr|Fig|approx|vs|min|max|e\.g|i\.e))\.\s+(?=[A-Z0-9])/g)
    .map((s) => s.trim().replace(/\.+$/, ''))
    .filter((s) => s.length > 0);

  return sentences.length > 0 ? sentences : [cleaned];
}

export function parseTextbookToClinicalCards(
  rawText: string,
  category: ImplantModuleCategory,
  moduleTitleEn?: string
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
    sections.push({
      heading: current.heading,
      key_points: current.key_points,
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
      // Only start a new section if current already has content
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

  // Edge case: if user pasted a single short heading-only text
  if (sections.length === 0) {
    const fallbackPoints = normalized
      .split('\n')
      .map(cleanLine)
      .filter(Boolean);
    if (fallbackPoints.length > 0) {
      const measurementsArr = extractClinicalMeasurements(fallbackPoints.join(' '));
      sections.push({
        heading: defaultHeading,
        key_points: fallbackPoints,
        ...(measurementsArr.length > 0 ? { measurements: measurementsArr.join(' · ') } : {}),
      });
    }
  }

  return sections;
}
