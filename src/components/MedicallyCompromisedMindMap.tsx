import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Brain,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Droplets,
  Filter,
  Heart,
  Maximize2,
  Minimize2,
  Network,
  Pill,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Siren,
  Stethoscope,
  Volume2,
  Wind,
  X,
  ZoomIn,
  ZoomOut,
  type LucideIcon,
} from 'lucide-react';
import {
  FALLBACK_COMPROMISED_CONDITIONS,
  FALLBACK_MEDICAL_SYSTEMS,
  type BeforeImplantEvaluation,
  type CompromisedConditionRow,
  type ImplantCandidacyStatus,
  type LeafStatus,
  type MedicalSystemRow,
  type ProtocolBranchSet,
  type ProtocolLeafItem,
  type ProtocolTreeData,
  type ProtocolTreeWithSubtypes,
  type RiskLevel,
} from '../data/medicallyCompromisedFallback';
import { formatAnatomySpeechText } from '../lib/speech';
import { SUPABASE_ANON_KEY, SUPABASE_URL, supabase } from '../lib/supabase';

const BRANCH_META: Record<
  'A' | 'B' | 'C' | 'D' | 'E',
  { code: 'A' | 'B' | 'C' | 'D' | 'E'; title: string }
> = {
  A: { code: 'A', title: 'Antibiotics, Analgesics & Anesthesia' },
  B: { code: 'B', title: 'Bleeding & Blood Pressure' },
  C: { code: 'C', title: 'Chair Position & Consultation' },
  D: { code: 'D', title: 'Drugs & Devices' },
  E: { code: 'E', title: 'Equipment & Emergencies' },
};

const BRANCH_KEYS: Array<'A' | 'B' | 'C' | 'D' | 'E'> = ['A', 'B', 'C', 'D', 'E'];

/**
 * Strips any textbook box numbers, page numbers, or academic reference citations
 * so the clinical mind map remains 100% clean chairside guidance.
 */
function stripAcademicRefs(raw: string): string {
  return raw
    .replace(/\((?:Box|Table|Fig\.?|Figure|Chapter|Ch\.?|p\.?|pp\.?)\s*[^)]*\)/gi, '')
    .replace(/\[(?:Box|Table|Fig\.?|p\.?|pp\.?|\d+[,\s–-]*)*\d+\]/gi, '')
    .replace(/\b(?:see\s+)?(?:Box|Table|Figure)\s+\d+(?:[.-]\d+)?\b/gi, '')
    .replace(/\b(?:p\.|pp\.)\s*\d+(?:[–-]\d+)?\b/gi, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+([,.;:])/g, '$1')
    .trim();
}

function normalizeRiskLevel(raw: unknown): RiskLevel {
  const val = typeof raw === 'string' ? raw.trim().toLowerCase() : '';
  if (val === 'high' || val === 'severe' || val === 'critical') return 'high';
  if (val === 'low' || val === 'mild') return 'low';
  return 'moderate';
}

function normalizeLeafStatus(raw: unknown, text: string): LeafStatus {
  const val = typeof raw === 'string' ? raw.trim().toLowerCase() : '';
  if (val === 'critical' || val === 'high' || val === 'danger' || val === 'red') {
    return 'critical';
  }
  if (val === 'warning' || val === 'moderate' || val === 'caution' || val === 'amber') {
    return 'warning';
  }
  if (val === 'normal' || val === 'safe' || val === 'ok' || val === 'none') {
    return 'normal';
  }
  if (text.trim().toLowerCase() === 'no issues') return 'normal';
  return 'warning';
}

function parseStringArray(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => (typeof item === 'string' ? stripAcademicRefs(item) : ''))
    .filter(Boolean);
}

function parseBranchMap(raw: unknown): Record<string, ProtocolLeafItem> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const result: Record<string, ProtocolLeafItem> = {};
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    const cleanKey = stripAcademicRefs(key);
    if (!cleanKey) continue;
    if (typeof value === 'string') {
      const cleanText = stripAcademicRefs(value);
      result[cleanKey] = {
        status: normalizeLeafStatus(undefined, cleanText),
        text: cleanText || 'No issues',
      };
    } else if (value && typeof value === 'object') {
      const obj = value as Record<string, unknown>;
      const rawText = typeof obj.text === 'string' ? obj.text : String(obj.note ?? obj.detail ?? '');
      const cleanText = stripAcademicRefs(rawText) || 'No issues';
      result[cleanKey] = {
        status: normalizeLeafStatus(obj.status, cleanText),
        text: cleanText,
      };
    }
  }
  return result;
}

function parseBranchSet(raw: Record<string, unknown>): ProtocolBranchSet {
  return {
    P_Evaluation: parseStringArray(raw.P_Evaluation ?? raw.P ?? raw.p_evaluation),
    A: parseBranchMap(raw.A ?? raw.a),
    B: parseBranchMap(raw.B ?? raw.b),
    C: parseBranchMap(raw.C ?? raw.c),
    D: parseBranchMap(raw.D ?? raw.d),
    E: parseBranchMap(raw.E ?? raw.e),
    F_FollowUp: parseStringArray(raw.F_FollowUp ?? raw.F ?? raw.f_followup),
  };
}

function normalizeCandidacyStatus(raw: unknown): ImplantCandidacyStatus {
  const val = typeof raw === 'string' ? raw.trim().toLowerCase() : '';
  if (val === 'suitable' || val === 'safe' || val === 'ok' || val === 'eligible') {
    return 'suitable';
  }
  if (
    val === 'contraindicated' ||
    val === 'defer' ||
    val === 'unsafe' ||
    val === 'avoid' ||
    val === 'high_risk'
  ) {
    return 'contraindicated';
  }
  return 'conditional';
}

function parseBeforeImplant(raw: unknown): BeforeImplantEvaluation | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const obj = raw as Record<string, unknown>;
  const candidacy_status = normalizeCandidacyStatus(
    obj.candidacy_status ?? obj.candidacyStatus ?? obj.status
  );
  const rawLabel =
    typeof obj.status_label === 'string'
      ? obj.status_label
      : typeof obj.statusLabel === 'string'
        ? obj.statusLabel
        : '';
  const status_label = stripAcademicRefs(rawLabel);
  const requirements = parseStringArray(obj.requirements ?? obj.checklist ?? obj.items);

  if (!status_label && requirements.length === 0) return undefined;

  return {
    candidacy_status,
    status_label:
      status_label ||
      (candidacy_status === 'suitable'
        ? 'Suitable for Dental Implants'
        : candidacy_status === 'contraindicated'
          ? 'Contraindicated / Defer Elective Implants'
          : 'Conditional — Pre-Op Optimization Required'),
    requirements,
  };
}

function parseProtocolTree(rawTree: unknown, hasSubtypes: boolean): ProtocolTreeData {
  let parsed: unknown = rawTree;
  if (typeof rawTree === 'string') {
    try {
      parsed = JSON.parse(rawTree);
    } catch {
      parsed = {};
    }
  }

  const obj =
    parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : {};

  const before_implant = parseBeforeImplant(
    obj.before_implant ?? obj.beforeImplant ?? obj.BeforeImplant
  );

  if (
    hasSubtypes ||
    (obj.subtypes && typeof obj.subtypes === 'object' && !Array.isArray(obj.subtypes))
  ) {
    const rawSubtypes =
      obj.subtypes && typeof obj.subtypes === 'object'
        ? (obj.subtypes as Record<string, unknown>)
        : {};
    const subtypes: Record<string, ProtocolBranchSet> = {};
    for (const [subKey, subVal] of Object.entries(rawSubtypes)) {
      const cleanSubName = stripAcademicRefs(subKey);
      if (!cleanSubName || !subVal || typeof subVal !== 'object') continue;
      subtypes[cleanSubName] = parseBranchSet(subVal as Record<string, unknown>);
    }

    return {
      before_implant,
      P_Evaluation: parseStringArray(obj.P_Evaluation ?? obj.P ?? obj.p_evaluation),
      subtypes,
    };
  }

  const std = parseBranchSet(obj);
  return {
    before_implant,
    P_Evaluation: std.P_Evaluation ?? [],
    A: std.A ?? {},
    B: std.B ?? {},
    C: std.C ?? {},
    D: std.D ?? {},
    E: std.E ?? {},
    F_FollowUp: std.F_FollowUp ?? [],
  };
}

