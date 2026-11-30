import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BookOpen,
  CheckCircle2,
  MapPin,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  SlidersHorizontal,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { formatAnatomySpeechText } from '../lib/speech';
import { supabase } from '../lib/supabase';

export type Stage2ZoneStatus = 'normal' | 'permitted' | 'contraindicated';

export interface Stage2GaugeZone {
  status: Stage2ZoneStatus;
  range_min: number;
  range_max: number;
  title: string;
  explanation: string;
  preset_value?: number;
}

export interface Stage2Gauge {
  id: string;
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  default_value: number;
  zones: Stage2GaugeZone[];
}

export interface Stage2CriteriaEntry {
  term: string;
  detail?: string;
}

export interface Stage2ContentData {
  gauges: Stage2Gauge[];
  diagnostic_importance: string;
  permitted_summary: Stage2CriteriaEntry[];
  contraindicated_summary: Stage2CriteriaEntry[];
  treatment_planning_rule: string;
}

export interface Stage2ModuleRecord {
  id: string;
  module_order: number;
  title: string;
  subtitle: string;
  category_tag: string;
  pin_x: number;
  pin_y: number;
  image_url: string;
  content_data: Stage2ContentData;
}

const STAGE_2_IMAGE_BASE = 'https://ik.imagekit.io/Belahda/Implantium/Stage2/';
const DIAGNOSTIC_MAP_URL = `${STAGE_2_IMAGE_BASE}diagnostic_map.png`;

function buildPngJpgCandidates(rawUrl?: string | null): string[] {
  const trimmed = typeof rawUrl === 'string' ? rawUrl.trim() : '';
  if (!trimmed) return [];

  // Never allow .webp anywhere; convert .webp to .png first
  const withoutWebp = trimmed.replace(/\.webp(\?.*)?$/i, '.png$1');

  const resolvedUrl = /^https?:\/\//i.test(withoutWebp) || withoutWebp.startsWith('/')
    ? withoutWebp
    : `${STAGE_2_IMAGE_BASE}${encodeURIComponent(withoutWebp)}`;

  const queryIndex = resolvedUrl.indexOf('?');
  const basePart = queryIndex >= 0 ? resolvedUrl.slice(0, queryIndex) : resolvedUrl;
  const queryPart = queryIndex >= 0 ? resolvedUrl.slice(queryIndex) : '';

  const candidates: string[] = [];

  if (/\.png$/i.test(basePart)) {
    const jpgAlt = basePart.replace(/\.png$/i, '.jpg');
    candidates.push(`${basePart}${queryPart}`, `${jpgAlt}${queryPart}`);
  } else if (/\.jpe?g$/i.test(basePart)) {
    const pngAlt = basePart.replace(/\.jpe?g$/i, '.png');
    candidates.push(`${basePart}${queryPart}`, `${pngAlt}${queryPart}`);
  } else {
    candidates.push(`${basePart}.png${queryPart}`, `${basePart}.jpg${queryPart}`);
  }

  return Array.from(new Set(candidates)).filter((url) => !/\.webp(\?|$)/i.test(url));
}

function normalizeZoneStatus(raw: unknown): Stage2ZoneStatus {
  const val = typeof raw === 'string' ? raw.trim().toLowerCase() : '';
  if (val === 'normal' || val === 'optimal' || val === 'safe' || val === 'green') {
    return 'normal';
  }
  if (
    val === 'contraindicated' ||
    val === 'critical' ||
    val === 'high_risk' ||
    val === 'red' ||
    val === 'danger'
  ) {
    return 'contraindicated';
  }
  return 'permitted';
}

