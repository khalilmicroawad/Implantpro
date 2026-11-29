import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Database,
  Download,
  Lock,
  Plus,
  Trash2,
  Upload,
  X,
  XCircle,
} from 'lucide-react';
import { CLINICAL_ASSETS } from '../data/seedData';
import {
  deleteLessonFromSupabase,
  insertAnatomyCardInSupabase,
  insertClinicalCaseInSupabase,
  insertLessonWithChildren,
  testSupabaseConnection,
} from '../lib/implantService';
import type {
  AnatomySystem,
  ImplantLevel,
  Lang,
  LocalizedText,
  SupabaseConnectionStatus,
  VideoChapter,
} from '../types/implant';
import { pickText } from '../types/implant';

interface AdminBuilderModalProps {
  open: boolean;
  onClose: () => void;
  levels: ImplantLevel[];
  onRefreshData: () => Promise<void>;
  onImportJsonLevels: (levels: ImplantLevel[]) => void;
  lang: Lang;
}

const ADMIN_PIN = '1234';

export const AdminBuilderModal: React.FC<AdminBuilderModalProps> = ({
  open,
  onClose,
  levels,
  onRefreshData,
  onImportJsonLevels,
  lang,
}) => {
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  const [connStatus, setConnStatus] = useState<SupabaseConnectionStatus>({
    checked: false,
    connected: false,
    levelCount: 0,
  });

  const [activeTab, setActiveTab] = useState<'lesson' | 'anatomy' | 'manage' | 'case'>('lesson');
  const [statusMessage, setStatusMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Add Lesson Form State
  const [selectedLevelNum, setSelectedLevelNum] = useState(1);
  const [titleAr, setTitleAr] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [summaryAr, setSummaryAr] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [chapterTime, setChapterTime] = useState('00:00');
  const [chapterTitleAr, setChapterTitleAr] = useState('');
  const [chapters, setChapters] = useState<VideoChapter[]>([]);
  const [pearlText, setPearlText] = useState('');
  const [redFlagText, setRedFlagText] = useState('');

  // Interactive Hotspot Placer
  const [hotspotImgUrl, setHotspotImgUrl] = useState(CLINICAL_ASSETS.cbctMandible);
  const [pendingCoords, setPendingCoords] = useState<{ x: number; y: number } | null>(null);
  const [hsTitleAr, setHsTitleAr] = useState('');
  const [hsMeasure, setHsMeasure] = useState('≥ 2.0 mm');
  const [hsNoteAr, setHsNoteAr] = useState('');
  const [hsSeverity, setHsSeverity] = useState<'safe' | 'caution' | 'critical'>('caution');
  const [hotspots, setHotspots] = useState<
    Array<{
      x_percent: number;
      y_percent: number;
      title: LocalizedText;
      measurement: string;
      note: LocalizedText;
      severity: 'safe' | 'caution' | 'critical';
    }>
  >([]);

  // Add Anatomy Card Form State
  const [anatSystem, setAnatSystem] = useState<AnatomySystem>('bones');
  const [anatIconType, setAnatIconType] = useState<'bone' | 'muscle' | 'nerve' | 'vessel' | 'sinus'>('bone');
  const [anatTitleAr, setAnatTitleAr] = useState('');
  const [anatTitleEn, setAnatTitleEn] = useState('');
  const [anatSubtitleAr, setAnatSubtitleAr] = useState('');
  const [anatMetric, setAnatMetric] = useState('Safety ≥ 2.0 mm');
  const [anatSafetyRule, setAnatSafetyRule] = useState('');
  const [anatClinicalUsage, setAnatClinicalUsage] = useState('');
  const [anatImageUrl, setAnatImageUrl] = useState(CLINICAL_ASSETS.cbctMandible);
  const [anatPendingCoords, setAnatPendingCoords] = useState<{ x: number; y: number } | null>(null);
  const [anatHsTitle, setAnatHsTitle] = useState('');
  const [anatHsMeasure, setAnatHsMeasure] = useState('≥ 2.0 mm');
  const [anatHsNote, setAnatHsNote] = useState('');
  const [anatHsSeverity, setAnatHsSeverity] = useState<'safe' | 'caution' | 'critical'>('caution');
  const [anatHotspots, setAnatHotspots] = useState<
    Array<{
      x_percent: number;
      y_percent: number;
      title: LocalizedText;
      measurement: string;
      note: LocalizedText;
      severity: 'safe' | 'caution' | 'critical';
    }>
  >([]);

  // Quiz Builder
  const [quizQ, setQuizQ] = useState('');
  const [quizOptA, setQuizOptA] = useState('');
  const [quizOptB, setQuizOptB] = useState('');
  const [quizOptC, setQuizOptC] = useState('');
  const [quizCorrect, setQuizCorrect] = useState(0);
  const [quizExp, setQuizExp] = useState('');

  // Add Case Form
  const [caseTitleAr, setCaseTitleAr] = useState('');
  const [caseProfileAr, setCaseProfileAr] = useState('');
  const [caseHistoryAr, setCaseHistoryAr] = useState('');
  const [caseTooth, setCaseTooth] = useState('#36');
  const [caseHeight, setCaseHeight] = useState('11.5');
  const [caseWidth, setCaseWidth] = useState('7.0');
  const [caseDensity, setCaseDensity] = useState<'D1' | 'D2' | 'D3' | 'D4'>('D2');
  const [caseVital, setCaseVital] = useState('');

  useEffect(() => {
    if (!open) return;
    setConnStatus({ checked: false, connected: false, levelCount: 0 });
    testSupabaseConnection().then((res) => setConnStatus(res));
  }, [open]);

  if (!open) return null;

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === ADMIN_PIN) {
      setUnlocked(true);
      setPinError('');
    } else {
      setPinError(lang === 'ar' ? 'رمز PIN غير صحيح (الافتراضي: 1234)' : 'Invalid PIN (Default: 1234)');
    }
  };

  const handleImageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    setPendingCoords({ x: Math.max(2, Math.min(98, x)), y: Math.max(2, Math.min(98, y)) });
  };

  const handleAddHotspot = () => {
    if (!pendingCoords || !hsTitleAr.trim()) return;
    setHotspots((prev) => [
      ...prev,
      {
        x_percent: pendingCoords.x,
        y_percent: pendingCoords.y,
        title: { ar: hsTitleAr.trim(), en: hsTitleAr.trim() },
        measurement: hsMeasure.trim() || 'Clinical Spec',
        note: { ar: hsNoteAr.trim() || hsTitleAr.trim(), en: hsNoteAr.trim() || hsTitleAr.trim() },
        severity: hsSeverity,
      },
    ]);
    setPendingCoords(null);
    setHsTitleAr('');
    setHsNoteAr('');
  };

  const handleAddChapter = () => {
    if (!chapterTitleAr.trim()) return;
    const parts = chapterTime.split(':').map(Number);
    const secs = parts.length === 2 && !Number.isNaN(parts[0]) && !Number.isNaN(parts[1]) ? parts[0] * 60 + parts[1] : 0;
    setChapters((prev) => [
      ...prev,
      {
        timeSeconds: secs,
        timeLabel: chapterTime || '00:00',
        stepType: 'pilot',
        title: { ar: chapterTitleAr.trim(), en: chapterTitleAr.trim() },
        description: { ar: chapterTitleAr.trim(), en: chapterTitleAr.trim() },
      },
    ]);
    setChapterTitleAr('');
  };

  const handleSaveLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleAr.trim() && !titleEn.trim()) return;
    setSubmitting(true);
    setStatusMessage(null);

    const targetLevel = levels.find((l) => l.level_number === selectedLevelNum);
    const levelId = targetLevel?.id || `level-${selectedLevelNum}`;

    const quizzes =
      quizQ.trim() && quizOptA.trim() && quizOptB.trim()
        ? [
            {
              question: { ar: quizQ.trim(), en: quizQ.trim() },
              options: [
                { ar: quizOptA.trim(), en: quizOptA.trim() },
                { ar: quizOptB.trim(), en: quizOptB.trim() },
                ...(quizOptC.trim() ? [{ ar: quizOptC.trim(), en: quizOptC.trim() }] : []),
              ],
              correctIndex: quizCorrect,
              explanation: { ar: quizExp.trim() || 'Verified clinical guideline.', en: quizExp.trim() || 'Verified clinical guideline.' },
            },
          ]
        : [];

    const res = await insertLessonWithChildren({
      levelId,
      levelNumber: selectedLevelNum,
      titleAr: titleAr.trim() || titleEn.trim(),
      titleEn: titleEn.trim() || titleAr.trim(),
      summaryAr: summaryAr.trim() || titleAr.trim(),
      summaryEn: summaryAr.trim() || titleEn.trim(),
      videoUrl: videoUrl.trim(),
      hotspotImageUrl: hotspotImgUrl.trim() || CLINICAL_ASSETS.cbctMandible,
      chapters:
        chapters.length > 0
          ? chapters
          : [
              {
                timeSeconds: 0,
                timeLabel: '00:00',
                stepType: 'pilot',
                title: { ar: titleAr.trim() || 'الخطوة الأولى', en: titleEn.trim() || 'Step 1' },
                description: { ar: summaryAr.trim() || 'التحضير السريري', en: summaryAr.trim() || 'Clinical preparation' },
              },
            ],
      pearls: pearlText.trim()
        ? pearlText
            .split('\n')
            .filter(Boolean)
            .map((p) => ({ ar: p.trim(), en: p.trim() }))
        : [],
      redFlag: {
        ar: redFlagText.trim() || 'التزم بهوامش الأمان المليمترية عند العمل قرب الأعصاب والأوعية.',
        en: redFlagText.trim() || 'Always preserve millimeter safety margins near neurovascular structures.',
      },
      hotspots,
      quizzes,
    });

    setSubmitting(false);
    if (res.success) {
      setStatusMessage({
        type: 'ok',
        text: lang === 'ar' ? `تم حفظ الدرس في Supabase بنجاح (ID: ${res.lessonId})` : `Lesson inserted into Supabase (ID: ${res.lessonId})`,
      });
      setTitleAr('');
      setTitleEn('');
      setSummaryAr('');
      setHotspots([]);
      setChapters([]);
      setQuizQ('');
      await onRefreshData();
    } else {
      setStatusMessage({
        type: 'err',
        text: res.error || 'Insert failed',
      });
    }
  };

  const handleDeleteLesson = async (lessonId: string) => {
    setSubmitting(true);
    setStatusMessage(null);
    const res = await deleteLessonFromSupabase(lessonId);
    setSubmitting(false);
    if (res.success) {
      setStatusMessage({
        type: 'ok',
        text: lang === 'ar' ? 'تم حذف الدرس وتحديث القائمة.' : 'Lesson deleted and UI refreshed.',
      });
      await onRefreshData();
    } else {
      setStatusMessage({
        type: 'err',
        text: res.error || 'Delete failed',
      });
    }
  };

  const handleSaveCase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!caseTitleAr.trim()) return;
    setSubmitting(true);
    setStatusMessage(null);
    const res = await insertClinicalCaseInSupabase({
      titleAr: caseTitleAr.trim(),
      titleEn: caseTitleAr.trim(),
      patientProfileAr: caseProfileAr.trim() || 'ASA I',
      medicalHistoryAr: caseHistoryAr.trim() || 'No systemic contraindications',
      siteTooth: caseTooth.trim() || '#46',
      boneHeightMm: Number(caseHeight) || 12,
      boneWidthMm: Number(caseWidth) || 7,
      boneDensity: caseDensity,
      vitalStructureAr: caseVital.trim() || 'IAN Canal',
      cbctImageUrl: CLINICAL_ASSETS.cbctMandible,
    });
    setSubmitting(false);
    if (res.success) {
      setStatusMessage({
        type: 'ok',
        text: lang === 'ar' ? 'تمت إضافة الحالة السريرية إلى Supabase.' : 'Clinical case saved to Supabase.',
      });
      setCaseTitleAr('');
      await onRefreshData();
    } else {
      setStatusMessage({ type: 'err', text: res.error || 'Case insert failed' });
    }
  };

  const handleAnatImageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    setAnatPendingCoords({ x: Math.max(2, Math.min(98, x)), y: Math.max(2, Math.min(98, y)) });
  };

  const handleAddAnatHotspot = () => {
    if (!anatPendingCoords || !anatHsTitle.trim()) return;
    setAnatHotspots((prev) => [
      ...prev,
      {
        x_percent: anatPendingCoords.x,
        y_percent: anatPendingCoords.y,
        title: { ar: anatHsTitle.trim(), en: anatHsTitle.trim() },
        measurement: anatHsMeasure.trim() || 'Clinical Spec',
        note: { ar: anatHsNote.trim() || anatHsTitle.trim(), en: anatHsNote.trim() || anatHsTitle.trim() },
        severity: anatHsSeverity,
      },
    ]);
    setAnatPendingCoords(null);
    setAnatHsTitle('');
    setAnatHsNote('');
  };

  const handleSaveAnatomyCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!anatTitleAr.trim() && !anatTitleEn.trim()) return;
    setSubmitting(true);
    setStatusMessage(null);
    const res = await insertAnatomyCardInSupabase({
      anatomySystem: anatSystem,
      titleAr: anatTitleAr.trim() || anatTitleEn.trim(),
      titleEn: anatTitleEn.trim() || anatTitleAr.trim(),
      subtitleAr: anatSubtitleAr.trim() || anatTitleAr.trim(),
      subtitleEn: anatSubtitleAr.trim() || anatTitleEn.trim() || anatTitleAr.trim(),
      safetyMetric: anatMetric.trim() || 'Clinical Spec',
      irrigationAr: anatSafetyRule.trim() || anatClinicalUsage.trim(),
      clinicalUsageAr: anatClinicalUsage.trim() || anatSubtitleAr.trim(),
      clinicalUsageEn: anatClinicalUsage.trim() || anatSubtitleAr.trim(),
      iconType: anatIconType,
      imageUrl: anatImageUrl.trim() || CLINICAL_ASSETS.cbctMandible,
      hotspots: anatHotspots,
    });
    setSubmitting(false);
    if (res.success) {
      setStatusMessage({
        type: 'ok',
        text:
          lang === 'ar'
            ? `تم حفظ البطاقة التشريحية في قسم (${anatSystem}) في Supabase وتحديث الأطلس.`
            : `Anatomy card categorized under (${anatSystem}) and saved to Supabase.`,
      });
      setAnatTitleAr('');
      setAnatTitleEn('');
      setAnatSubtitleAr('');
      setAnatSafetyRule('');
      setAnatClinicalUsage('');
      setAnatHotspots([]);
      await onRefreshData();
    } else {
      setStatusMessage({ type: 'err', text: res.error || 'Anatomy card insert failed' });
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(levels, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `implantpro-curriculum-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (Array.isArray(parsed)) {
          onImportJsonLevels(parsed as ImplantLevel[]);
          setStatusMessage({
            type: 'ok',
            text: lang === 'ar' ? 'تم استيراد المنهج بنجاح.' : 'Curriculum JSON imported.',
          });
        }
      } catch {
        setStatusMessage({
          type: 'err',
          text: lang === 'ar' ? 'ملف JSON غير صالح.' : 'Invalid JSON file.',
        });
      }
    };
    reader.readAsText(file);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-4xl bg-[#1E293B] border border-[#334155] rounded-2xl max-h-[92dvh] flex flex-col overflow-hidden">
        {/* Modal Header + Connection Status Badge */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-[#334155]">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#38BDF8]" />
              <span>{lang === 'ar' ? 'منشئ المحتوى الجراحي (Admin CMS)' : 'Admin Content Builder'}</span>
            </h2>

            {/* Connection Status Badge */}
            {!connStatus.checked ? (
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                <Database className="w-3.5 h-3.5" />
                {lang === 'ar' ? 'جارٍ فحص Supabase...' : 'Checking Supabase...'}
              </span>
            ) : connStatus.connected ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#10B981]/15 border border-[#10B981]/50 text-[#10B981] text-xs font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>
                  {lang === 'ar'
                    ? `متصل بـ Supabase (${connStatus.levelCount} مستويات)`
                    : `Connected to Supabase (${connStatus.levelCount} Levels)`}
                </span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#EF4444]/15 border border-[#EF4444]/50 text-[#EF4444] text-xs font-semibold max-w-xs truncate">
                <XCircle className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{connStatus.error || 'Supabase Connection Error'}</span>
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'ar' ? 'إغلاق' : 'Close'}
            className="btn-press min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg bg-[#0F172A] border border-[#334155] text-slate-300 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto flex-1">
          {!unlocked ? (
            <form onSubmit={handlePinSubmit} className="max-w-sm mx-auto my-8 space-y-4 text-center">
              <div className="w-12 h-12 rounded-xl bg-[#0F172A] border border-[#334155] flex items-center justify-center mx-auto">
                <Lock className="w-6 h-6 text-[#38BDF8]" />
              </div>
              <h3 className="text-base font-bold text-white">
                {lang === 'ar' ? 'أدخل رمز المحاضر (PIN)' : 'Enter Instructor PIN'}
              </h3>
              <p className="text-xs text-slate-400">
                {lang === 'ar' ? 'الرمز الافتراضي: 1234' : 'Default PIN: 1234'}
              </p>
              <input
                type="password"
                inputMode="numeric"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="1234"
                className="w-full min-h-[44px] bg-[#0F172A] border border-[#334155] rounded-xl px-4 text-center font-mono-num text-white focus:border-[#38BDF8] focus:outline-none"
              />
              {pinError && <p className="text-xs text-[#EF4444]">{pinError}</p>}
              <button
                type="submit"
                className="btn-press w-full min-h-[44px] rounded-xl bg-[#38BDF8] text-[#0F172A] font-bold text-sm"
              >
                {lang === 'ar' ? 'فتح لوحة الإدارة' : 'Unlock Admin CMS'}
              </button>
            </form>
          ) : (
            <div className="space-y-5">
              {/* Top CMS Sub-tabs & JSON Backup */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#334155]">
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: 'lesson', ar: 'إضافة درس', en: 'Add Lesson' },
                      { id: 'anatomy', ar: 'بطاقة تشريحية', en: 'Add Anatomy Card' },
                      { id: 'manage', ar: 'إدارة الدروس', en: 'Manage Lessons' },
                      { id: 'case', ar: 'حالة محاكاة', en: 'Add Clinical Case' },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setActiveTab(t.id)}
                      className={`btn-press min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold border ${
                        activeTab === t.id
                          ? 'bg-[#38BDF8] border-[#38BDF8] text-[#0F172A]'
                          : 'bg-[#0F172A] border-[#334155] text-slate-300'
                      }`}
                    >
                      {lang === 'ar' ? t.ar : t.en}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleExportJson}
                    className="btn-press min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F172A] border border-[#334155] text-xs text-slate-200 hover:border-[#38BDF8]"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>JSON Export</span>
                  </button>
                  <label className="btn-press min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F172A] border border-[#334155] text-xs text-slate-200 hover:border-[#38BDF8] cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>JSON Import</span>
                    <input type="file" accept="application/json" onChange={handleImportJson} className="hidden" />
                  </label>
                </div>
              </div>

              {statusMessage && (
                <div
                  className={`rounded-xl px-4 py-3 text-xs border ${
                    statusMessage.type === 'ok'
                      ? 'bg-[#10B981]/15 border-[#10B981] text-emerald-100'
                      : 'bg-[#EF4444]/15 border-[#EF4444] text-red-100'
                  }`}
                >
                  {statusMessage.text}
                </div>
              )}

              {/* Tab 1: Add Lesson */}
              {activeTab === 'lesson' && (
                <form onSubmit={handleSaveLesson} className="space-y-4 text-xs sm:text-sm">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">
                        {lang === 'ar' ? 'المستوى (1–6)' : 'Level (1–6)'}
                      </label>
                      <select
                        value={selectedLevelNum}
                        onChange={(e) => setSelectedLevelNum(Number(e.target.value))}
                        className="w-full min-h-[42px] bg-[#0F172A] border border-[#334155] rounded-lg px-3 text-white"
                      >
                        {[1, 2, 3, 4, 5, 6].map((n) => (
                          <option key={n} value={n}>
                            Level {n}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">
                        {lang === 'ar' ? 'عنوان الدرس (عربي)' : 'Lesson Title (Arabic)'}
                      </label>
                      <input
                        type="text"
                        required
                        value={titleAr}
                        onChange={(e) => setTitleAr(e.target.value)}
                        placeholder="مثال: بروتوكول الغرس الفوري..."
                        className="w-full min-h-[42px] bg-[#0F172A] border border-[#334155] rounded-lg px-3 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">
                        {lang === 'ar' ? 'عنوان الدرس (English)' : 'Lesson Title (English)'}
                      </label>
                      <input
                        type="text"
                        value={titleEn}
                        onChange={(e) => setTitleEn(e.target.value)}
                        placeholder="Immediate Implant Protocol"
                        className="w-full min-h-[42px] bg-[#0F172A] border border-[#334155] rounded-lg px-3 text-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">
                        {lang === 'ar' ? 'الملخص السريري' : 'Clinical Summary'}
                      </label>
                      <input
                        type="text"
                        value={summaryAr}
                        onChange={(e) => setSummaryAr(e.target.value)}
                        className="w-full min-h-[42px] bg-[#0F172A] border border-[#334155] rounded-lg px-3 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">
                        {lang === 'ar' ? 'رابط الفيديو (اختياري)' : 'Video URL (Optional)'}
                      </label>
                      <input
                        type="url"
                        value={videoUrl}
                        onChange={(e) => setVideoUrl(e.target.value)}
                        placeholder="https://..."
                        className="w-full min-h-[42px] bg-[#0F172A] border border-[#334155] rounded-lg px-3 text-white"
                      />
                    </div>
                  </div>

                  {/* Chapter Timestamp Builder */}
                  <div className="bg-[#0F172A] border border-[#334155] rounded-xl p-3.5 space-y-2.5">
                    <div className="text-xs font-semibold text-white">
                      {lang === 'ar' ? 'فصول الفيديو (Chapters)' : 'Video Chapter Timestamps'}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <input
                        type="text"
                        value={chapterTime}
                        onChange={(e) => setChapterTime(e.target.value)}
                        placeholder="00:45"
                        className="w-24 min-h-[38px] bg-[#1E293B] border border-[#334155] rounded-lg px-2.5 font-mono-num text-white text-xs"
                      />
                      <input
                        type="text"
                        value={chapterTitleAr}
                        onChange={(e) => setChapterTitleAr(e.target.value)}
                        placeholder={lang === 'ar' ? 'اسم المرحلة الجراحية' : 'Chapter Title'}
                        className="flex-1 min-w-[160px] min-h-[38px] bg-[#1E293B] border border-[#334155] rounded-lg px-3 text-white text-xs"
                      />
                      <button
                        type="button"
                        onClick={handleAddChapter}
                        className="btn-press min-h-[38px] px-3 rounded-lg bg-[#38BDF8]/15 border border-[#38BDF8] text-[#38BDF8] text-xs font-semibold inline-flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>{lang === 'ar' ? 'إضافة فصل' : 'Add'}</span>
                      </button>
                    </div>
                    {chapters.length > 0 && (
                      <div className="flex flex-wrap gap-2 text-xs text-slate-300">
                        {chapters.map((c, idx) => (
                          <span key={idx} className="bg-[#1E293B] border border-[#334155] px-2 py-1 rounded">
                            {c.timeLabel} · {pickText(c.title, lang)}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Interactive Hotspot Placer */}
                  <div className="bg-[#0F172A] border border-[#334155] rounded-xl p-3.5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs font-semibold text-white">
                        {lang === 'ar'
                          ? 'أداة وضع النقاط التفاعلية (انقر على الصورة لتسجيل X%, Y%)'
                          : 'Interactive Hotspot Placer (Click anywhere on preview to record X%, Y%)'}
                      </div>
                      <span className="text-[11px] font-mono-num text-[#38BDF8]">
                        {hotspots.length} {lang === 'ar' ? 'نقاط مضافة' : 'hotspots added'}
                      </span>
                    </div>

                    <input
                      type="text"
                      value={hotspotImgUrl}
                      onChange={(e) => setHotspotImgUrl(e.target.value)}
                      placeholder="Image URL"
                      className="w-full min-h-[38px] bg-[#1E293B] border border-[#334155] rounded-lg px-3 text-xs text-slate-200"
                    />

                    <div
                      onClick={handleImageClick}
                      className="relative w-full max-w-md mx-auto rounded-lg overflow-hidden border border-[#334155] cursor-crosshair"
                    >
                      <img
                        src={hotspotImgUrl || CLINICAL_ASSETS.cbctMandible}
                        alt="Hotspot Preview"
                        className="w-full h-auto block select-none"
                      />
                      {hotspots.map((h, i) => (
                        <div
                          key={i}
                          style={{ left: `${h.x_percent}%`, top: `${h.y_percent}%` }}
                          className="absolute -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[#10B981] text-[#0F172A] text-[11px] font-bold flex items-center justify-center border border-white"
                        >
                          {i + 1}
                        </div>
                      ))}
                      {pendingCoords && (
                        <div
                          style={{ left: `${pendingCoords.x}%`, top: `${pendingCoords.y}%` }}
                          className="absolute -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[#38BDF8] text-[#0F172A] text-xs font-bold flex items-center justify-center border-2 border-white"
                        >
                          +
                        </div>
                      )}
                    </div>

                    {pendingCoords && (
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 pt-2 border-t border-[#334155]">
                        <input
                          type="text"
                          value={hsTitleAr}
                          onChange={(e) => setHsTitleAr(e.target.value)}
                          placeholder={`Landmark (${pendingCoords.x}%, ${pendingCoords.y}%)`}
                          className="sm:col-span-2 min-h-[38px] bg-[#1E293B] border border-[#334155] rounded-lg px-3 text-xs text-white"
                        />
                        <input
                          type="text"
                          value={hsMeasure}
                          onChange={(e) => setHsMeasure(e.target.value)}
                          placeholder="≥ 2.0 mm"
                          className="min-h-[38px] bg-[#1E293B] border border-[#334155] rounded-lg px-3 text-xs font-mono-num text-white"
                        />
                        <select
                          value={hsSeverity}
                          onChange={(e) => setHsSeverity(e.target.value as 'safe' | 'caution' | 'critical')}
                          className="min-h-[38px] bg-[#1E293B] border border-[#334155] rounded-lg px-2 text-xs text-white"
                        >
                          <option value="safe">Safe</option>
                          <option value="caution">Caution</option>
                          <option value="critical">Critical</option>
                        </select>
                        <input
                          type="text"
                          value={hsNoteAr}
                          onChange={(e) => setHsNoteAr(e.target.value)}
                          placeholder={lang === 'ar' ? 'الملاحظة السريرية' : 'Clinical Note'}
                          className="sm:col-span-3 min-h-[38px] bg-[#1E293B] border border-[#334155] rounded-lg px-3 text-xs text-white"
                        />
                        <button
                          type="button"
                          onClick={handleAddHotspot}
                          className="btn-press min-h-[38px] rounded-lg bg-[#10B981] text-[#0F172A] font-bold text-xs"
                        >
                          {lang === 'ar' ? 'تثبيت النقطة' : 'Attach Pin'}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Pearls & Red Flag */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">
                        {lang === 'ar' ? 'درر سريرية (سطر لكل نقطة)' : 'Clinical Pearls (one per line)'}
                      </label>
                      <textarea
                        rows={2}
                        value={pearlText}
                        onChange={(e) => setPearlText(e.target.value)}
                        className="w-full bg-[#0F172A] border border-[#334155] rounded-lg p-2.5 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#EF4444] mb-1">
                        {lang === 'ar' ? 'تحذير Red Flag الجراحي' : 'Critical Red Flag Warning'}
                      </label>
                      <textarea
                        rows={2}
                        value={redFlagText}
                        onChange={(e) => setRedFlagText(e.target.value)}
                        className="w-full bg-[#0F172A] border border-[#EF4444]/50 rounded-lg p-2.5 text-xs text-white"
                      />
                    </div>
                  </div>

                  {/* Quiz Question */}
                  <div className="bg-[#0F172A] border border-[#334155] rounded-xl p-3.5 space-y-2.5">
                    <div className="text-xs font-semibold text-white">
                      {lang === 'ar' ? 'سؤال اختبار سريري (اختياري)' : 'Lesson Quiz Question (Optional)'}
                    </div>
                    <input
                      type="text"
                      value={quizQ}
                      onChange={(e) => setQuizQ(e.target.value)}
                      placeholder={lang === 'ar' ? 'نص السؤال...' : 'Question text...'}
                      className="w-full min-h-[38px] bg-[#1E293B] border border-[#334155] rounded-lg px-3 text-xs text-white"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input
                        type="text"
                        value={quizOptA}
                        onChange={(e) => setQuizOptA(e.target.value)}
                        placeholder="Option A"
                        className="min-h-[36px] bg-[#1E293B] border border-[#334155] rounded-lg px-2.5 text-xs text-white"
                      />
                      <input
                        type="text"
                        value={quizOptB}
                        onChange={(e) => setQuizOptB(e.target.value)}
                        placeholder="Option B"
                        className="min-h-[36px] bg-[#1E293B] border border-[#334155] rounded-lg px-2.5 text-xs text-white"
                      />
                      <input
                        type="text"
                        value={quizOptC}
                        onChange={(e) => setQuizOptC(e.target.value)}
                        placeholder="Option C"
                        className="min-h-[36px] bg-[#1E293B] border border-[#334155] rounded-lg px-2.5 text-xs text-white"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <select
                        value={quizCorrect}
                        onChange={(e) => setQuizCorrect(Number(e.target.value))}
                        className="min-h-[36px] bg-[#1E293B] border border-[#334155] rounded-lg px-2 text-xs text-white"
                      >
                        <option value={0}>Correct: Option A</option>
                        <option value={1}>Correct: Option B</option>
                        <option value={2}>Correct: Option C</option>
                      </select>
                      <input
                        type="text"
                        value={quizExp}
                        onChange={(e) => setQuizExp(e.target.value)}
                        placeholder={lang === 'ar' ? 'التفسير العلمي' : 'Explanation'}
                        className="sm:col-span-2 min-h-[36px] bg-[#1E293B] border border-[#334155] rounded-lg px-3 text-xs text-white"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-press w-full min-h-[46px] rounded-xl bg-[#38BDF8] text-[#0F172A] font-bold text-sm hover:bg-[#7DD3FC] disabled:opacity-60"
                  >
                    {submitting
                      ? lang === 'ar'
                        ? 'جارٍ الحفظ في Supabase...'
                        : 'Saving to Supabase...'
                      : lang === 'ar'
                        ? 'حفظ ونشر الدرس في Supabase'
                        : 'Save & Insert Lesson to Supabase'}
                  </button>
                </form>
              )}

              {/* Tab 2: Add Anatomy Image Card (Categorized by anatomy_system) */}
              {activeTab === 'anatomy' && (
                <form onSubmit={handleSaveAnatomyCard} className="space-y-4 text-xs sm:text-sm">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">
                        {lang === 'ar' ? 'التصنيف التشريحي (anatomy_system)' : 'Anatomical System (anatomy_system)'}
                      </label>
                      <select
                        value={anatSystem}
                        onChange={(e) => {
                          const sys = e.target.value as AnatomySystem;
                          setAnatSystem(sys);
                          setAnatIconType(
                            sys === 'muscles' ? 'muscle' : sys === 'neurovascular' ? 'nerve' : 'bone'
                          );
                        }}
                        className="w-full min-h-[42px] bg-[#0F172A] border border-[#334155] rounded-lg px-3 text-white"
                      >
                        <option value="bones">🦴 العظام (Bones)</option>
                        <option value="muscles">💪 العضلات (Muscles)</option>
                        <option value="neurovascular">🩸 الأوعية الدموية والأعصاب (Vessels &amp; Nerves)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs text-slate-400 mb-1">
                        {lang === 'ar' ? 'الأيقونة السريرية' : 'Card Vector Icon'}
                      </label>
                      <select
                        value={anatIconType}
                        onChange={(e) =>
                          setAnatIconType(
                            e.target.value as 'bone' | 'muscle' | 'nerve' | 'vessel' | 'sinus'
                          )
                        }
                        className="w-full min-h-[42px] bg-[#0F172A] border border-[#334155] rounded-lg px-3 text-white"
                      >
                        <option value="bone">Bone / Osteology</option>
                        <option value="sinus">Maxillary Sinus</option>
                        <option value="muscle">Muscle / Myology</option>
                        <option value="nerve">Nerve Bundle</option>
                        <option value="vessel">Artery / Vessel</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs text-slate-400 mb-1">
                        {lang === 'ar' ? 'المقياس / هامش الأمان' : 'Safety Metric / Spec'}
                      </label>
                      <input
                        type="text"
                        value={anatMetric}
                        onChange={(e) => setAnatMetric(e.target.value)}
                        placeholder="≥ 2.0 mm / D1–D2"
                        className="w-full min-h-[42px] bg-[#0F172A] border border-[#334155] rounded-lg px-3 font-mono-num text-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">
                        {lang === 'ar' ? 'اسم المعلم التشريحي (عربي)' : 'Structure Name (Arabic)'}
                      </label>
                      <input
                        type="text"
                        required
                        value={anatTitleAr}
                        onChange={(e) => setAnatTitleAr(e.target.value)}
                        placeholder="مثال: الشريان الحنكي الكبير"
                        className="w-full min-h-[42px] bg-[#0F172A] border border-[#334155] rounded-lg px-3 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">
                        {lang === 'ar' ? 'اسم المعلم التشريحي (English)' : 'Structure Name (English)'}
                      </label>
                      <input
                        type="text"
                        value={anatTitleEn}
                        onChange={(e) => setAnatTitleEn(e.target.value)}
                        placeholder="Greater Palatine Artery"
                        className="w-full min-h-[42px] bg-[#0F172A] border border-[#334155] rounded-lg px-3 text-white"
                      />
                    </div>
                  </div>

                  <input
                    type="text"
                    value={anatSubtitleAr}
                    onChange={(e) => setAnatSubtitleAr(e.target.value)}
                    placeholder={lang === 'ar' ? 'الوصف المختصر للبطاقة' : 'Short Clinical Subtitle'}
                    className="w-full min-h-[42px] bg-[#0F172A] border border-[#334155] rounded-lg px-3 text-white"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <textarea
                      rows={2}
                      value={anatSafetyRule}
                      onChange={(e) => setAnatSafetyRule(e.target.value)}
                      placeholder={lang === 'ar' ? 'قاعدة الأمان الجراحي' : 'Surgical Safety Rule'}
                      className="w-full bg-[#0F172A] border border-[#334155] rounded-lg p-2.5 text-xs text-white"
                    />
                    <textarea
                      rows={2}
                      value={anatClinicalUsage}
                      onChange={(e) => setAnatClinicalUsage(e.target.value)}
                      placeholder={lang === 'ar' ? 'التطبيق السريري في الزراعة' : 'Clinical Implant Application'}
                      className="w-full bg-[#0F172A] border border-[#334155] rounded-lg p-2.5 text-xs text-white"
                    />
                  </div>

                  {/* ImageKit URL + Hotspot Placer */}
                  <div className="bg-[#0F172A] border border-[#334155] rounded-xl p-3.5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs font-semibold text-white">
                        {lang === 'ar'
                          ? 'رابط صورة ImageKit وتحديد النقاط التفاعلية (Hotspots)'
                          : 'ImageKit Diagram URL & Interactive Pin Placer'}
                      </div>
                      <span className="text-[11px] font-mono-num text-[#38BDF8]">
                        {anatHotspots.length} {lang === 'ar' ? 'نقاط' : 'pins'}
                      </span>
                    </div>

                    <input
                      type="url"
                      value={anatImageUrl}
                      onChange={(e) => setAnatImageUrl(e.target.value)}
                      placeholder="https://ik.imagekit.io/..."
                      className="w-full min-h-[38px] bg-[#1E293B] border border-[#334155] rounded-lg px-3 text-xs text-slate-200"
                    />

                    <div
                      onClick={handleAnatImageClick}
                      className="relative w-full max-w-md mx-auto rounded-lg overflow-hidden border border-[#334155] cursor-crosshair"
                    >
                      <img
                        src={anatImageUrl || CLINICAL_ASSETS.cbctMandible}
                        alt="Anatomy Diagram Preview"
                        referrerPolicy="no-referrer"
                        className="w-full h-auto block select-none"
                      />
                      {anatHotspots.map((h, i) => (
                        <div
                          key={i}
                          style={{ left: `${h.x_percent}%`, top: `${h.y_percent}%` }}
                          className="absolute -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[#10B981] text-[#0F172A] text-[11px] font-bold flex items-center justify-center border border-white"
                        >
                          {i + 1}
                        </div>
                      ))}
                      {anatPendingCoords && (
                        <div
                          style={{ left: `${anatPendingCoords.x}%`, top: `${anatPendingCoords.y}%` }}
                          className="absolute -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[#38BDF8] text-[#0F172A] text-xs font-bold flex items-center justify-center border-2 border-white"
                        >
                          +
                        </div>
                      )}
                    </div>

                    {anatPendingCoords && (
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 pt-2 border-t border-[#334155]">
                        <input
                          type="text"
                          value={anatHsTitle}
                          onChange={(e) => setAnatHsTitle(e.target.value)}
                          placeholder={`Pin Label (${anatPendingCoords.x}%, ${anatPendingCoords.y}%)`}
                          className="sm:col-span-2 min-h-[38px] bg-[#1E293B] border border-[#334155] rounded-lg px-3 text-xs text-white"
                        />
                        <input
                          type="text"
                          value={anatHsMeasure}
                          onChange={(e) => setAnatHsMeasure(e.target.value)}
                          placeholder="≥ 2.0 mm"
                          className="min-h-[38px] bg-[#1E293B] border border-[#334155] rounded-lg px-3 text-xs font-mono-num text-white"
                        />
                        <select
                          value={anatHsSeverity}
                          onChange={(e) => setAnatHsSeverity(e.target.value as 'safe' | 'caution' | 'critical')}
                          className="min-h-[38px] bg-[#1E293B] border border-[#334155] rounded-lg px-2 text-xs text-white"
                        >
                          <option value="safe">Safe</option>
                          <option value="caution">Caution</option>
                          <option value="critical">Critical</option>
                        </select>
                        <input
                          type="text"
                          value={anatHsNote}
                          onChange={(e) => setAnatHsNote(e.target.value)}
                          placeholder={lang === 'ar' ? 'الملاحظة التشريحية' : 'Anatomical Note'}
                          className="sm:col-span-3 min-h-[38px] bg-[#1E293B] border border-[#334155] rounded-lg px-3 text-xs text-white"
                        />
                        <button
                          type="button"
                          onClick={handleAddAnatHotspot}
                          className="btn-press min-h-[38px] rounded-lg bg-[#10B981] text-[#0F172A] font-bold text-xs"
                        >
                          {lang === 'ar' ? 'تثبيت الدبوس' : 'Attach Pin'}
                        </button>
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-press w-full min-h-[46px] rounded-xl bg-[#38BDF8] text-[#0F172A] font-bold text-sm hover:bg-[#7DD3FC] disabled:opacity-60"
                  >
                    {submitting
                      ? lang === 'ar'
                        ? 'جارٍ الحفظ في Supabase...'
                        : 'Saving to Supabase...'
                      : lang === 'ar'
                        ? 'حفظ البطاقة التشريحية في Supabase'
                        : 'Save Anatomy Card to Supabase'}
                  </button>
                </form>
              )}

              {/* Tab 3: Manage & Delete Lessons */}
              {activeTab === 'manage' && (
                <div className="space-y-3">
                  {levels.map((lvl) => (
                    <div key={lvl.id} className="bg-[#0F172A] border border-[#334155] rounded-xl p-4 space-y-2.5">
                      <div className="text-xs font-bold text-[#38BDF8]">
                        Level {lvl.level_number} · {pickText(lvl.title, lang)}
                      </div>
                      {lvl.lessons.map((lesson) => (
                        <div
                          key={lesson.id}
                          className="flex items-center justify-between gap-3 bg-[#1E293B] border border-[#334155] rounded-lg px-3.5 py-2.5"
                        >
                          <div className="min-w-0">
                            <div className="text-xs sm:text-sm font-semibold text-white truncate">
                              {pickText(lesson.title, lang)}
                            </div>
                            <div className="text-[11px] text-slate-400 font-mono-num">
                              ID: {lesson.id} · {lesson.source === 'supabase' ? 'Supabase' : 'Local Seed'}
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={submitting}
                            onClick={() => handleDeleteLesson(lesson.id)}
                            className="btn-press min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EF4444]/15 border border-[#EF4444]/60 text-[#EF4444] text-xs font-semibold hover:bg-[#EF4444] hover:text-white shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>{lang === 'ar' ? 'حذف' : 'Delete'}</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              )}

              {/* Tab 3: Add Clinical Case */}
              {activeTab === 'case' && (
                <form onSubmit={handleSaveCase} className="space-y-3 text-xs sm:text-sm">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      value={caseTitleAr}
                      onChange={(e) => setCaseTitleAr(e.target.value)}
                      placeholder={lang === 'ar' ? 'عنوان الحالة السريرية' : 'Clinical Case Title'}
                      className="min-h-[42px] bg-[#0F172A] border border-[#334155] rounded-lg px-3 text-white"
                    />
                    <input
                      type="text"
                      value={caseProfileAr}
                      onChange={(e) => setCaseProfileAr(e.target.value)}
                      placeholder={lang === 'ar' ? 'ملف المريض (العمر، ASA)' : 'Patient Profile'}
                      className="min-h-[42px] bg-[#0F172A] border border-[#334155] rounded-lg px-3 text-white"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={caseHistoryAr}
                    onChange={(e) => setCaseHistoryAr(e.target.value)}
                    placeholder={lang === 'ar' ? 'التاريخ الطبي والشكوى' : 'Medical History'}
                    className="w-full bg-[#0F172A] border border-[#334155] rounded-lg p-3 text-white"
                  />
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <input
                      type="text"
                      value={caseTooth}
                      onChange={(e) => setCaseTooth(e.target.value)}
                      placeholder="#36"
                      className="min-h-[42px] bg-[#0F172A] border border-[#334155] rounded-lg px-3 font-mono-num text-white"
                    />
                    <input
                      type="number"
                      step="0.1"
                      value={caseHeight}
                      onChange={(e) => setCaseHeight(e.target.value)}
                      placeholder="Height mm"
                      className="min-h-[42px] bg-[#0F172A] border border-[#334155] rounded-lg px-3 font-mono-num text-white"
                    />
                    <input
                      type="number"
                      step="0.1"
                      value={caseWidth}
                      onChange={(e) => setCaseWidth(e.target.value)}
                      placeholder="Width mm"
                      className="min-h-[42px] bg-[#0F172A] border border-[#334155] rounded-lg px-3 font-mono-num text-white"
                    />
                    <select
                      value={caseDensity}
                      onChange={(e) => setCaseDensity(e.target.value as 'D1' | 'D2' | 'D3' | 'D4')}
                      className="min-h-[42px] bg-[#0F172A] border border-[#334155] rounded-lg px-3 font-mono-num text-white"
                    >
                      <option value="D1">D1</option>
                      <option value="D2">D2</option>
                      <option value="D3">D3</option>
                      <option value="D4">D4</option>
                    </select>
                  </div>
                  <input
                    type="text"
                    value={caseVital}
                    onChange={(e) => setCaseVital(e.target.value)}
                    placeholder={lang === 'ar' ? 'المجاور التشريحي الحرج' : 'Vital Structure'}
                    className="w-full min-h-[42px] bg-[#0F172A] border border-[#334155] rounded-lg px-3 text-white"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-press w-full min-h-[46px] rounded-xl bg-[#10B981] text-[#0F172A] font-bold text-sm"
                  >
                    {lang === 'ar' ? 'حفظ الحالة في Supabase' : 'Save Clinical Case to Supabase'}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