function resolveSystemIcon(iconName: string, slug: string): LucideIcon {
  const key = `${iconName} ${slug}`.toLowerCase();
  if (key.includes('heart') || key.includes('cardio')) return Heart;
  if (key.includes('droplet') || key.includes('blood') || key.includes('hemat')) return Droplets;
  if (key.includes('brain') || key.includes('neuro') || key.includes('psych')) return Brain;
  if (key.includes('activity') || key.includes('endocr') || key.includes('thyroid')) return Activity;
  if (key.includes('wind') || key.includes('lung') || key.includes('resp')) return Wind;
  if (key.includes('pill') || key.includes('hepat') || key.includes('liver') || key.includes('gi')) {
    return Pill;
  }
  if (key.includes('filter') || key.includes('renal') || key.includes('kidney')) return Filter;
  if (key.includes('shield') || key.includes('immuno') || key.includes('special')) {
    return ShieldAlert;
  }
  return Stethoscope;
}

function getRiskBadgeStyle(risk: RiskLevel) {
  switch (risk) {
    case 'high':
      return {
        label: 'High Risk',
        className: 'bg-[#FBB836] text-[#1D2733] border-[#FBB836]',
        dotClass: 'bg-[#1D2733]',
      };
    case 'low':
      return {
        label: 'Low Risk',
        className: 'bg-white text-[#1D2733] border-white',
        dotClass: 'bg-[#0A4366]',
      };
    case 'moderate':
    default:
      return {
        label: 'Moderate Risk',
        className: 'bg-[#1D2733] text-[#FBB836] border-[#FBB836]/70',
        dotClass: 'bg-[#FBB836]',
      };
  }
}

function getLeafStyle(status: LeafStatus) {
  switch (status) {
    case 'critical':
      return {
        cardClass: 'bg-white border-2 border-[#FBB836] text-[#1D2733]',
        badgeClass: 'bg-[#FBB836] text-[#1D2733]',
        iconClass: 'text-[#FBB836]',
        Icon: ShieldAlert,
      };
    case 'warning':
      return {
        cardClass: 'bg-white border border-white/30 text-[#1D2733]',
        badgeClass: 'bg-[#0A4366] text-white',
        iconClass: 'text-[#0A4366]',
        Icon: AlertTriangle,
      };
    case 'normal':
    default:
      return {
        cardClass: 'bg-white/95 border border-white/20 text-[#1D2733]/80',
        badgeClass: 'bg-[#1D2733]/10 text-[#1D2733]',
        iconClass: 'text-[#0A4366]/70',
        Icon: CheckCircle2,
      };
  }
}

function getBeforeImplantBadgeStyle(status: ImplantCandidacyStatus) {
  switch (status) {
    case 'suitable':
      return {
        badgeText: 'Suitable',
        badgeClass: 'bg-white text-[#0A4366] border-white',
        cardClass: 'border-white/15 bg-[#0A4366]',
        headerHoverClass: 'hover:bg-[#0A4366]/90',
        iconBoxClass: 'bg-white text-[#0A4366]',
        bulletDotClass: 'bg-[#0A4366]',
      };
    case 'contraindicated':
      return {
        badgeText: 'Contraindicated / Defer',
        badgeClass: 'bg-[#1D2733] text-[#FBB836] border-[#FBB836]',
        cardClass: 'border-[#FBB836]/60 bg-[#0A4366]',
        headerHoverClass: 'hover:bg-[#0A4366]/90',
        iconBoxClass: 'bg-[#FBB836] text-[#1D2733]',
        bulletDotClass: 'bg-[#FBB836]',
      };
    case 'conditional':
    default:
      return {
        badgeText: 'Conditional',
        badgeClass: 'bg-[#FBB836] text-[#1D2733] border-[#FBB836]',
        cardClass: 'border-white/15 bg-[#0A4366]',
        headerHoverClass: 'hover:bg-[#0A4366]/90',
        iconBoxClass: 'bg-[#FBB836] text-[#1D2733]',
        bulletDotClass: 'bg-[#FBB836]',
      };
  }
}

function isHiddenNormalLeaf(item: ProtocolLeafItem): boolean {
  return (
    item.status === 'normal' ||
    item.text.trim().toLowerCase() === 'no issues' ||
    item.text.trim().toLowerCase() === 'no issue'
  );
}

function isTreeWithSubtypes(
  tree: ProtocolTreeData
): tree is ProtocolTreeWithSubtypes {
  return 'subtypes' in tree && Boolean(tree.subtypes);
}