function toFiniteNumber(value: unknown, fallback: number): number {
  const num = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(num) ? num : fallback;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function isMischDensityGauge(gauge: Stage2Gauge): boolean {
  const idLower = gauge.id.toLowerCase();
  const unitLower = gauge.unit.trim().toLowerCase();
  return idLower === 'misch_density' || idLower.includes('misch') || unitLower === 'class';
}

function formatGaugeDisplayValue(gauge: Stage2Gauge, value: number): string {
  if (isMischDensityGauge(gauge)) {
    const classNum = clamp(Math.round(value), 1, 4);
    return `D${classNum}`;
  }
  const decimals =
    Number.isInteger(gauge.step) || gauge.step >= 1
      ? 0
      : Math.min(2, (gauge.step.toString().split('.')[1] || '').length);
  return value.toFixed(decimals);
}

function snapValueToZone(gauge: Stage2Gauge, zone: Stage2GaugeZone): number {
  const step = gauge.step > 0 ? gauge.step : 1;
  const zMin = Math.max(gauge.min, zone.range_min);
  const zMax = Math.min(gauge.max, zone.range_max);

  if (
    typeof zone.preset_value === 'number' &&
    Number.isFinite(zone.preset_value) &&
    zone.preset_value >= zMin &&
    zone.preset_value <= zMax
  ) {
    return zone.preset_value;
  }

  const midpoint = (zMin + zMax) / 2;
  const stepsFromMin = Math.round((midpoint - gauge.min) / step);
  const snapped = Number((gauge.min + stepsFromMin * step).toFixed(4));

  if (snapped >= zMin - 1e-6 && snapped <= zMax + 1e-6) {
    return clamp(snapped, gauge.min, gauge.max);
  }

  // Fallback: find the first step-aligned value inside [zMin, zMax]
  const startStep = Math.ceil((zMin - gauge.min) / step - 1e-6);
  const candidate = Number((gauge.min + startStep * step).toFixed(4));
  if (candidate <= zMax + 1e-6) {
    return clamp(candidate, gauge.min, gauge.max);
  }

  return clamp(Number(midpoint.toFixed(4)), gauge.min, gauge.max);
}

function findMatchingZone(gauge: Stage2Gauge, value: number): Stage2GaugeZone | null {
  if (gauge.zones.length === 0) return null;

  const exact = gauge.zones.find(
    (zone) => value >= zone.range_min - 1e-6 && value <= zone.range_max + 1e-6
  );
  if (exact) return exact;

  // Fallback to closest zone center if step lands in a narrow gap
  let closest = gauge.zones[0];
  let bestDist = Infinity;
  for (const zone of gauge.zones) {
    const dist =
      value < zone.range_min
        ? zone.range_min - value
        : value > zone.range_max
          ? value - zone.range_max
          : 0;
    if (dist < bestDist) {
      bestDist = dist;
      closest = zone;
    }
  }
  return closest;
}

function getZoneStatusVisuals(status: Stage2ZoneStatus) {
  switch (status) {
    case 'normal':
      return {
        label: 'Normal',
        Icon: CheckCircle2,
        badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-300',
        panelClass: 'bg-emerald-50/80 border-emerald-200',
        presetIdleClass: 'bg-emerald-50 border-emerald-200 text-emerald-900 hover:border-emerald-400',
        presetActiveClass: 'bg-emerald-600 border-emerald-700 text-white shadow-sm',
        valueColorClass: 'text-emerald-700',
      };
    case 'contraindicated':
      return {
        label: 'Contraindicated',
        Icon: ShieldAlert,
        badgeClass: 'bg-rose-100 text-rose-900 border-rose-300',
        panelClass: 'bg-rose-50/80 border-rose-200',
        presetIdleClass: 'bg-rose-50 border-rose-200 text-rose-900 hover:border-rose-400',
        presetActiveClass: 'bg-rose-600 border-rose-700 text-white shadow-sm',
        valueColorClass: 'text-rose-700',
      };
    case 'permitted':
    default:
      return {
        label: 'Permitted',
        Icon: AlertTriangle,
        badgeClass: 'bg-[#FACC15]/25 text-[#0F172A] border-[#F59E0B]',
        panelClass: 'bg-[#FACC15]/10 border-[#F59E0B]/50',
        presetIdleClass: 'bg-[#FACC15]/15 border-[#F59E0B]/40 text-[#0F172A] hover:border-[#F59E0B]',
        presetActiveClass: 'bg-[#F59E0B] border-[#F59E0B] text-[#0F172A] shadow-sm',
        valueColorClass: 'text-[#B45309]',
      };
  }
}

function parseCriteriaList(rawList: unknown): Stage2CriteriaEntry[] {
  if (!Array.isArray(rawList)) return [];

  return rawList
    .map((entry): Stage2CriteriaEntry | null => {
      if (typeof entry === 'string') {
        const clean = entry.trim();
        if (!clean) return null;
        const colonIdx = clean.indexOf(':');
        if (colonIdx > 2 && colonIdx < 64) {
          return {
            term: clean.slice(0, colonIdx).trim(),
            detail: clean.slice(colonIdx + 1).trim(),
          };
        }
        return { term: clean };
      }

      if (entry && typeof entry === 'object') {
        const obj = entry as Record<string, unknown>;
        const term =
          (typeof obj.term === 'string' && obj.term.trim()) ||
          (typeof obj.title === 'string' && obj.title.trim()) ||
          (typeof obj.label === 'string' && obj.label.trim()) ||
          (typeof obj.criterion === 'string' && obj.criterion.trim()) ||
          '';
        const detail =
          (typeof obj.detail === 'string' && obj.detail.trim()) ||
          (typeof obj.description === 'string' && obj.description.trim()) ||
          (typeof obj.explanation === 'string' && obj.explanation.trim()) ||
          (typeof obj.note === 'string' && obj.note.trim()) ||
          '';

        if (!term && !detail) return null;
        return {
          term: term || detail,
          detail: term && detail ? detail : undefined,
        };
      }

      return null;
    })
    .filter((item): item is Stage2CriteriaEntry => item !== null);
}

function parseGauges(rawGauges: unknown): Stage2Gauge[] {
  if (!Array.isArray(rawGauges)) return [];

  return rawGauges
    .map((entry, idx): Stage2Gauge | null => {
      if (!entry || typeof entry !== 'object') return null;
      const obj = entry as Record<string, unknown>;

      const label =
        (typeof obj.label === 'string' && obj.label.trim()) ||
        (typeof obj.title === 'string' && obj.title.trim()) ||
        `Parameter ${idx + 1}`;

      const rawId =
        (typeof obj.id === 'string' && obj.id.trim()) ||
        (typeof obj.key === 'string' && obj.key.trim()) ||
        (typeof obj.slug === 'string' && obj.slug.trim()) ||
        label.toLowerCase().replace(/[^a-z0-9]+/g, '_');

      const unit = typeof obj.unit === 'string' ? obj.unit.trim() : '';
      const min = toFiniteNumber(obj.min, 0);
      const max = toFiniteNumber(obj.max, 100);
      const safeMax = max > min ? max : min + 10;
      const step = Math.max(0.01, toFiniteNumber(obj.step, 1));
      const defaultValue = clamp(toFiniteNumber(obj.default_value, min), min, safeMax);

      const rawZones = Array.isArray(obj.zones) ? obj.zones : [];
      const zones: Stage2GaugeZone[] = rawZones
        .map((z): Stage2GaugeZone | null => {
          if (!z || typeof z !== 'object') return null;
          const zObj = z as Record<string, unknown>;
          const rangeMin = toFiniteNumber(zObj.range_min, min);
          const rangeMax = toFiniteNumber(zObj.range_max, safeMax);
          const title = typeof zObj.title === 'string' ? zObj.title.trim() : '';
          const explanation =
            typeof zObj.explanation === 'string' ? zObj.explanation.trim() : '';
          const presetValue =
            zObj.preset_value !== undefined
              ? toFiniteNumber(zObj.preset_value, (rangeMin + rangeMax) / 2)
              : undefined;

          return {
            status: normalizeZoneStatus(zObj.status),
            range_min: Math.min(rangeMin, rangeMax),
            range_max: Math.max(rangeMin, rangeMax),
            title: title || 'Clinical Threshold',
            explanation,
            preset_value: presetValue,
          };
        })
        .filter((z): z is Stage2GaugeZone => z !== null);

      return {
        id: rawId,
        label,
        unit,
        min,
        max: safeMax,
        step,
        default_value: defaultValue,
        zones,
      };
    })
    .filter((g): g is Stage2Gauge => g !== null);
}

function parseContentData(rawContent: unknown, legacyItems?: unknown): Stage2ContentData {
  let parsed: unknown = rawContent;
  if (typeof rawContent === 'string') {
    try {
      parsed = JSON.parse(rawContent);
    } catch {
      parsed = null;
    }
  }

  if (parsed && typeof parsed === 'object') {
    const obj = parsed as Record<string, unknown>;
    return {
      gauges: parseGauges(obj.gauges),
      diagnostic_importance:
        typeof obj.diagnostic_importance === 'string'
          ? obj.diagnostic_importance.trim()
          : '',
      permitted_summary: parseCriteriaList(obj.permitted_summary),
      contraindicated_summary: parseCriteriaList(obj.contraindicated_summary),
      treatment_planning_rule:
        typeof obj.treatment_planning_rule === 'string'
          ? obj.treatment_planning_rule.trim()
          : '',
    };
  }

  // Graceful adaptation if legacy `items` array exists without `content_data`
  const permitted: Stage2CriteriaEntry[] = [];
  const contraindicated: Stage2CriteriaEntry[] = [];
  if (Array.isArray(legacyItems)) {
    for (const entry of legacyItems) {
      if (!entry || typeof entry !== 'object') continue;
      const item = entry as Record<string, unknown>;
      const term = typeof item.term === 'string' ? item.term.trim() : '';
      const benchmark = typeof item.benchmark === 'string' ? item.benchmark.trim() : '';
      const pearl =
        typeof item.clinical_pearl === 'string' ? item.clinical_pearl.trim() : '';
      const level = typeof item.alert_level === 'string' ? item.alert_level.toLowerCase() : '';
      if (!term) continue;
      const detail = [benchmark, pearl].filter(Boolean).join(' — ');
      if (level === 'critical') {
        contraindicated.push({ term, detail });
      } else {
        permitted.push({ term, detail });
      }
    }
  }

  return {
    gauges: [],
    diagnostic_importance: '',
    permitted_summary: permitted,
    contraindicated_summary: contraindicated,
    treatment_planning_rule: '',
  };
}

const FALLBACK_STAGE_2_MODULES: Stage2ModuleRecord[] = [
  {
    id: 'fallback-stage2-systemic-gate',
    module_order: 1,
    title: 'Systemic & Glycemic Risk Gate',
    subtitle: 'ASA Triage, HbA1c Thresholds & Cardiovascular Clearance',
    category_tag: 'Systemic Assessment',
    pin_x: 22,
    pin_y: 34,
    image_url: `${STAGE_2_IMAGE_BASE}systemic_risk_gate.png`,
    content_data: {
      gauges: [
        {
          id: 'hba1c_level',
          label: 'Glycated Hemoglobin (HbA1c)',
          unit: '%',
          min: 5.0,
          max: 10.5,
          step: 0.1,
          default_value: 6.2,
          zones: [
            {
              status: 'normal',
              range_min: 5.0,
              range_max: 6.5,
              title: 'Normoglycemic / Optimal Osseointegration Window',
              explanation:
                'Normal microvascular perfusion, collagen synthesis, and neutrophil chemotaxis support predictable osseointegration and standard loading timelines.',
            },
            {
              status: 'permitted',
              range_min: 6.6,
              range_max: 7.5,
              title: 'Controlled Diabetic Protocol (Permitted with Precautions)',
              explanation:
                'Elective implant placement is permitted with strict glycemic verification, chlorhexidine prophylaxis, atraumatic flap management, and an extended submerged healing interval.',
            },
            {
              status: 'contraindicated',
              range_min: 7.6,
              range_max: 10.5,
              title: 'Uncontrolled Hyperglycemia — Defer Elective Surgery',
              explanation:
                'Elevated AGE accumulation impairs osteoblast differentiation and increases early crestal bone loss and wound dehiscence risk. Coordinate medical stabilization before surgery.',
            },
          ],
        },
        {
          id: 'systolic_bp',
          label: 'Pre-Op Systolic Blood Pressure',
          unit: 'mmHg',
          min: 95,
          max: 195,
          step: 5,
          default_value: 120,
          zones: [
            {
              status: 'normal',
              range_min: 95,
              range_max: 135,
              title: 'Optimal Hemodynamic Baseline',
              explanation:
                'Safe for routine local anesthesia with standard epinephrine concentrations (1:100,000) and minimal intraoperative bleeding risk.',
            },
            {
              status: 'permitted',
              range_min: 136,
              range_max: 159,
              title: 'Elevated BP — Stress-Reduction & Epinephrine Limit',
              explanation:
                'Re-check after 10 minutes of calm rest, limit epinephrine to ≤ 0.04 mg (2 cartridges of 1:100,000), and monitor BP continuously during osteotomy.',
            },
            {
              status: 'contraindicated',
              range_min: 160,
              range_max: 195,
              title: 'Hypertensive Threshold Exceeded — Postpone Elective Placement',
              explanation:
                'Values ≥ 160 mmHg systolic (or ≥ 180/110 mmHg urgent crisis) elevate perioperative hemorrhage and cardiovascular event risk. Defer elective surgery and refer.',
            },
          ],
        },
      ],
      diagnostic_importance:
        'Preoperative systemic screening verifies that the host bone-healing cascade can sustain angiogenesis, osteoblast migration, and primary bone remodeling around a titanium or zirconia fixture. Recording baseline vital signs, glycemic status, antiresorptive medication exposure, and cardiovascular history prevents avoidable intraoperative emergencies and early biologic implant failure.',
      permitted_summary: [
        {
          term: 'ASA I or Well-Controlled ASA II',
          detail: 'Stable medical status with routine physician verification when indicated.',
        },
        {
          term: 'HbA1c ≤ 7.0% – 7.5%',
          detail: 'Controlled glycemic profile paired with prophylactic antiseptic rinse.',
        },
        {
          term: 'Blood Pressure < 160 / 100 mmHg',
          detail: 'Controlled baseline with adherence to prescribed antihypertensive therapy.',
        },
        {
          term: 'Smoking Cessation Protocol',
          detail: 'Minimum 1 week pre-op and 2–4 weeks post-op abstinence to protect mucosal perfusion.',
        },
      ],
      contraindicated_summary: [
        {
          term: 'Recent MI or CVA (< 6 Months)',
          detail: 'High perioperative reinfarction or stroke risk during surgical stress.',
        },
        {
          term: 'High-Dose IV Bisphosphonates / Denosumab',
          detail: 'Severe risk of Medication-Related Osteonecrosis of the Jaw (MRONJ).',
        },
        {
          term: 'Uncontrolled Diabetes (HbA1c > 8.0%)',
          detail: 'Impaired microvascular healing and significantly elevated peri-implantitis risk.',
        },
        {
          term: 'Blood Pressure ≥ 180 / 110 mmHg',
          detail: 'Absolute contraindication to elective dental implant surgery; refer urgently.',
        },
      ],
      treatment_planning_rule:
        'Never treat the jaw in isolation from systemic physiology: stabilize HbA1c, blood pressure, and antiresorptive risk before picking up a surgical bur.',
    },
  },
  {
    id: 'fallback-stage2-misch-bone-density',
    module_order: 2,
    title: 'Misch Bone Density & Primary Stability',
    subtitle: 'D1–D4 Trabecular Architecture & Osteotomy Torque Strategy',
    category_tag: 'Bone Quality',
    pin_x: 48,
    pin_y: 56,
    image_url: `${STAGE_2_IMAGE_BASE}misch_bone_density.png`,
    content_data: {
      gauges: [
        {
          id: 'misch_density',
          label: 'Misch Bone Density Classification',
          unit: 'Class',
          min: 1,
          max: 4,
          step: 1,
          default_value: 2,
          zones: [
            {
              status: 'permitted',
              range_min: 1,
              range_max: 1,
              title: 'D1 — Dense Cortical Bone (> 1250 HU)',
              explanation:
                'Typical of the anterior mandible. Provides high primary stability but limited vascularity and high overheating risk. Requires sharp drills, copious external/internal saline irrigation, cortical tap, and countersink.',
            },
            {
              status: 'normal',
              range_min: 2,
              range_max: 2,
              title: 'D2 — Porous Cortical & Coarse Trabecular (850 – 1250 HU)',
              explanation:
                'Ideal implant substrate combining dense crestal engagement with rich vascular cancellous marrow. Standard sequential drilling yields predictable 30–45 Ncm primary stability.',
            },
            {
              status: 'permitted',
              range_min: 3,
              range_max: 3,
              title: 'D3 — Thin Cortical & Fine Trabecular (350 – 850 HU)',
              explanation:
                'Common in the anterior maxilla and posterior mandible. Avoid oversizing the final osteotomy; consider slight undersizing or osseodensification to preserve lateral bone compression.',
            },
            {
              status: 'contraindicated',
              range_min: 4,
              range_max: 4,
              title: 'D4 — Fine Trabecular / Minimal Cortex (150 – 350 HU)',
              explanation:
                'Posterior maxilla osteopenic bone carries high micromotion and immediate-loading failure risk. Avoid immediate loading; use osseodensification or osteotomes, aggressive thread design, and submerged healing ≥ 4–6 months.',
            },
          ],
        },
        {
          id: 'insertion_torque',
          label: 'Target Insertion Torque',
          unit: 'Ncm',
          min: 10,
          max: 65,
          step: 5,
          default_value: 35,
          zones: [
            {
              status: 'contraindicated',
              range_min: 10,
              range_max: 19,
              title: 'Insufficient Primary Stability (< 20 Ncm)',
              explanation:
                'Micromotion exceeds the 150 µm fibro-encapsulation threshold. Do not load immediately; place cover screw for submerged healing or consider wider/longer rescue fixture if anatomy permits.',
            },
            {
              status: 'normal',
              range_min: 20,
              range_max: 45,
              title: 'Optimal Biomechanical Engagement (20 – 45 Ncm)',
              explanation:
                'Delivers reliable mechanical stability without excessive crestal compression necrosis. Torque ≥ 35 Ncm supports single-stage healing abutment or provisionalization when occlusal load is controlled.',
            },
            {
              status: 'permitted',
              range_min: 46,
              range_max: 65,
              title: 'Excessive Compression Risk (> 45 Ncm)',
              explanation:
                'Over-torque can strip threads, damage internal hex connections, or induce pressure necrosis in D1/D2 crestal cortex. Back out slightly, tap the osteotomy, and re-seat cleanly.',
            },
          ],
        },
      ],
      diagnostic_importance:
        'Bone quality dictates drill sequencing, osteotomy diameter, implant macro-geometry, and healing duration far more reliably than bone height alone. Evaluating CBCT trabecular density alongside tactile drill resistance allows the surgeon to avoid thermal necrosis in dense D1 cortex and prevent spinning fixtures in soft D4 maxilla.',
      permitted_summary: [
        {
          term: 'D2 / D3 Bone with Sequential Drilling',
          detail: 'Balanced vascularity and crestal cortical engagement for routine healing.',
        },
        {
          term: 'D1 Bone with Bone Tap & Irrigation',
          detail: 'Pre-tapping dense cortex relieves insertion strain and prevents thermal injury.',
        },
        {
          term: 'D4 Bone with Osseodensification',
          detail: 'Counter-clockwise densification preserves trabecular bone and boosts BIC.',
        },
      ],
      contraindicated_summary: [
        {
          term: 'Immediate Loading in D4 Bone (< 30 Ncm)',
          detail: 'High incidence of early fibrous integration and implant loss.',
        },
        {
          term: 'Undertapping Dense D1 Cortex (> 50 Ncm)',
          detail: 'Causes ischemic crestal pressure necrosis and driver stripping.',
        },
        {
          term: 'Drilling Without Chilled Saline Irrigation',
          detail: 'Bone temperature > 47°C for 1 minute induces irreversible osteonecrosis.',
        },
      ],
      treatment_planning_rule:
        'Let bone density dictate your final drill and loading protocol: tap and cool D1 cortex, undersize or densify D4 trabeculae, and never force torque beyond 45 Ncm.',
    },
  },
  {
    id: 'fallback-stage2-cbct-nerve-sinus',
    module_order: 3,
    title: 'CBCT Nerve & Sinus Safety Zones',
    subtitle: 'IAN Canal Clearance, Anterior Loop & Subantral Bone Mapping',
    category_tag: '3D CBCT Mapping',
    pin_x: 72,
    pin_y: 60,
    image_url: `${STAGE_2_IMAGE_BASE}cbct_nerve_sinus.png`,
    content_data: {
      gauges: [
        {
          id: 'ian_clearance',
          label: 'Safety Margin Above IAN Canal Roof',
          unit: 'mm',
          min: 0.0,
          max: 5.0,
          step: 0.5,
          default_value: 2.5,
          zones: [
            {
              status: 'contraindicated',
              range_min: 0.0,
              range_max: 1.5,
              title: 'Unsafe Neurosensory Zone (< 2.0 mm)',
              explanation:
                'Exceeds acceptable drilling depth tolerance (including drill tip bevel length of 0.5–1.0 mm). High risk of inferior alveolar nerve compression, paresthesia, or permanent anesthesia.',
            },
            {
              status: 'permitted',
              range_min: 2.0,
              range_max: 2.0,
              title: 'Minimum 2.0 mm Safety Margin (Use Drill Stops)',
              explanation:
                'Meets the minimum anatomical safety threshold when confirmed on cross-sectional CBCT slices. Mandatory mechanical drill stops and intraoperative periapical verification are advised.',
            },
            {
              status: 'normal',
              range_min: 2.5,
              range_max: 5.0,
              title: 'Generous Supra-Canal Bone Height (≥ 2.5 mm)',
              explanation:
                'Provides comfortable vertical safety clearance above the mandibular canal roof even after accounting for twist drill apical bevel geometry.',
            },
          ],
        },
        {
          id: 'subantral_height',
          label: 'Residual Subantral Bone Height',
          unit: 'mm',
          min: 2.0,
          max: 12.0,
          step: 0.5,
          default_value: 8.5,
          zones: [
            {
              status: 'contraindicated',
              range_min: 2.0,
              range_max: 4.5,
              title: 'Severe Pneumatization (< 5.0 mm) — Lateral Window Indicated',
              explanation:
                'Insufficient crestal height for predictable simultaneous crestal elevation alone. Plan staged or simultaneous lateral window sinus floor elevation with particulate xenograft/allograft.',
            },
            {
              status: 'permitted',
              range_min: 5.0,
              range_max: 7.5,
              title: 'Moderate Height (5.0 – 7.5 mm) — Transcrestal Sinus Lift',
              explanation:
                'Permitted with osteotome or hydraulic crestal sinus floor elevation, or placement of short implants (6.0–7.0 mm) after evaluating PSAA artery course and sinus septa.',
            },
            {
              status: 'normal',
              range_min: 8.0,
              range_max: 12.0,
              title: 'Standard Subantral Height (≥ 8.0 mm)',
              explanation:
                'Supports conventional implant placement below an intact Schneiderian membrane without grafting when buccolingual width is adequate.',
            },
          ],
        },
      ],
      diagnostic_importance:
        'Two-dimensional panoramic films introduce up to 25% vertical magnification distortion and completely hide buccolingual nerve shifts, submandibular lingual concavities, and anterior mental nerve loops. Cross-sectional CBCT slices are mandatory prior to posterior mandibular and maxillary surgery to establish exact three-dimensional anatomical boundaries.',
      permitted_summary: [
        {
          term: '≥ 2.0 mm Vertical Clearance Above IAN',
          detail: 'Measured from final implant apex (plus drill tip length) to superior canal cortex.',
        },
        {
          term: '≥ 2.0 – 5.0 mm Mesial to Mental Foramen',
          detail: 'Accounts for any anterior loop visualized on axial CBCT reconstructions.',
        },
        {
          term: 'Patent Maxillary Sinus & Healthy Mucosa',
          detail: 'Clear ostium and membrane thickness < 2–3 mm prior to sinus elevation.',
        },
      ],
      contraindicated_summary: [
        {
          term: 'Blind 2D Drilling Near Mandibular Canal',
          detail: 'Relying solely on panoramic radiographs risks permanent lip/chin paresthesia.',
        },
        {
          term: 'Active Acute Sinusitis or Blocked Ostium',
          detail: 'Must receive ENT/medical resolution before any sinus floor elevation.',
        },
        {
          term: 'Unmapped Deep Submandibular Fossa',
          detail: 'Lingual plate perforation risks life-threatening floor-of-mouth hematoma.',
        },
      ],
      treatment_planning_rule:
        'Always add the twist drill apical bevel (~0.8 mm) to your working depth and maintain at least 2.0 mm of radiographically verified bone above the IAN canal.',
    },
  },
  {
    id: 'fallback-stage2-3d-prosthetic-envelope',
    module_order: 4,
    title: '3D Prosthetic Envelope & Crest Width',
    subtitle: 'Buccal Plate Preservation, Interdental Spacing & Emergence Profile',
    category_tag: '3D Spatial Rules',
    pin_x: 56,
    pin_y: 28,
    image_url: `${STAGE_2_IMAGE_BASE}3d_prosthetic_envelope.png`,
    content_data: {
      gauges: [
        {
          id: 'ridge_width',
          label: 'Buccolingual Alveolar Crest Width',
          unit: 'mm',
          min: 3.0,
          max: 9.0,
          step: 0.5,
          default_value: 6.5,
          zones: [
            {
              status: 'contraindicated',
              range_min: 3.0,
              range_max: 4.5,
              title: 'Deficient Ridge Width (< 5.0 mm) — Augmentation Required',
              explanation:
                'Placing a standard 3.7–4.1 mm implant leaves thin (< 1.0 mm) buccal bone prone to resorption, thread exposure, and soft-tissue recession. Perform horizontal GBR or ridge split prior to placement.',
            },
            {
              status: 'permitted',
              range_min: 5.0,
              range_max: 5.5,
              title: 'Borderline Width (5.0 – 5.5 mm) — Narrow Platform / Contour GBR',
              explanation:
                'Requires a narrow-diameter implant (3.0–3.5 mm) in non-molar sites or simultaneous buccal contour grafting to maintain ≥ 1.5 mm facial bone wall thickness.',
            },
            {
              status: 'normal',
              range_min: 6.0,
              range_max: 9.0,
              title: 'Optimal Crest Width (≥ 6.0 mm)',
              explanation:
                'Accommodates a standard-diameter implant while preserving 1.5–2.0 mm intact facial and lingual cortical bone walls for long-term crestal stability.',
            },
          ],
        },
        {
          id: 'mesiodistal_space',
          label: 'Available Interdental Mesiodistal Space',
          unit: 'mm',
          min: 4.5,
          max: 9.0,
          step: 0.5,
          default_value: 7.0,
          zones: [
            {
              status: 'contraindicated',
              range_min: 4.5,
              range_max: 5.5,
              title: 'Insufficient Space (< 6.0 mm) — Orthodontics or Narrow Fixture',
              explanation:
                'Violates the minimum 1.5 mm tooth-to-implant papillary safety zone, leading to adjacent root injury or interproximal bone loss. Perform orthodontic space opening or evaluate a 3.0 mm fixture.',
            },
            {
              status: 'permitted',
              range_min: 6.0,
              range_max: 6.5,
              title: 'Tight Zone (6.0 – 6.5 mm) — Select 3.3–3.5 mm Fixture',
              explanation:
                'Using a 3.5 mm platform preserves 1.5 mm clearance from each adjacent root while supporting a natural lateral incisor or premolar emergence profile.',
            },
            {
              status: 'normal',
              range_min: 7.0,
              range_max: 9.0,
              title: 'Ideal Single-Tooth Span (≥ 7.0 mm)',
              explanation:
                'Maintains ≥ 1.5 mm mesial and distal clearance around a 4.0 mm platform, preserving interdental bone peaks and papilla fill.',
            },
          ],
        },
      ],
      diagnostic_importance:
        'Prosthetically driven implantology starts with the final crown contour and works backward into bone. Violating the 1.5 mm tooth-to-implant rule, 3.0 mm implant-to-implant spacing, or 1.5–2.0 mm buccal plate thickness triggers predictable crestal saucerization, black triangles, and unaesthetic metal show-through.',
      permitted_summary: [
        {
          term: '≥ 1.5 mm Tooth-to-Implant Clearance',
          detail: 'Protects adjacent periodontal ligament blood supply and interdental papilla height.',
        },
        {
          term: '≥ 3.0 mm Interimplant Spacing',
          detail: 'Prevents overlapping lateral bone loss saucers between adjacent fixtures.',
        },
        {
          term: '≥ 1.5 – 2.0 mm Facial Bone Thickness',
          detail: 'Essential in the esthetic zone to prevent mid-facial mucosal recession.',
        },
      ],
      contraindicated_summary: [
        {
          term: 'Buccal Malposition Toward Facial Plate',
          detail: 'Increases risk of buccal dehiscence and gray gingival shadowing.',
        },
        {
          term: 'Implant-to-Tooth Distance < 1.0 mm',
          detail: 'Causes vertical bone loss along the adjacent natural tooth root.',
        },
        {
          term: 'Shallow Apicocoronal Placement (< 2 mm)',
          detail: 'Leaves insufficient running room for cervical crown emergence profile.',
        },
      ],
      treatment_planning_rule:
        'Follow the 1.5 mm tooth / 3.0 mm implant / 2.0 mm buccal plate rule on a surgical guide — bone can be grafted, but prosthetically malpositioned fixtures cannot be fixed easily.',
    },
  },
];

interface SmartClinicalImageProps {
  rawUrl?: string | null;
  alt: string;
  className?: string;
  onStatusChange?: (status: 'loading' | 'loaded' | 'failed') => void;
}

const SmartClinicalImage: React.FC<SmartClinicalImageProps> = ({
  rawUrl,
  alt,
  className = '',
  onStatusChange,
}) => {
  const candidates = useMemo(() => buildPngJpgCandidates(rawUrl), [rawUrl]);
  const [attemptIndex, setAttemptIndex] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setAttemptIndex(0);
    setLoaded(false);
    setFailed(candidates.length === 0);
    if (candidates.length === 0) {
      onStatusChange?.('failed');
    } else {
      onStatusChange?.('loading');
    }
  }, [candidates, onStatusChange]);

  if (failed || candidates.length === 0) {
    return null;
  }

  const activeSrc = candidates[Math.min(attemptIndex, candidates.length - 1)];

  return (
    <img
      src={activeSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onLoad={() => {
        setLoaded(true);
        onStatusChange?.('loaded');
      }}
      onError={() => {
        if (attemptIndex + 1 < candidates.length) {
          setAttemptIndex((prev) => prev + 1);
        } else {
          setFailed(true);
          onStatusChange?.('failed');
        }
      }}
      className={`${className} ${loaded ? 'opacity-100' : 'opacity-0'} transition-opacity duration-300`}
    />
  );
};

/**
 * Sleek dark-slate & teal medical jaw diagnostic schematic shown when
 * diagnostic_map.png / .jpg is not yet uploaded or while loading.
 */
const DiagnosticJawSchematicSvg: React.FC = () => (
  <svg
    viewBox="0 0 800 450"
    className="w-full h-full object-cover select-none"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="stage2BgGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#0F172A" />
        <stop offset="100%" stopColor="#1E293B" />
      </linearGradient>
      <linearGradient id="jawBoneFill" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#14B8A6" stopOpacity="0.16" />
        <stop offset="100%" stopColor="#0D9488" stopOpacity="0.06" />
      </linearGradient>
      <pattern id="cbctGrid" width="32" height="32" patternUnits="userSpaceOnUse">
        <path
          d="M 32 0 L 0 0 0 32"
          fill="none"
          stroke="#14B8A6"
          strokeOpacity="0.09"
          strokeWidth="1"
        />
      </pattern>
    </defs>

    <rect width="800" height="450" fill="url(#stage2BgGrad)" />
    <rect width="800" height="450" fill="url(#cbctGrid)" />

    {/* Panoramic Arch Outer Frame */}
    <rect
      x="28"
      y="24"
      width="744"
      height="402"
      rx="18"
      fill="none"
      stroke="#0D9488"
      strokeOpacity="0.28"
      strokeWidth="1.5"
    />

    {/* Left Systemic Vital Telemetry Strip */}
    <g stroke="#14B8A6" strokeOpacity="0.5" fill="none" strokeWidth="1.75">
      <rect
        x="54"
        y="76"
        width="180"
        height="156"
        rx="12"
        fill="#0F172A"
        fillOpacity="0.65"
        stroke="#0D9488"
        strokeOpacity="0.45"
      />
      <path
        d="M 70 156 L 98 156 L 108 134 L 118 178 L 130 118 L 142 168 L 152 156 L 184 156 L 194 142 L 204 166 L 218 156"
        stroke="#14B8A6"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <line x1="72" y1="196" x2="178" y2="196" strokeOpacity="0.3" strokeWidth="1" />
      <line x1="72" y1="210" x2="148" y2="210" strokeOpacity="0.25" strokeWidth="1" />
    </g>

    {/* Stylized Maxillary & Mandibular CBCT Arch */}
    <g transform="translate(230, 38)">
      {/* Maxillary Sinus Bilateral Cavities */}
      <path
        d="M 75 96 C 75 56, 155 44, 198 76 C 210 86, 206 118, 178 124 C 132 132, 78 122, 75 96 Z"
        fill="#0D9488"
        fillOpacity="0.14"
        stroke="#14B8A6"
        strokeOpacity="0.55"
        strokeWidth="1.75"
      />
      <path
        d="M 415 96 C 415 56, 335 44, 292 76 C 280 86, 284 118, 312 124 C 358 132, 412 122, 415 96 Z"
        fill="#0D9488"
        fillOpacity="0.14"
        stroke="#14B8A6"
        strokeOpacity="0.55"
        strokeWidth="1.75"
      />

      {/* Maxillary Crest Outline */}
      <path
        d="M 64 134 Q 245 166 426 134"
        fill="none"
        stroke="#14B8A6"
        strokeOpacity="0.65"
        strokeWidth="2"
      />

      {/* Anterior & Posterior Prosthetic Envelope Guides */}
      <rect
        x="198"
        y="94"
        width="26"
        height="68"
        rx="4"
        fill="#FACC15"
        fillOpacity="0.14"
        stroke="#F59E0B"
        strokeOpacity="0.55"
        strokeDasharray="4 3"
        strokeWidth="1.5"
      />
      <rect
        x="266"
        y="94"
        width="26"
        height="68"
        rx="4"
        fill="#14B8A6"
        fillOpacity="0.14"
        stroke="#14B8A6"
        strokeOpacity="0.5"
        strokeDasharray="4 3"
        strokeWidth="1.5"
      />

      {/* Mandibular Body Silhouette */}
      <path
        d="M 46 184 L 78 176 Q 112 222 162 232 Q 245 246 328 232 Q 378 222 412 176 L 444 184 L 434 294 Q 422 332 372 346 Q 245 370 118 346 Q 68 332 56 294 Z"
        fill="url(#jawBoneFill)"
        stroke="#14B8A6"
        strokeOpacity="0.6"
        strokeWidth="2"
      />

      {/* Inferior Alveolar Nerve Canal Paths (Left & Right) */}
      <path
        d="M 74 232 C 88 282, 134 302, 186 294"
        fill="none"
        stroke="#F59E0B"
        strokeOpacity="0.7"
        strokeWidth="2.4"
        strokeDasharray="6 4"
      />
      <path
        d="M 416 232 C 402 282, 356 302, 304 294"
        fill="none"
        stroke="#F59E0B"
        strokeOpacity="0.7"
        strokeWidth="2.4"
        strokeDasharray="6 4"
      />
      {/* Mental Foramina */}
      <circle cx="186" cy="294" r="5.5" fill="#F59E0B" fillOpacity="0.85" />
      <circle cx="304" cy="294" r="5.5" fill="#F59E0B" fillOpacity="0.85" />

      {/* Vertical Safety Measurement Callout */}
      <line
        x1="348"
        y1="234"
        x2="348"
        y2="294"
        stroke="#FACC15"
        strokeOpacity="0.85"
        strokeWidth="1.5"
      />
      <line x1="342" y1="234" x2="354" y2="234" stroke="#FACC15" strokeWidth="1.5" />
      <line x1="342" y1="294" x2="354" y2="294" stroke="#FACC15" strokeWidth="1.5" />
    </g>
  </svg>
);