function highlightMatch(text: string, query: string): React.ReactNode {
  const q = query.trim();
  if (!q) return text;

  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped})`, 'gi');
  const parts = text.split(regex);
  const qLower = q.toLowerCase();

  return parts.map((part, idx) =>
    part.toLowerCase() === qLower ? (
      <mark
        key={idx}
        className="bg-[#FBB836] text-[#1D2733] px-1 rounded-xs font-bold"
      >
        {part}
      </mark>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
}

function branchSetMatchesQuery(branchSet: ProtocolBranchSet, q: string): boolean {
  if (!q) return true;
  if (branchSet.P_Evaluation?.some((line) => line.toLowerCase().includes(q))) return true;
  if (branchSet.F_FollowUp?.some((line) => line.toLowerCase().includes(q))) return true;
  for (const key of BRANCH_KEYS) {
    const map = branchSet[key];
    if (!map) continue;
    for (const [leafTitle, leaf] of Object.entries(map)) {
      if (
        leafTitle.toLowerCase().includes(q) ||
        leaf.text.toLowerCase().includes(q)
      ) {
        return true;
      }
    }
  }
  return false;
}

function beforeImplantMatchesQuery(
  beforeImplant: BeforeImplantEvaluation | undefined,
  q: string
): boolean {
  if (!beforeImplant || !q) return false;
  if (beforeImplant.status_label.toLowerCase().includes(q)) return true;
  if (beforeImplant.candidacy_status.toLowerCase().includes(q)) return true;
  if (beforeImplant.requirements.some((req) => req.toLowerCase().includes(q))) return true;
  return 'before implant'.includes(q);
}

function conditionMatchesQuery(condition: CompromisedConditionRow, q: string): boolean {
  if (!q) return true;
  if (condition.name.toLowerCase().includes(q)) return true;
  if (beforeImplantMatchesQuery(condition.protocol_tree.before_implant, q)) return true;

  if (isTreeWithSubtypes(condition.protocol_tree)) {
    if (condition.protocol_tree.P_Evaluation?.some((l) => l.toLowerCase().includes(q))) {
      return true;
    }
    for (const [subName, subSet] of Object.entries(condition.protocol_tree.subtypes)) {
      if (subName.toLowerCase().includes(q)) return true;
      if (branchSetMatchesQuery(subSet, q)) return true;
    }
    return false;
  }

  return branchSetMatchesQuery(condition.protocol_tree, q);
}

interface EmergencyEntry {
  sectionTitle?: string;
  items: Array<{ label: string; item: ProtocolLeafItem }>;
}

function extractEmergencyEntries(condition: CompromisedConditionRow): EmergencyEntry[] {
  const results: EmergencyEntry[] = [];

  if (isTreeWithSubtypes(condition.protocol_tree)) {
    for (const [subName, subSet] of Object.entries(condition.protocol_tree.subtypes)) {
      const eMap = subSet.E ?? {};
      const items = Object.entries(eMap).map(([label, item]) => ({ label, item }));
      if (items.length > 0) {
        results.push({ sectionTitle: subName, items });
      }
    }
  } else {
    const eMap = condition.protocol_tree.E ?? {};
    const items = Object.entries(eMap).map(([label, item]) => ({ label, item }));
    if (items.length > 0) {
      results.push({ items });
    }
  }

  return results;
}

async function fetchTableWithFallback(
  table: string,
  orderCol?: string
): Promise<Record<string, unknown>[] | null> {
  try {
    const baseQuery = supabase.from(table).select('*');
    const { data, error } = orderCol
      ? await baseQuery.order(orderCol, { ascending: true })
      : await baseQuery;

    if (!error && Array.isArray(data) && data.length > 0) {
      return data as Record<string, unknown>[];
    }

    if (error && !error.code && /failed to fetch|network/i.test(error.message || '')) {
      const orderParam = orderCol ? `&order=${encodeURIComponent(orderCol)}.asc` : '';
      const restUrl = `${SUPABASE_URL}/rest/v1/${table}?select=*${orderParam}`;
      const response = await fetch(restUrl, {
        method: 'GET',
        mode: 'cors',
        cache: 'no-store',
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
          Accept: 'application/json',
        },
      });
      if (response.ok) {
        const json = (await response.json()) as unknown;
        if (Array.isArray(json) && json.length > 0) {
          return json as Record<string, unknown>[];
        }
      }
    }
  } catch {
    // Silent fallback handled by caller
  }
  return null;
}

export const MedicallyCompromisedMindMap: React.FC = () => {
  const [systems, setSystems] = useState<MedicalSystemRow[]>(FALLBACK_MEDICAL_SYSTEMS);
  const [conditions, setConditions] = useState<CompromisedConditionRow[]>(
    FALLBACK_COMPROMISED_CONDITIONS
  );
  const [loading, setLoading] = useState<boolean>(true);

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [hideNoIssues, setHideNoIssues] = useState<boolean>(true);
  const [zoomLevel, setZoomLevel] = useState<number>(1);

  // Tree expansion state across Levels 1, 2, 3, and 4
  const [rootExpanded, setRootExpanded] = useState<boolean>(true);
  const [expandedSystems, setExpandedSystems] = useState<Record<string, boolean>>({
    [FALLBACK_MEDICAL_SYSTEMS[0].id]: true,
  });
  const [expandedConditions, setExpandedConditions] = useState<Record<string, boolean>>({});
  const [expandedBeforeImplant, setExpandedBeforeImplant] = useState<Record<string, boolean>>({});
  const [expandedSubtypes, setExpandedSubtypes] = useState<Record<string, boolean>>({});
  const [expandedBranches, setExpandedBranches] = useState<Record<string, boolean>>({});

  // Emergency modal & Speech synthesis state
  const [emergencyCondition, setEmergencyCondition] =
    useState<CompromisedConditionRow | null>(null);
  const [activeSpeechKey, setActiveSpeechKey] = useState<string | null>(null);
  const speechTokenRef = useRef<number>(0);

  const loadClinicalTree = useCallback(async () => {
    setLoading(true);
    try {
      const [sysRaw, condRaw] = await Promise.all([
        fetchTableWithFallback('medical_systems', 'display_order'),
        fetchTableWithFallback('compromised_conditions'),
      ]);

      if (sysRaw && condRaw) {
        const normalizedSystems: MedicalSystemRow[] = sysRaw
          .map((row, idx) => ({
            id: String(row.id ?? `sys-${idx}`),
            slug: String(row.slug ?? `sys-${idx}`),
            name: stripAcademicRefs(String(row.name ?? `System ${idx + 1}`)),
            icon_name: String(row.icon_name ?? 'Stethoscope'),
            display_order: Number(row.display_order ?? idx + 1),
          }))
          .sort((a, b) => a.display_order - b.display_order);

        const normalizedConditions: CompromisedConditionRow[] = condRaw.map((row, idx) => {
          const hasSubtypes = Boolean(row.has_subtypes);
          return {
            id: String(row.id ?? `cond-${idx}`),
            system_id: String(row.system_id ?? ''),
            slug: String(row.slug ?? `cond-${idx}`),
            name: stripAcademicRefs(String(row.name ?? `Condition ${idx + 1}`)),
            risk_level: normalizeRiskLevel(row.risk_level),
            has_subtypes: hasSubtypes,
            protocol_tree: parseProtocolTree(row.protocol_tree, hasSubtypes),
          };
        });

        setSystems(normalizedSystems);
        setConditions(normalizedConditions);
        if (normalizedSystems.length > 0) {
          setExpandedSystems((prev) => {
            const hasAny = normalizedSystems.some((s) => prev[s.id]);
            return hasAny ? prev : { [normalizedSystems[0].id]: true };
          });
        }
        return;
      }

      // Seamless built-in fallback
      setSystems(FALLBACK_MEDICAL_SYSTEMS);
      setConditions(FALLBACK_COMPROMISED_CONDITIONS);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadClinicalTree();
  }, [loadClinicalTree]);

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

  useEffect(() => {
    if (!emergencyCondition) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setEmergencyCondition(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [emergencyCondition]);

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

        if (enUsVoice) utterance.voice = enUsVoice;

        utterance.onend = () => {
          if (speechTokenRef.current === token) setActiveSpeechKey(null);
        };
        utterance.onerror = () => {
          if (speechTokenRef.current === token) setActiveSpeechKey(null);
        };

        setActiveSpeechKey(speechKey);
        synth.speak(utterance);
      } catch {
        setActiveSpeechKey(null);
      }
    },
    [activeSpeechKey]
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const isSearching = normalizedQuery.length > 0;

  const conditionsBySystem = useMemo(() => {
    const map: Record<string, CompromisedConditionRow[]> = {};
    for (const sys of systems) {
      map[sys.id] = [];
    }
    for (const cond of conditions) {
      if (!map[cond.system_id]) {
        map[cond.system_id] = [];
      }
      map[cond.system_id].push(cond);
    }
    return map;
  }, [systems, conditions]);

  const visibleSystems = useMemo(() => {
    return systems
      .map((sys) => {
        const sysConditions = conditionsBySystem[sys.id] ?? [];
        const sysNameMatch = isSearching && sys.name.toLowerCase().includes(normalizedQuery);

        const matchingConditions = isSearching
          ? sysNameMatch
            ? sysConditions
            : sysConditions.filter((c) => conditionMatchesQuery(c, normalizedQuery))
          : sysConditions;

        return {
          system: sys,
          conditions: matchingConditions,
        };
      })
      .filter((entry) => (!isSearching ? true : entry.conditions.length > 0));
  }, [systems, conditionsBySystem, isSearching, normalizedQuery]);

  const toggleSystem = (systemId: string) => {
    setExpandedSystems((prev) => ({ ...prev, [systemId]: !prev[systemId] }));
  };

  const toggleCondition = (conditionId: string) => {
    setExpandedConditions((prev) => ({ ...prev, [conditionId]: !prev[conditionId] }));
  };

  const toggleBeforeImplant = (conditionId: string) => {
    setExpandedBeforeImplant((prev) => ({ ...prev, [conditionId]: !prev[conditionId] }));
  };

  const toggleSubtype = (subtypeKey: string) => {
    setExpandedSubtypes((prev) => ({ ...prev, [subtypeKey]: !prev[subtypeKey] }));
  };

  const toggleBranch = (branchKey: string) => {
    setExpandedBranches((prev) => ({ ...prev, [branchKey]: !prev[branchKey] }));
  };

  const expandAllSystemsAndConditions = () => {
    setRootExpanded(true);
    const sysMap: Record<string, boolean> = {};
    const condMap: Record<string, boolean> = {};
    systems.forEach((s) => {
      sysMap[s.id] = true;
    });
    conditions.forEach((c) => {
      condMap[c.id] = true;
    });
    setExpandedSystems(sysMap);
    setExpandedConditions(condMap);
  };

  const collapseAll = () => {
    setExpandedSystems({});
    setExpandedConditions({});
    setExpandedBeforeImplant({});
    setExpandedSubtypes({});
    setExpandedBranches({});
  };

  const renderProtocolBranches = (
    scopeKey: string,
    branchSet: ProtocolBranchSet,
    parentEvaluation?: string[]
  ) => {
    const pItems =
      branchSet.P_Evaluation && branchSet.P_Evaluation.length > 0
        ? branchSet.P_Evaluation
        : parentEvaluation ?? [];
    const fItems = branchSet.F_FollowUp ?? [];

    return (
      <div className="relative pl-2 ml-1 md:pl-6 md:ml-3 border-l-2 border-white/20 space-y-3 pt-1">
        {/* P — Evaluation & Risk (High-Contrast White Callout) */}
        {pItems.length > 0 && (
          <div className="relative">
            <span
              aria-hidden="true"
              className="absolute -left-2 md:-left-6 top-5 w-2 md:w-6 h-0.5 bg-white/25"
            />
            <div className="w-full min-w-0 rounded-2xl bg-white border border-white/20 p-4 text-[#1D2733] space-y-2.5 shadow-sm">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5 min-w-0 flex-1">
                  <span className="w-6 h-6 rounded-lg bg-[#0A4366] text-[#FBB836] font-mono-num text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                    P
                  </span>
                  <h5 className="text-sm font-bold text-[#1D2733] whitespace-normal break-words leading-snug">
                    Pre-Op Evaluation &amp; Risk Screening
                  </h5>
                </div>
                <button
                  type="button"
                  onClick={() => handleSpeak(`${scopeKey}::P`, pItems.join('. '))}
                  aria-label="Listen to P Evaluation steps"
                  className={`btn-press min-h-[36px] min-w-[36px] shrink-0 flex items-center justify-center rounded-lg border transition-colors ${
                    activeSpeechKey === `${scopeKey}::P`
                      ? 'bg-[#FBB836] border-[#FBB836] text-[#1D2733]'
                      : 'bg-[#0A4366] border-[#0A4366] text-[#FBB836] hover:bg-[#1D2733]'
                  }`}
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
              <ul className="space-y-1.5 text-sm text-[#1D2733]/85 leading-relaxed whitespace-normal list-disc pl-4">
                {pItems.map((line, idx) => (
                  <li key={idx} className="break-words">
                    {highlightMatch(line, searchQuery)}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* A, B, C, D, E Expandable Protocol Branches */}
        <div className="space-y-2.5">
          {BRANCH_KEYS.map((letter) => {
            const rawMap = branchSet[letter] ?? {};
            const allEntries = Object.entries(rawMap);
            if (allEntries.length === 0) return null;

            const actionableEntries = allEntries.filter(([, item]) => !isHiddenNormalLeaf(item));

            const visibleEntries = allEntries.filter(([leafLabel, item]) => {
              const matchesSearch =
                isSearching &&
                (leafLabel.toLowerCase().includes(normalizedQuery) ||
                  item.text.toLowerCase().includes(normalizedQuery));
              if (matchesSearch) return true;
              if (hideNoIssues && isHiddenNormalLeaf(item)) return false;
              return true;
            });

            const branchHasSearchMatch =
              isSearching &&
              allEntries.some(
                ([leafLabel, item]) =>
                  leafLabel.toLowerCase().includes(normalizedQuery) ||
                  item.text.toLowerCase().includes(normalizedQuery)
              );

            const branchId = `${scopeKey}::${letter}`;
            const hasCritical = actionableEntries.some(([, i]) => i.status === 'critical');
            const hasWarning = actionableEntries.some(([, i]) => i.status === 'warning');
            const isExpanded = branchHasSearchMatch
              ? true
              : expandedBranches[branchId] ?? (hasCritical || hasWarning);

            const meta = BRANCH_META[letter];

            return (
              <div key={branchId} className="relative">
                <span
                  aria-hidden="true"
                  className="absolute -left-2 md:-left-6 top-5 w-2 md:w-6 h-0.5 bg-white/25"
                />

                <div className="w-full min-w-0 rounded-2xl bg-[#0A4366] border border-white/15 overflow-hidden shadow-xs">
                  <button
                    type="button"
                    onClick={() => toggleBranch(branchId)}
                    aria-expanded={isExpanded}
                    className="w-full min-h-[48px] px-4 py-3 flex items-start sm:items-center justify-between gap-2 text-left hover:bg-white/5 transition-colors"
                  >
                    <div className="flex items-start sm:items-center gap-2.5 min-w-0 flex-1">
                      {isExpanded ? (
                        <ChevronDown className="w-4 h-4 text-[#FBB836] shrink-0 mt-1 sm:mt-0" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-white/70 shrink-0 mt-1 sm:mt-0" />
                      )}
                      <span
                        className={`w-6 h-6 rounded-lg font-mono-num text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5 sm:mt-0 ${
                          hasCritical || hasWarning
                            ? 'bg-[#FBB836] text-[#1D2733]'
                            : 'bg-[#1D2733] text-white/80 border border-white/15'
                        }`}
                      >
                        {meta.code}
                      </span>
                      <span className="text-xs sm:text-sm font-bold text-white whitespace-normal break-words leading-snug">
                        {meta.title}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 pt-0.5 sm:pt-0">
                      {actionableEntries.length > 0 ? (
                        <span className="px-2.5 py-0.5 rounded-full bg-[#FBB836] text-[#1D2733] font-mono-num text-[11px] font-bold whitespace-nowrap">
                          {actionableEntries.length}{' '}
                          {actionableEntries.length === 1 ? 'Alert' : 'Alerts'}
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full bg-[#1D2733] border border-white/15 text-white/75 text-[11px] font-medium whitespace-nowrap">
                          No issues
                        </span>
                      )}
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="border-t border-white/15 bg-[#1D2733] p-3 sm:p-4 space-y-2.5">
                      {visibleEntries.length === 0 ? (
                        <p className="text-xs text-white/75 italic px-1 py-1">
                          No modifications required (normal findings hidden).
                        </p>
                      ) : (
                        <div className="relative pl-2 md:pl-4 border-l-2 border-white/20 space-y-2.5">
                          {visibleEntries.map(([leafLabel, item]) => {
                            const leafStyle = getLeafStyle(item.status);
                            const LeafIcon = leafStyle.Icon;
                            const speechKey = `${branchId}::${leafLabel}`;
                            const isSpeakingThis = activeSpeechKey === speechKey;

                            return (
                              <div key={leafLabel} className="relative w-full min-w-0">
                                <span
                                  aria-hidden="true"
                                  className="absolute -left-2 md:-left-4 top-5 w-2 md:w-4 h-0.5 bg-white/20"
                                />
                                <div
                                  className={`w-full min-w-0 rounded-xl p-4 space-y-2 ${leafStyle.cardClass}`}
                                >
                                  <div className="flex items-start justify-between gap-2 min-w-0">
                                    <div className="flex items-start gap-2 min-w-0 flex-1">
                                      <LeafIcon
                                        className={`w-4 h-4 shrink-0 mt-0.5 ${leafStyle.iconClass}`}
                                      />
                                      <div className="flex flex-wrap items-center gap-1.5 min-w-0 flex-1">
                                        <span className="text-sm font-bold text-[#1D2733] whitespace-normal break-words leading-snug">
                                          {highlightMatch(leafLabel, searchQuery)}
                                        </span>
                                        <span
                                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase shrink-0 ${leafStyle.badgeClass}`}
                                        >
                                          {item.status}
                                        </span>
                                      </div>
                                    </div>

                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleSpeak(speechKey, `${leafLabel}. ${item.text}`)
                                      }
                                      aria-label={`Listen to ${leafLabel}`}
                                      className={`btn-press min-h-[36px] min-w-[36px] shrink-0 flex items-center justify-center rounded-lg border transition-colors ${
                                        isSpeakingThis
                                          ? 'bg-[#FBB836] border-[#FBB836] text-[#1D2733]'
                                          : 'bg-[#0A4366] border-[#0A4366] text-[#FBB836] hover:bg-[#1D2733]'
                                      }`}
                                    >
                                      <Volume2 className="w-4 h-4" />
                                    </button>
                                  </div>

                                  <p className="w-full min-w-0 text-sm text-[#1D2733]/85 leading-relaxed whitespace-normal break-words">
                                    {highlightMatch(item.text, searchQuery)}
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* F — Follow-Up (High-Contrast White Callout) */}
        {fItems.length > 0 && (
          <div className="relative">
            <span
              aria-hidden="true"
              className="absolute -left-2 md:-left-6 top-5 w-2 md:w-6 h-0.5 bg-white/25"
            />
            <div className="w-full min-w-0 rounded-2xl bg-white border border-white/20 p-4 text-[#1D2733] space-y-2.5 shadow-sm">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5 min-w-0 flex-1">
                  <span className="w-6 h-6 rounded-lg bg-[#0A4366] text-[#FBB836] font-mono-num text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                    F
                  </span>
                  <h5 className="text-sm font-bold text-[#1D2733] whitespace-normal break-words leading-snug">
                    Post-Op Follow-Up &amp; Maintenance
                  </h5>
                </div>
                <button
                  type="button"
                  onClick={() => handleSpeak(`${scopeKey}::F`, fItems.join('. '))}
                  aria-label="Listen to F Follow-up steps"
                  className={`btn-press min-h-[36px] min-w-[36px] shrink-0 flex items-center justify-center rounded-lg border transition-colors ${
                    activeSpeechKey === `${scopeKey}::F`
                      ? 'bg-[#FBB836] border-[#FBB836] text-[#1D2733]'
                      : 'bg-[#0A4366] border-[#0A4366] text-[#FBB836] hover:bg-[#1D2733]'
                  }`}
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
              <ul className="space-y-1.5 text-sm text-[#1D2733]/85 leading-relaxed whitespace-normal list-disc pl-4">
                {fItems.map((line, idx) => (
                  <li key={idx} className="break-words">
                    {highlightMatch(line, searchQuery)}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <section
      dir="ltr"
      className="w-full max-w-7xl mx-auto space-y-4 sm:space-y-5 overflow-x-hidden text-left pb-4"
    >
      {/* Top Clinical Toolbar: Title, Search Bar, Hide 'No issues' Toggle, Zoom & Tree Controls */}
      <div className="bg-[#0A4366] border border-white/15 rounded-2xl p-4 sm:p-5 space-y-4 shadow-md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-white/80">
              <span className="font-mono-num font-bold text-[#FBB836]">Stage 2</span>
              <span aria-hidden="true" className="text-white/40">
                ·
              </span>
              <span>Medically Compromised Patients</span>
            </div>
            <h1 className="text-lg sm:text-xl font-bold text-white leading-snug">
              Interactive Clinical Mind Map Tree
            </h1>
            <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
              Expand organ systems, conditions, subtypes, and P-A-B-C-D-E-F chairside modifications before implant surgery.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {/* Hide 'No issues' Toggle Switch (ON by default) */}
            <button
              type="button"
              role="switch"
              aria-checked={hideNoIssues}
              onClick={() => setHideNoIssues((prev) => !prev)}
              className={`btn-press min-h-[44px] px-3.5 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-2.5 transition-colors ${
                hideNoIssues
                  ? 'bg-[#FBB836] border-[#FBB836] text-[#1D2733]'
                  : 'bg-[#1D2733] border-white/15 text-white/80 hover:border-[#FBB836]'
              }`}
            >
              <span>Hide &quot;No issues&quot;</span>
              <span
                className={`w-9 h-5 rounded-full p-0.5 flex items-center transition-colors ${
                  hideNoIssues ? 'bg-[#1D2733] justify-end' : 'bg-[#0A4366] justify-start'
                }`}
              >
                <span
                  className={`w-4 h-4 rounded-full transition-colors ${
                    hideNoIssues ? 'bg-[#FBB836]' : 'bg-white'
                  }`}
                />
              </span>
            </button>

            <button
              type="button"
              onClick={() => void loadClinicalTree()}
              aria-label="Refresh medical protocols"
              className="btn-press min-h-[44px] px-3.5 py-2 rounded-xl bg-[#1D2733] border border-white/15 hover:border-[#FBB836] text-xs font-semibold text-white inline-flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-[#FBB836] ${loading ? 'animate-spin' : ''}`} />
              <span>Sync</span>
            </button>
          </div>
        </div>

        {/* Instant Drug & Condition Deep Search Bar + Tree Zoom/Expand Controls */}
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1 min-w-0">
            <Search
              className="w-4 h-4 text-[#FBB836] pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder='Instant Drug & Condition Search (e.g., "epinephrine", "INR", "NSAIDs", "thyroid")...'
              aria-label="Search conditions, drugs, or clinical modifications"
              className="w-full min-h-[44px] pl-10 pr-10 py-2.5 rounded-xl bg-[#1D2733] border border-white/15 focus:border-[#FBB836] focus:outline-none text-sm text-white placeholder:text-white/55"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-white/60 hover:text-white absolute right-1.5 top-1/2 -translate-y-1/2"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Zoom & Tree Expansion Toolbar */}
          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={expandAllSystemsAndConditions}
              className="btn-press min-h-[44px] px-3 rounded-xl bg-[#1D2733] border border-white/15 hover:border-[#FBB836] text-xs font-semibold text-white inline-flex items-center gap-1.5"
              title="Expand all systems and conditions"
            >
              <Maximize2 className="w-3.5 h-3.5 text-[#FBB836]" />
              <span>Expand All</span>
            </button>

            <button
              type="button"
              onClick={collapseAll}
              className="btn-press min-h-[44px] px-3 rounded-xl bg-[#1D2733] border border-white/15 hover:border-[#FBB836] text-xs font-semibold text-white inline-flex items-center gap-1.5"
              title="Collapse branches"
            >
              <Minimize2 className="w-3.5 h-3.5 text-white/75" />
              <span>Collapse</span>
            </button>

            <div className="inline-flex items-center rounded-xl bg-[#1D2733] border border-white/15 p-1">
              <button
                type="button"
                onClick={() => setZoomLevel((z) => Math.max(0.8, Number((z - 0.1).toFixed(2))))}
                aria-label="Zoom out mind map"
                className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-white/80 hover:text-white hover:bg-[#0A4366]"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="px-2 font-mono-num text-xs font-bold text-white tabular-nums">
                {Math.round(zoomLevel * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoomLevel((z) => Math.min(1.2, Number((z + 0.1).toFixed(2))))}
                aria-label="Zoom in mind map"
                className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-white/80 hover:text-white hover:bg-[#0A4366]"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              {zoomLevel !== 1 && (
                <button
                  type="button"
                  onClick={() => setZoomLevel(1)}
                  aria-label="Reset zoom"
                  className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-[#FBB836] hover:bg-[#0A4366]"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mind Map Tree Viewport */}
      <div className="w-full max-w-full bg-[#1D2733] border border-white/15 rounded-2xl p-3 sm:p-5 md:p-6 overflow-x-hidden shadow-md">
        {loading ? (
          <div className="space-y-3 py-4" aria-busy="true">
            <div className="h-14 w-72 max-w-full rounded-2xl bg-[#0A4366]" />
            <div className="pl-3 md:pl-8 space-y-2.5">
              <div className="h-12 w-64 max-w-full rounded-xl bg-[#0A4366]/70" />
              <div className="h-12 w-64 max-w-full rounded-xl bg-[#0A4366]/70" />
              <div className="h-12 w-64 max-w-full rounded-xl bg-[#0A4366]/70" />
            </div>
          </div>
        ) : visibleSystems.length === 0 ? (
          <div className="py-10 text-center space-y-3">
            <p className="text-sm font-semibold text-white">
              No medical systems, drugs, or clinical modifications matched &quot;{searchQuery}&quot;.
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="btn-press min-h-[44px] px-4 py-2 rounded-xl bg-[#FBB836] text-[#1D2733] text-xs font-bold inline-flex items-center gap-1.5"
            >
              <X className="w-4 h-4" />
              <span>Reset Search</span>
            </button>
          </div>
        ) : (
          <div
            className="w-full max-w-full min-w-0 transition-transform origin-top-left"
            style={{
              transform: zoomLevel !== 1 ? `scale(${zoomLevel})` : undefined,
              width: zoomLevel < 1 ? `${Math.round((1 / zoomLevel) * 100)}%` : '100%',
            }}
          >
            {/* LEVEL 0 — Root Node */}
            <div className="w-full max-w-full space-y-4">
              <button
                type="button"
                onClick={() => setRootExpanded((prev) => !prev)}
                aria-expanded={rootExpanded}
                className="btn-press w-full max-w-full sm:w-auto min-h-[56px] px-4 sm:px-5 py-3.5 rounded-2xl bg-[#0A4366] border-2 border-[#FBB836] text-white shadow-lg flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-left"
              >
                <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
                  <span className="w-10 h-10 rounded-xl bg-[#1D2733] border border-white/15 flex items-center justify-center shrink-0">
                    <Network className="w-5 h-5 text-[#FBB836]" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-mono-num font-bold uppercase tracking-wider text-[#FBB836]">
                      Stage 2 Root Node
                    </div>
                    <div className="text-base sm:text-lg font-bold text-white leading-tight whitespace-normal break-words">
                      Medically Compromised Patients
                    </div>
                    <div className="text-xs font-medium text-white/80 mt-0.5 whitespace-normal break-words">
                      Every dentist must know
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-2.5 w-full sm:w-auto shrink-0 pt-0.5 sm:pt-0">
                  <span className="px-2.5 py-1 rounded-lg bg-[#FBB836] font-mono-num text-xs font-bold text-[#1D2733] whitespace-normal">
                    {systems.length} Systems · {conditions.length} Conditions
                  </span>
                  {rootExpanded ? (
                    <ChevronDown className="w-5 h-5 text-[#FBB836] shrink-0" />
                  ) : (
                    <ChevronRight className="w-5 h-5 text-[#FBB836] shrink-0" />
                  )}
                </div>
              </button>

              {/* LEVEL 1 — System Category Branches */}
              {(rootExpanded || isSearching) && (
                <div className="relative max-w-full pl-2 ml-1.5 md:pl-7 md:ml-5 border-l-2 border-[#FBB836]/45 space-y-3.5 md:space-y-4">
                  {visibleSystems.map(({ system, conditions: sysConditions }) => {
                    const SysIcon = resolveSystemIcon(system.icon_name, system.slug);
                    const isSysExpanded = isSearching
                      ? true
                      : Boolean(expandedSystems[system.id]);

                    return (
                      <div key={system.id} className="relative max-w-full min-w-0">
                        {/* Orthogonal Connector Arm */}
                        <span
                          aria-hidden="true"
                          className="absolute -left-2 md:-left-7 top-6 w-2 md:w-7 h-0.5 bg-[#FBB836]/55"
                        />

                        <div className="w-full max-w-full space-y-3 min-w-0">
                          {/* System Node Card */}
                          <button
                            type="button"
                            onClick={() => toggleSystem(system.id)}
                            aria-expanded={isSysExpanded}
                            className={`btn-press w-full max-w-full md:min-w-[340px] md:w-auto min-h-[54px] px-4 py-3 rounded-2xl border text-left flex items-center justify-between gap-3 transition-colors ${
                              isSysExpanded
                                ? 'bg-[#0A4366] border-[#FBB836] text-white shadow-md'
                                : 'bg-[#0A4366]/85 border-white/15 text-white hover:border-[#FBB836]/75'
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0 flex-1">
                              <span
                                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                                  isSysExpanded
                                    ? 'bg-[#FBB836] text-[#1D2733]'
                                    : 'bg-[#1D2733] text-[#FBB836] border border-white/15'
                                }`}
                              >
                                <SysIcon className="w-4 h-4" />
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="text-[10px] font-mono-num uppercase tracking-wider text-[#FBB836] font-bold">
                                  System {String(system.display_order).padStart(2, '0')}
                                </div>
                                <div className="text-sm sm:text-base font-bold text-white whitespace-normal break-words leading-snug">
                                  {highlightMatch(system.name, searchQuery)}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <span className="px-2 py-0.5 rounded-md bg-[#1D2733] border border-white/15 font-mono-num text-xs font-bold text-white">
                                {sysConditions.length}
                              </span>
                              {isSysExpanded ? (
                                <ChevronDown className="w-4 h-4 text-[#FBB836]" />
                              ) : (
                                <ChevronRight className="w-4 h-4 text-white/70" />
                              )}
                            </div>
                          </button>

                          {/* LEVEL 2 — Condition Nodes */}
                          {isSysExpanded && (
                            <div className="relative max-w-full pl-2 ml-1.5 md:pl-6 md:ml-4 border-l-2 border-white/20 space-y-3">
                              {sysConditions.map((condition) => {
                                const riskStyle = getRiskBadgeStyle(condition.risk_level);
                                const isCondExpanded = isSearching
                                  ? true
                                  : Boolean(expandedConditions[condition.id]);

                                const emergencyList = extractEmergencyEntries(condition);

                                return (
                                  <div key={condition.id} className="relative max-w-full min-w-0">
                                    <span
                                      aria-hidden="true"
                                      className="absolute -left-2 md:-left-6 top-6 w-2 md:w-6 h-0.5 bg-white/20"
                                    />

                                    <div className="w-full max-w-full min-w-0 rounded-2xl bg-[#0A4366] border border-white/15 shadow-sm overflow-hidden text-white">
                                      {/* Condition Header Row (with Emergency Protocol (E) Quick-Action Button when expanded) */}
                                      <div className="w-full max-w-full p-4 sm:p-5 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between bg-[#0A4366]">
                                        <button
                                          type="button"
                                          onClick={() => toggleCondition(condition.id)}
                                          aria-expanded={isCondExpanded}
                                          className="w-full sm:flex-1 min-w-0 min-h-[44px] flex items-start sm:items-center gap-2.5 text-left focus:outline-none"
                                        >
                                          {isCondExpanded ? (
                                            <ChevronDown className="w-5 h-5 text-[#FBB836] shrink-0 mt-0.5 sm:mt-0" />
                                          ) : (
                                            <ChevronRight className="w-5 h-5 text-white/75 shrink-0 mt-0.5 sm:mt-0" />
                                          )}

                                          <div className="space-y-1 min-w-0 flex-1">
                                            <div className="flex flex-wrap items-center gap-2 min-w-0">
                                              <h3 className="text-sm sm:text-base font-bold text-white whitespace-normal break-words leading-snug">
                                                {highlightMatch(condition.name, searchQuery)}
                                              </h3>
                                              <span
                                                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11px] font-bold shrink-0 ${riskStyle.className}`}
                                              >
                                                <span
                                                  className={`w-1.5 h-1.5 rounded-full ${riskStyle.dotClass}`}
                                                />
                                                <span>{riskStyle.label}</span>
                                              </span>
                                            </div>
                                          </div>
                                        </button>

                                        {isCondExpanded && emergencyList.length > 0 && (
                                          <button
                                            type="button"
                                            onClick={() => setEmergencyCondition(condition)}
                                            className="btn-press w-full sm:w-auto justify-center min-h-[44px] px-4 py-2 rounded-xl bg-[#FBB836] hover:bg-[#FBB836]/90 text-[#1D2733] text-xs font-extrabold inline-flex items-center gap-2 shadow-sm whitespace-nowrap shrink-0"
                                          >
                                            <Siren className="w-4 h-4 shrink-0" />
                                            <span>Emergency Protocol (E)</span>
                                          </button>
                                        )}
                                      </div>

                                      {/* LEVEL 3 (Conditional Subtypes) OR LEVEL 4 (P-A-B-C-D-E-F Branches) */}
                                      {isCondExpanded && (
                                        <div className="w-full max-w-full border-t border-white/15 p-3 sm:p-5 bg-[#1D2733] space-y-3.5 overflow-x-hidden">
                                          {/* Before Implant (Pre-Implant Evaluation) Collapsible Accordion Card */}
                                          {condition.protocol_tree.before_implant &&
                                            (() => {
                                              const beforeImplant =
                                                condition.protocol_tree.before_implant;
                                              const biStyle = getBeforeImplantBadgeStyle(
                                                beforeImplant.candidacy_status
                                              );
                                              const biMatches =
                                                isSearching &&
                                                beforeImplantMatchesQuery(
                                                  beforeImplant,
                                                  normalizedQuery
                                                );
                                              const isBiExpanded = biMatches
                                                ? true
                                                : Boolean(expandedBeforeImplant[condition.id]);

                                              return (
                                                <div
                                                  className={`w-full min-w-0 rounded-2xl border overflow-hidden shadow-xs ${biStyle.cardClass}`}
                                                >
                                                  <button
                                                    type="button"
                                                    onClick={() =>
                                                      toggleBeforeImplant(condition.id)
                                                    }
                                                    aria-expanded={isBiExpanded}
                                                    className={`w-full min-h-[48px] px-4 py-3 flex items-start sm:items-center justify-between gap-2 text-left transition-colors ${biStyle.headerHoverClass}`}
                                                  >
                                                    <div className="flex items-start sm:items-center gap-2.5 min-w-0 flex-1">
                                                      {isBiExpanded ? (
                                                        <ChevronDown className="w-4 h-4 text-[#FBB836] shrink-0 mt-1 sm:mt-0" />
                                                      ) : (
                                                        <ChevronRight className="w-4 h-4 text-white/75 shrink-0 mt-1 sm:mt-0" />
                                                      )}
                                                      <span
                                                        className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 sm:mt-0 ${biStyle.iconBoxClass}`}
                                                      >
                                                        <ShieldCheck className="w-4 h-4" />
                                                      </span>
                                                      <div className="flex flex-wrap items-center gap-2 min-w-0 flex-1">
                                                        <span className="text-sm font-bold text-white whitespace-normal break-words leading-snug">
                                                          Before Implant
                                                        </span>
                                                        <span
                                                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-[11px] font-bold shrink-0 ${biStyle.badgeClass}`}
                                                        >
                                                          {biStyle.badgeText}
                                                        </span>
                                                      </div>
                                                    </div>
                                                  </button>

                                                  {isBiExpanded && (
                                                    <div className="border-t border-white/15 bg-white p-4 space-y-2.5">
                                                      <div className="flex items-start justify-between gap-2">
                                                        <h4 className="text-sm font-bold text-[#1D2733] whitespace-normal break-words leading-snug flex-1 min-w-0">
                                                          {highlightMatch(
                                                            beforeImplant.status_label,
                                                            searchQuery
                                                          )}
                                                        </h4>
                                                        <button
                                                          type="button"
                                                          onClick={() =>
                                                            handleSpeak(
                                                              `${condition.id}::before_implant`,
                                                              `Before Implant. ${beforeImplant.status_label}. ${beforeImplant.requirements.join('. ')}`
                                                            )
                                                          }
                                                          aria-label="Listen to Before Implant evaluation"
                                                          className={`btn-press min-h-[36px] min-w-[36px] shrink-0 flex items-center justify-center rounded-lg border transition-colors ${
                                                            activeSpeechKey ===
                                                            `${condition.id}::before_implant`
                                                              ? 'bg-[#FBB836] border-[#FBB836] text-[#1D2733]'
                                                              : 'bg-[#0A4366] border-[#0A4366] text-[#FBB836] hover:bg-[#1D2733]'
                                                          }`}
                                                        >
                                                          <Volume2 className="w-4 h-4" />
                                                        </button>
                                                      </div>

                                                      {beforeImplant.requirements.length > 0 && (
                                                        <ul className="space-y-2 text-sm text-[#1D2733]/85 leading-relaxed whitespace-normal">
                                                          {beforeImplant.requirements.map(
                                                            (req, rIdx) => (
                                                              <li
                                                                key={rIdx}
                                                                className="flex items-start gap-2.5 min-w-0"
                                                              >
                                                                <span
                                                                  aria-hidden="true"
                                                                  className={`w-1.5 h-1.5 rounded-full shrink-0 mt-2 ${biStyle.bulletDotClass}`}
                                                                />
                                                                <span className="flex-1 min-w-0 break-words">
                                                                  {highlightMatch(
                                                                    req,
                                                                    searchQuery
                                                                  )}
                                                                </span>
                                                              </li>
                                                            )
                                                          )}
                                                        </ul>
                                                      )}
                                                    </div>
                                                  )}
                                                </div>
                                              );
                                            })()}

                                          {isTreeWithSubtypes(condition.protocol_tree) ? (
                                            <div className="space-y-3">
                                              {/* Optional Condition-Level P_Evaluation shared across subtypes */}
                                              {condition.protocol_tree.P_Evaluation &&
                                                condition.protocol_tree.P_Evaluation.length > 0 && (
                                                  <div className="w-full min-w-0 rounded-2xl bg-white border border-white/20 p-4 space-y-2">
                                                    <div className="flex items-start gap-2.5">
                                                      <span className="w-6 h-6 rounded-lg bg-[#0A4366] text-[#FBB836] font-mono-num text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                                                        P
                                                      </span>
                                                      <h4 className="text-sm font-bold text-[#1D2733] whitespace-normal break-words leading-snug">
                                                        General Evaluation Before Subtype Triage
                                                      </h4>
                                                    </div>
                                                    <ul className="space-y-1.5 text-sm text-[#1D2733]/85 leading-relaxed whitespace-normal list-disc pl-4">
                                                      {condition.protocol_tree.P_Evaluation.map(
                                                        (line, idx) => (
                                                          <li key={idx} className="break-words">
                                                            {highlightMatch(line, searchQuery)}
                                                          </li>
                                                        )
                                                      )}
                                                    </ul>
                                                  </div>
                                                )}

                                              {/* Subtype Branches (Level 3) */}
                                              <div className="relative max-w-full pl-2 ml-1 md:pl-6 md:ml-2 border-l-2 border-[#FBB836]/55 space-y-3">
                                                {Object.entries(condition.protocol_tree.subtypes).map(
                                                  ([subtypeName, subtypeBranchSet], sIdx) => {
                                                    const subtypeKey = `${condition.id}::sub::${subtypeName}`;
                                                    const subMatches =
                                                      isSearching &&
                                                      (subtypeName
                                                        .toLowerCase()
                                                        .includes(normalizedQuery) ||
                                                        branchSetMatchesQuery(
                                                          subtypeBranchSet,
                                                          normalizedQuery
                                                        ));
                                                    const isSubExpanded = isSearching
                                                      ? subMatches ||
                                                        condition.name
                                                          .toLowerCase()
                                                          .includes(normalizedQuery)
                                                      : expandedSubtypes[subtypeKey] ?? sIdx === 0;

                                                    return (
                                                      <div key={subtypeKey} className="relative max-w-full min-w-0">
                                                        <span
                                                          aria-hidden="true"
                                                          className="absolute -left-2 md:-left-6 top-5 w-2 md:w-6 h-0.5 bg-[#FBB836]/55"
                                                        />

                                                        <div className="w-full max-w-full min-w-0 rounded-2xl border border-white/15 bg-[#0A4366] overflow-hidden">
                                                          <button
                                                            type="button"
                                                            onClick={() => toggleSubtype(subtypeKey)}
                                                            aria-expanded={isSubExpanded}
                                                            className="w-full min-h-[48px] px-4 py-3 flex items-start sm:items-center justify-between gap-2 text-left hover:bg-white/5 transition-colors"
                                                          >
                                                            <div className="flex items-start sm:items-center gap-2 min-w-0 flex-1">
                                                              {isSubExpanded ? (
                                                                <ChevronDown className="w-4 h-4 text-[#FBB836] shrink-0 mt-0.5 sm:mt-0" />
                                                              ) : (
                                                                <ChevronRight className="w-4 h-4 text-white/75 shrink-0 mt-0.5 sm:mt-0" />
                                                              )}
                                                              <span className="px-2 py-0.5 rounded bg-[#FBB836] text-[#1D2733] font-mono-num text-[10px] font-extrabold uppercase shrink-0">
                                                                Subtype
                                                              </span>
                                                              <span className="text-sm font-bold text-white whitespace-normal break-words leading-snug">
                                                                {highlightMatch(
                                                                  subtypeName,
                                                                  searchQuery
                                                                )}
                                                              </span>
                                                            </div>
                                                          </button>

                                                          {isSubExpanded && (
                                                            <div className="border-t border-white/15 bg-[#1D2733] p-3 sm:p-4">
                                                              {renderProtocolBranches(
                                                                subtypeKey,
                                                                subtypeBranchSet
                                                              )}
                                                            </div>
                                                          )}
                                                        </div>
                                                      </div>
                                                    );
                                                  }
                                                )}
                                              </div>
                                            </div>
                                          ) : (
                                            renderProtocolBranches(
                                              condition.id,
                                              condition.protocol_tree
                                            )
                                          )}
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Emergency Quick-Action Modal (Branch E: Emergencies & Equipment) */}
      {emergencyCondition && (
        <div
          className="fixed inset-0 z-50 bg-[#1D2733]/90 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setEmergencyCondition(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`Emergency protocol for ${emergencyCondition.name}`}
        >
          <div
            className="w-full sm:max-w-2xl max-h-[90dvh] overflow-y-auto rounded-t-3xl sm:rounded-2xl bg-[#1D2733] border border-white/15 shadow-2xl text-white"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="sticky top-0 z-10 bg-[#0A4366] border-b border-white/15 text-white px-5 py-4 flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <span className="w-10 h-10 rounded-xl bg-[#FBB836] text-[#1D2733] flex items-center justify-center shrink-0 mt-0.5">
                  <Siren className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <div className="text-[11px] font-mono-num uppercase tracking-wider text-[#FBB836] font-bold">
                    Chairside Emergency Protocol (E)
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-white leading-snug">
                    {emergencyCondition.name}
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setEmergencyCondition(null)}
                aria-label="Close emergency protocol modal"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-[#1D2733] border border-white/15 hover:border-[#FBB836] text-white hover:text-[#FBB836] shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 space-y-4">
              {extractEmergencyEntries(emergencyCondition).map((section, sIdx) => (
                <div key={sIdx} className="space-y-3">
                  {section.sectionTitle && (
                    <div className="text-xs font-extrabold uppercase tracking-wider text-[#1D2733] bg-[#FBB836] rounded-lg px-3 py-1.5 inline-block">
                      {section.sectionTitle}
                    </div>
                  )}

                  {section.items.map(({ label, item }) => {
                    const isEmergency = label.toLowerCase().includes('emerg');
                    const speechKey = `modal-e::${emergencyCondition.id}::${sIdx}::${label}`;
                    const isSpeakingThis = activeSpeechKey === speechKey;
                    return (
                      <div
                        key={label}
                        className={`rounded-2xl bg-white text-[#1D2733] p-4 space-y-2.5 ${
                          isEmergency
                            ? 'border-2 border-[#FBB836]'
                            : 'border border-white/20'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            {isEmergency ? (
                              <ShieldAlert className="w-5 h-5 text-[#FBB836] shrink-0" />
                            ) : (
                              <AlertTriangle className="w-5 h-5 text-[#0A4366] shrink-0" />
                            )}
                            <span className="text-sm font-bold text-[#1D2733]">{label}</span>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleSpeak(speechKey, `${label}. ${item.text}`)}
                            aria-label={`Read ${label} aloud`}
                            className={`btn-press min-h-[40px] px-3 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
                              isSpeakingThis
                                ? 'bg-[#FBB836] border-[#FBB836] text-[#1D2733]'
                                : 'bg-[#0A4366] border-[#0A4366] text-[#FBB836] hover:bg-[#1D2733]'
                            }`}
                          >
                            <Volume2 className="w-4 h-4" />
                            <span>Listen</span>
                          </button>
                        </div>

                        <p className="text-sm text-[#1D2733]/90 leading-relaxed font-medium">
                          {item.text}
                        </p>
                      </div>
                    );
                  })}
                </div>
              ))}

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setEmergencyCondition(null)}
                  className="btn-press min-h-[44px] px-5 py-2 rounded-xl bg-[#FBB836] hover:bg-[#FBB836]/90 text-[#1D2733] text-xs font-bold"
                >
                  Close Protocol
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