export const Stage2: React.FC = () => {
  const [modules, setModules] = useState<Stage2ModuleRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedModuleId, setSelectedModuleId] = useState<string>('');
  const [gaugeValues, setGaugeValues] = useState<Record<string, number>>({});
  const [activeSpeechKey, setActiveSpeechKey] = useState<string | null>(null);
  const [mapImageStatus, setMapImageStatus] = useState<'loading' | 'loaded' | 'failed'>(
    'loading'
  );
  const [diagramVisible, setDiagramVisible] = useState<boolean>(false);

  const speechTokenRef = useRef<number>(0);

  const applyModules = useCallback((rows: Stage2ModuleRecord[]) => {
    setModules(rows);
    setSelectedModuleId((prev) => {
      if (prev && rows.some((m) => m.id === prev)) return prev;
      return rows[0]?.id ?? '';
    });

    setGaugeValues((prev) => {
      const next = { ...prev };
      for (const mod of rows) {
        for (const gauge of mod.content_data.gauges) {
          const key = `${mod.id}::${gauge.id}`;
          if (next[key] === undefined) {
            next[key] = gauge.default_value;
          }
        }
      }
      return next;
    });
  }, []);

  const fetchModules = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('stage_2_modules')
        .select('*')
        .order('module_order', { ascending: true });

      if (error || !data || data.length === 0) {
        applyModules(FALLBACK_STAGE_2_MODULES);
        return;
      }

      const normalized: Stage2ModuleRecord[] = data.map(
        (row: Record<string, unknown>, idx) => {
          const fallbackMatch = FALLBACK_STAGE_2_MODULES[idx];
          const parsedContent = parseContentData(row.content_data, row.items);

          // If Supabase row has partial content_data, preserve everything provided
          const pinX = clamp(
            toFiniteNumber(row.pin_x, fallbackMatch?.pin_x ?? 22 + idx * 18),
            6,
            94
          );
          const pinY = clamp(
            toFiniteNumber(row.pin_y, fallbackMatch?.pin_y ?? (idx % 2 === 0 ? 38 : 58)),
            10,
            90
          );

          const rawImage =
            typeof row.image_url === 'string' ? row.image_url.trim() : '';

          return {
            id: String(row.id ?? `stage2-module-${idx + 1}`),
            module_order: toFiniteNumber(row.module_order, idx + 1),
            title:
              (typeof row.title === 'string' && row.title.trim()) ||
              fallbackMatch?.title ||
              `Module ${idx + 1}`,
            subtitle:
              (typeof row.subtitle === 'string' && row.subtitle.trim()) ||
              (typeof row.badge === 'string' && row.badge.trim()) ||
              fallbackMatch?.subtitle ||
              'Pre-Op Diagnostic Protocol',
            category_tag:
              (typeof row.category_tag === 'string' && row.category_tag.trim()) ||
              (typeof row.category === 'string' && row.category.trim()) ||
              fallbackMatch?.category_tag ||
              'Treatment Planning',
            pin_x: pinX,
            pin_y: pinY,
            image_url: rawImage,
            content_data: parsedContent,
          };
        }
      );

      applyModules(normalized.length > 0 ? normalized : FALLBACK_STAGE_2_MODULES);
    } catch {
      applyModules(FALLBACK_STAGE_2_MODULES);
    } finally {
      setLoading(false);
    }
  }, [applyModules]);

  useEffect(() => {
    void fetchModules();
  }, [fetchModules]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Ignore cleanup errors
        }
      }
    };
  }, []);

  const activeModule = useMemo(() => {
    if (modules.length === 0) return null;
    return modules.find((m) => m.id === selectedModuleId) ?? modules[0];
  }, [modules, selectedModuleId]);

  useEffect(() => {
    setDiagramVisible(false);
  }, [activeModule?.id, activeModule?.image_url]);

  const handleDiagramStatusChange = useCallback(
    (status: 'loading' | 'loaded' | 'failed') => {
      setDiagramVisible(status === 'loaded');
    },
    []
  );

  const handleSpeak = useCallback(
    (speechKey: string, rawText: string) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      const synth = window.speechSynthesis;

      if (activeSpeechKey === speechKey) {
        speechTokenRef.current += 1;
        try {
          synth.cancel();
        } catch {
          // Ignore cancel error
        }
        setActiveSpeechKey(null);
        return;
      }

      const cleanedText = formatAnatomySpeechText(rawText) || rawText.trim();
      if (!cleanedText) return;

      const token = ++speechTokenRef.current;

      try {
        synth.cancel();

        const utterance = new SpeechSynthesisUtterance(cleanedText);
        utterance.lang = 'en-US';
        utterance.rate = 0.94;
        utterance.pitch = 1;

        const voices = synth.getVoices();
        const enUsVoice =
          voices.find((v) => v.lang.toLowerCase() === 'en-us') ??
          voices.find((v) => v.lang.toLowerCase().startsWith('en-us')) ??
          voices.find((v) => v.lang.toLowerCase().startsWith('en'));

        if (enUsVoice) {
          utterance.voice = enUsVoice;
        }

        utterance.onend = () => {
          if (speechTokenRef.current === token) {
            setActiveSpeechKey(null);
          }
        };
        utterance.onerror = () => {
          if (speechTokenRef.current === token) {
            setActiveSpeechKey(null);
          }
        };

        setActiveSpeechKey(speechKey);
        synth.speak(utterance);
      } catch {
        setActiveSpeechKey(null);
      }
    },
    [activeSpeechKey]
  );

  const updateGaugeValue = (moduleId: string, gaugeId: string, value: number) => {
    setGaugeValues((prev) => ({
      ...prev,
      [`${moduleId}::${gaugeId}`]: value,
    }));
  };

  if (loading) {
    return (
      <section
        dir="ltr"
        className="w-full max-w-6xl mx-auto space-y-5 overflow-x-hidden text-left"
        aria-busy="true"
        aria-label="Loading Stage 2 diagnostic modules"
      >
        <div className="bg-[#0F172A] border border-slate-700/80 rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="h-5 w-48 rounded bg-[#1E293B]" />
          <div className="aspect-video w-full rounded-xl bg-[#1E293B]" />
          <div className="flex gap-2 overflow-hidden">
            <div className="h-11 w-40 rounded-xl bg-[#1E293B] shrink-0" />
            <div className="h-11 w-40 rounded-xl bg-[#1E293B] shrink-0" />
            <div className="h-11 w-40 rounded-xl bg-[#1E293B] shrink-0" />
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
          <div className="h-5 w-56 rounded bg-slate-200" />
          <div className="h-32 w-full rounded-xl bg-[#F8FAFC]" />
        </div>
      </section>
    );
  }

  const headerSpeechText = activeModule
    ? [
        activeModule.title,
        activeModule.subtitle,
        ...activeModule.content_data.permitted_summary.slice(0, 3).map((p) => p.term),
        ...activeModule.content_data.contraindicated_summary.slice(0, 3).map((c) => c.term),
      ]
        .filter(Boolean)
        .join('. ')
    : '';

  return (
    <section
      dir="ltr"
      className="w-full max-w-6xl mx-auto space-y-5 sm:space-y-6 overflow-x-hidden text-left pb-4"
    >
      {/* SECTION 1 — Interactive Diagnostic Hotspot Map (Top) */}
      <div className="bg-[#0F172A] border border-slate-700/80 rounded-2xl p-4 sm:p-5 shadow-md space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
              <span className="font-mono-num font-bold text-[#FACC15]">Stage 2</span>
              <span aria-hidden="true" className="text-slate-500">
                ·
              </span>
              <span>Pre-Op Assessment &amp; Treatment Planning</span>
            </div>
            <h1 className="text-lg sm:text-xl font-bold text-white leading-snug">
              Interactive Diagnostic Hotspot Map
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Tap any anatomical or systemic marker on the map—or switch using the thumb bar below—to inspect live parameter thresholds.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void fetchModules()}
            aria-label="Refresh Stage 2 modules"
            className="btn-press min-h-[44px] px-3.5 py-2 rounded-xl bg-[#1E293B] border border-slate-600/80 hover:border-[#14B8A6] text-xs font-semibold text-white inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#14B8A6]" />
            <span>Sync</span>
          </button>
        </div>

        {/* 16:9 Hotspot Map Viewport */}
        <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-[#1E293B] border border-slate-700/90">
          {/* Sleek Dark-Slate & Teal Diagnostic Schematic Base */}
          <DiagnosticJawSchematicSvg />

          {/* Optional ImageKit Diagnostic Map (.png -> .jpg fallback; hidden cleanly if unavailable) */}
          <SmartClinicalImage
            rawUrl={DIAGNOSTIC_MAP_URL}
            alt="Pre-operative diagnostic jaw and systemic assessment hotspot map"
            onStatusChange={setMapImageStatus}
            className="absolute inset-0 w-full h-full object-cover"
          />

          {/* Contrast Scrim for Pin & Readout Legibility */}
          <div
            className={`absolute inset-0 pointer-events-none ${
              mapImageStatus === 'loaded'
                ? 'bg-gradient-to-t from-[#0F172A]/85 via-[#0F172A]/15 to-[#0F172A]/25'
                : 'bg-gradient-to-t from-[#0F172A]/70 via-transparent to-transparent'
            }`}
          />

          {/* Interactive Pulsing Pins */}
          {modules.map((mod) => {
            const isActive = activeModule?.id === mod.id;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => setSelectedModuleId(mod.id)}
                aria-label={`Select module ${mod.module_order}: ${mod.title}`}
                aria-pressed={isActive}
                style={{
                  left: `${mod.pin_x}%`,
                  top: `${mod.pin_y}%`,
                }}
                className="group absolute -translate-x-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] flex items-center justify-center focus:outline-none z-10"
              >
                {/* Pulsing Halo */}
                <span
                  aria-hidden="true"
                  className={`absolute w-9 h-9 rounded-full animate-ping ${
                    isActive ? 'bg-[#FACC15]/45' : 'bg-[#14B8A6]/35'
                  }`}
                />

                {/* Core Pin Circle */}
                <span
                  className={`relative w-8 h-8 rounded-full font-mono-num text-xs font-extrabold flex items-center justify-center transition-transform duration-150 ${
                    isActive
                      ? 'bg-[#F59E0B] text-[#0F172A] ring-2 ring-white scale-110 shadow-[0_0_18px_rgba(245,158,11,0.85)]'
                      : 'bg-[#0D9488] text-white ring-2 ring-white/80 group-hover:bg-[#14B8A6] group-hover:scale-105 shadow-md'
                  }`}
                >
                  {mod.module_order}
                </span>
              </button>
            );
          })}

          {/* Active Hotspot Readout Overlay */}
          {activeModule && (
            <div className="absolute bottom-2.5 left-2.5 right-2.5 sm:right-auto sm:max-w-md z-10 pointer-events-none">
              <div className="bg-[#0F172A]/90 backdrop-blur-sm border border-slate-700/90 rounded-xl px-3 py-2 flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-[#F59E0B] shrink-0" />
                <div className="min-w-0">
                  <div className="text-[11px] font-mono-num font-bold text-[#14B8A6] truncate">
                    Module {String(activeModule.module_order).padStart(2, '0')} ·{' '}
                    {activeModule.category_tag}
                  </div>
                  <div className="text-xs sm:text-sm font-bold text-white truncate">
                    {activeModule.title}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Horizontal Scrollable Thumb-Friendly Module Selector */}
        <div
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-0.5"
          role="tablist"
          aria-label="Stage 2 diagnostic modules"
        >
          {modules.map((mod) => {
            const isSelected = activeModule?.id === mod.id;
            return (
              <button
                key={mod.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedModuleId(mod.id)}
                className={`btn-press min-h-[44px] px-3.5 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors ${
                  isSelected
                    ? 'bg-[#F59E0B] border-[#FACC15] text-[#0F172A] font-bold shadow-sm'
                    : 'bg-[#1E293B] border-slate-700 text-white hover:border-[#14B8A6]'
                }`}
              >
                <span
                  className={`font-mono-num text-[11px] font-extrabold px-1.5 py-0.5 rounded-md ${
                    isSelected
                      ? 'bg-[#0F172A] text-[#FACC15]'
                      : 'bg-[#0D9488] text-white'
                  }`}
                >
                  {String(mod.module_order).padStart(2, '0')}
                </span>
                <span>{mod.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* SECTION 2 — Interactive Range Gauges / Sliders (Middle) */}
      {activeModule && activeModule.content_data.gauges.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 shadow-sm space-y-5 text-[#0F172A]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#0D9488]">
                <SlidersHorizontal className="w-4 h-4 shrink-0" />
                <span>Interactive Parameter Thresholds</span>
              </div>
              <h2 className="text-base sm:text-lg font-bold text-[#0F172A]">
                Clinical Range Gauges — {activeModule.title}
              </h2>
            </div>

            <span className="text-xs text-slate-600">
              Slide or tap zone presets to test surgical eligibility
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
            {activeModule.content_data.gauges.map((gauge) => {
              const gaugeKey = `${activeModule.id}::${gauge.id}`;
              const currentValue =
                gaugeValues[gaugeKey] !== undefined
                  ? gaugeValues[gaugeKey]
                  : gauge.default_value;

              const isMisch = isMischDensityGauge(gauge);
              const formattedValue = formatGaugeDisplayValue(gauge, currentValue);
              const matchedZone = findMatchingZone(gauge, currentValue);
              const zoneVisual = matchedZone
                ? getZoneStatusVisuals(matchedZone.status)
                : getZoneStatusVisuals('permitted');
              const ZoneIcon = zoneVisual.Icon;
              const isModified = Math.abs(currentValue - gauge.default_value) > 1e-4;
              const zoneSpeechKey = `zone::${gaugeKey}`;
              const isZoneSpeaking = activeSpeechKey === zoneSpeechKey;

              // Check if duplicate status labels exist in zones (e.g. D1 and D4)
              const statusCounts: Record<string, number> = {};
              for (const z of gauge.zones) {
                statusCounts[z.status] = (statusCounts[z.status] ?? 0) + 1;
              }

              return (
                <div
                  key={gaugeKey}
                  className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4 min-w-0"
                >
                  {/* Gauge Title + Live Readout */}
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="text-sm sm:text-base font-bold text-[#0F172A] leading-snug">
                          {gauge.label}
                        </h3>
                        <p className="text-xs text-slate-600 mt-0.5">
                          Range:{' '}
                          <span className="font-mono-num tabular-nums">
                            {isMisch
                              ? `D${Math.round(gauge.min)} – D${Math.round(gauge.max)}`
                              : `${gauge.min} – ${gauge.max} ${gauge.unit}`}
                          </span>
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {isModified && (
                          <button
                            type="button"
                            onClick={() =>
                              updateGaugeValue(
                                activeModule.id,
                                gauge.id,
                                gauge.default_value
                              )
                            }
                            aria-label={`Reset ${gauge.label} to default`}
                            title="Reset to baseline"
                            className="btn-press min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-[#0F172A] hover:border-[#0D9488]"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>
                        )}

                        <div className="bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-right shadow-2xs">
                          <div
                            className={`font-mono-num text-lg sm:text-xl font-extrabold tabular-nums leading-none ${zoneVisual.valueColorClass}`}
                          >
                            {formattedValue}
                          </div>
                          {!isMisch && gauge.unit && (
                            <div className="text-[11px] font-semibold text-slate-500 mt-0.5">
                              {gauge.unit}
                            </div>
                          )}
                          {isMisch && (
                            <div className="text-[11px] font-semibold text-slate-500 mt-0.5">
                              Misch Class
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Interactive Range Slider */}
                    <div className="space-y-1.5 pt-1">
                      <input
                        type="range"
                        min={gauge.min}
                        max={gauge.max}
                        step={gauge.step}
                        value={currentValue}
                        aria-label={`${gauge.label} slider`}
                        onChange={(e) =>
                          updateGaugeValue(
                            activeModule.id,
                            gauge.id,
                            Number(e.target.value)
                          )
                        }
                        className="w-full h-3 rounded-lg appearance-none cursor-pointer bg-slate-200 accent-[#0D9488]"
                      />

                      {isMisch ? (
                        <div className="flex items-center justify-between text-[11px] font-mono-num font-bold text-slate-600 px-0.5">
                          <span>D1</span>
                          <span>D2</span>
                          <span>D3</span>
                          <span>D4</span>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between text-[11px] font-mono-num text-slate-500 tabular-nums">
                          <span>
                            {gauge.min} {gauge.unit}
                          </span>
                          <span>
                            {gauge.max} {gauge.unit}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Quick-Tap Zone Preset Buttons */}
                    {gauge.zones.length > 0 && (
                      <div
                        className="flex flex-wrap items-center gap-2 pt-1"
                        role="group"
                        aria-label={`${gauge.label} zone presets`}
                      >
                        {gauge.zones.map((zone, zIdx) => {
                          const zStyle = getZoneStatusVisuals(zone.status);
                          const isZoneActive = matchedZone === zone;
                          const hasDuplicateStatus = (statusCounts[zone.status] ?? 0) > 1;
                          const rangeTag = isMisch
                            ? zone.range_min === zone.range_max
                              ? `D${Math.round(zone.range_min)}`
                              : `D${Math.round(zone.range_min)}–D${Math.round(zone.range_max)}`
                            : `${zone.range_min}–${zone.range_max}`;

                          return (
                            <button
                              key={`${gaugeKey}-zone-${zIdx}`}
                              type="button"
                              onClick={() =>
                                updateGaugeValue(
                                  activeModule.id,
                                  gauge.id,
                                  snapValueToZone(gauge, zone)
                                )
                              }
                              aria-pressed={isZoneActive}
                              className={`btn-press min-h-[44px] px-3 py-1.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                                isZoneActive
                                  ? zStyle.presetActiveClass
                                  : zStyle.presetIdleClass
                              }`}
                            >
                              <span>{zStyle.label}</span>
                              {hasDuplicateStatus && (
                                <span className="font-mono-num text-[11px] opacity-85">
                                  ({rangeTag})
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Active Zone Status Badge, Title & Clinical Explanation */}
                  {matchedZone && (
                    <div
                      className={`rounded-xl border p-3.5 space-y-2 transition-colors ${zoneVisual.panelClass}`}
                    >
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="space-y-1 min-w-0">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-bold ${zoneVisual.badgeClass}`}
                          >
                            <ZoneIcon className="w-3.5 h-3.5 shrink-0" />
                            <span>{zoneVisual.label}</span>
                          </span>
                          <h4 className="text-sm font-bold text-[#0F172A] leading-snug pt-0.5">
                            {matchedZone.title}
                          </h4>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            handleSpeak(
                              zoneSpeechKey,
                              `${matchedZone.title}. ${matchedZone.explanation}`
                            )
                          }
                          aria-label={`Listen to ${matchedZone.title}`}
                          aria-pressed={isZoneSpeaking}
                          className={`btn-press min-h-[40px] min-w-[40px] shrink-0 flex items-center justify-center rounded-xl border transition-colors ${
                            isZoneSpeaking
                              ? 'bg-[#0F172A] border-[#0F172A] text-[#FACC15]'
                              : 'bg-white border-slate-200 text-[#0D9488] hover:border-[#0D9488]'
                          }`}
                        >
                          {isZoneSpeaking ? (
                            <VolumeX className="w-4 h-4" />
                          ) : (
                            <Volume2 className="w-4 h-4" />
                          )}
                        </button>
                      </div>

                      {matchedZone.explanation && (
                        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                          {matchedZone.explanation}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SECTION 3 — Comprehensive Clinical Knowledge Panel (Bottom) */}
      {activeModule && (
        <article className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 shadow-sm space-y-6 text-[#0F172A]">
          {/* Module Knowledge Header + English TTS */}
          <header className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-200">
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#0D9488]">
                <span className="font-mono-num">
                  Module {String(activeModule.module_order).padStart(2, '0')}
                </span>
                <span aria-hidden="true" className="text-slate-400">
                  ·
                </span>
                <span>{activeModule.category_tag}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A] leading-snug">
                {activeModule.title}
              </h2>
              {activeModule.subtitle && (
                <p className="text-sm text-slate-600 leading-relaxed">
                  {activeModule.subtitle}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() =>
                handleSpeak(`header::${activeModule.id}`, headerSpeechText)
              }
              aria-pressed={activeSpeechKey === `header::${activeModule.id}`}
              className={`btn-press min-h-[44px] px-4 py-2 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-colors ${
                activeSpeechKey === `header::${activeModule.id}`
                  ? 'bg-[#F59E0B] border-[#F59E0B] text-[#0F172A]'
                  : 'bg-[#0F172A] border-[#0F172A] text-white hover:bg-[#1E293B]'
              }`}
            >
              <Volume2 className="w-4 h-4 shrink-0" />
              <span>
                {activeSpeechKey === `header::${activeModule.id}`
                  ? 'Stop Audio'
                  : 'Listen (EN-US)'}
              </span>
            </button>
          </header>

          {/* Reference Diagram Card (Only visible when .png or .jpg loads cleanly) */}
          {activeModule.image_url && (
            <div
              className={
                diagramVisible
                  ? 'bg-[#F8FAFC] border border-slate-200 rounded-2xl p-3 sm:p-4 overflow-hidden'
                  : 'hidden'
              }
            >
              <div className="relative w-full max-h-[360px] rounded-xl overflow-hidden bg-white flex items-center justify-center">
                <SmartClinicalImage
                  rawUrl={activeModule.image_url}
                  alt={`${activeModule.title} clinical reference diagram`}
                  onStatusChange={handleDiagramStatusChange}
                  className="w-full max-h-[360px] object-contain"
                />
              </div>
            </div>
          )}

          {/* Why This Assessment Matters */}
          {activeModule.content_data.diagnostic_importance && (
            <div className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-2.5">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-sm sm:text-base font-bold text-[#0F172A] inline-flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-[#0D9488] shrink-0" />
                  <span>Why This Assessment Matters</span>
                </h3>

                <button
                  type="button"
                  onClick={() =>
                    handleSpeak(
                      `importance::${activeModule.id}`,
                      activeModule.content_data.diagnostic_importance
                    )
                  }
                  aria-label="Read Why This Assessment Matters aloud"
                  aria-pressed={activeSpeechKey === `importance::${activeModule.id}`}
                  className={`btn-press min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border transition-colors ${
                    activeSpeechKey === `importance::${activeModule.id}`
                      ? 'bg-[#0F172A] border-[#0F172A] text-[#FACC15]'
                      : 'bg-white border-slate-200 text-[#0D9488] hover:border-[#0D9488]'
                  }`}
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>

              <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed whitespace-pre-line">
                {activeModule.content_data.diagnostic_importance}
              </p>
            </div>
          )}

          {/* Permitted vs. Contraindicated Criteria */}
          {(activeModule.content_data.permitted_summary.length > 0 ||
            activeModule.content_data.contraindicated_summary.length > 0) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Permitted Criteria (Green-accented) */}
              <div className="bg-emerald-50/75 border border-emerald-200 rounded-2xl p-4 sm:p-5 space-y-3.5">
                <div className="flex items-center gap-2 pb-2 border-b border-emerald-200/80">
                  <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                  <h3 className="text-sm sm:text-base font-bold text-emerald-950">
                    Permitted Criteria
                  </h3>
                </div>

                <ul className="space-y-3">
                  {activeModule.content_data.permitted_summary.map((entry, idx) => {
                    const speechKey = `permitted::${activeModule.id}::${idx}`;
                    const isSpeaking = activeSpeechKey === speechKey;
                    const speakPayload = entry.detail
                      ? `${entry.term}. ${entry.detail}`
                      : entry.term;

                    return (
                      <li
                        key={speechKey}
                        className="bg-white border border-emerald-200/90 rounded-xl p-3 flex items-start justify-between gap-2.5"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="text-sm font-bold text-[#0F172A] leading-snug">
                            {entry.term}
                          </div>
                          {entry.detail && (
                            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                              {entry.detail}
                            </p>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => handleSpeak(speechKey, speakPayload)}
                          aria-label={`Pronounce ${entry.term}`}
                          aria-pressed={isSpeaking}
                          className={`btn-press min-h-[40px] min-w-[40px] shrink-0 flex items-center justify-center rounded-xl border transition-colors ${
                            isSpeaking
                              ? 'bg-emerald-700 border-emerald-700 text-white'
                              : 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:border-emerald-400'
                          }`}
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Contraindicated Criteria (Red-accented) */}
              <div className="bg-rose-50/75 border border-rose-200 rounded-2xl p-4 sm:p-5 space-y-3.5">
                <div className="flex items-center gap-2 pb-2 border-b border-rose-200/80">
                  <ShieldAlert className="w-5 h-5 text-rose-700 shrink-0" />
                  <h3 className="text-sm sm:text-base font-bold text-rose-950">
                    Contraindicated Criteria
                  </h3>
                </div>

                <ul className="space-y-3">
                  {activeModule.content_data.contraindicated_summary.map(
                    (entry, idx) => {
                      const speechKey = `contraindicated::${activeModule.id}::${idx}`;
                      const isSpeaking = activeSpeechKey === speechKey;
                      const speakPayload = entry.detail
                        ? `${entry.term}. ${entry.detail}`
                        : entry.term;

                      return (
                        <li
                          key={speechKey}
                          className="bg-white border border-rose-200/90 rounded-xl p-3 flex items-start justify-between gap-2.5"
                        >
                          <div className="space-y-1 min-w-0">
                            <div className="text-sm font-bold text-[#0F172A] leading-snug">
                              {entry.term}
                            </div>
                            {entry.detail && (
                              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                                {entry.detail}
                              </p>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => handleSpeak(speechKey, speakPayload)}
                            aria-label={`Pronounce ${entry.term}`}
                            aria-pressed={isSpeaking}
                            className={`btn-press min-h-[40px] min-w-[40px] shrink-0 flex items-center justify-center rounded-xl border transition-colors ${
                              isSpeaking
                                ? 'bg-rose-700 border-rose-700 text-white'
                                : 'bg-rose-50 border-rose-200 text-rose-800 hover:border-rose-400'
                            }`}
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>
                        </li>
                      );
                    }
                  )}
                </ul>
              </div>
            </div>
          )}

          {/* Golden Treatment Planning Rule (Dark Slate & Yellow Callout) */}
          {activeModule.content_data.treatment_planning_rule && (
            <div className="bg-[#0F172A] border border-[#F59E0B]/70 rounded-2xl p-4 sm:p-5 text-white shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1.5 min-w-0">
                  <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#FACC15]">
                    <Award className="w-4 h-4 shrink-0" />
                    <span>Golden Treatment Planning Rule</span>
                  </div>
                  <p className="text-sm sm:text-base font-semibold text-white leading-relaxed">
                    {activeModule.content_data.treatment_planning_rule}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    handleSpeak(
                      `rule::${activeModule.id}`,
                      activeModule.content_data.treatment_planning_rule
                    )
                  }
                  aria-label="Listen to Golden Treatment Planning Rule"
                  aria-pressed={activeSpeechKey === `rule::${activeModule.id}`}
                  className={`btn-press min-h-[44px] min-w-[44px] shrink-0 flex items-center justify-center rounded-xl border transition-colors ${
                    activeSpeechKey === `rule::${activeModule.id}`
                      ? 'bg-[#F59E0B] border-[#FACC15] text-[#0F172A]'
                      : 'bg-[#1E293B] border-slate-700 text-[#FACC15] hover:border-[#F59E0B]'
                  }`}
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </article>
      )}
    </section>
  );
};
