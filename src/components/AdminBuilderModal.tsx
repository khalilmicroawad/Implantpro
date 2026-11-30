import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Crosshair,
  Database,
  FileText,
  Lock,
  Plus,
  RefreshCw,
  Save,
  Sparkles,
  Tag,
  Trash2,
  WifiOff,
  X,
} from 'lucide-react';
import {
  CLINICAL_ROADMAP_STAGES,
  IMPLANT_MODULE_CATEGORIES,
  defaultCategoryForStage,
  extractClinicalMeasurements,
  parseTextbookToClinicalCards,
} from '../lib/clinicalTextParser';
import { buildAnatomyImageUrl } from '../lib/imagekit';
import {
  deleteImplantModule,
  saveImplantModule,
  syncAllAnatomyDiagrams,
  testSupabaseConnection,
  upsertAnatomyDiagramInSupabase,
  type SyncAnatomyResult,
} from '../lib/implantService';
import {
  getDiagramFilename,
  getDiagramTitle,
  type AnatomyDiagram,
  type AnatomyLabelPin,
  type ClinicalStageNumber,
  type ImplantModule,
  type ImplantModuleCategory,
  type Lang,
  type SupabaseConnectionStatus,
} from '../types/implant';
import { PureAnatomyImage } from './PureAnatomyImage';

interface AdminBuilderModalProps {
  open: boolean;
  onClose: () => void;
  anatomyDiagrams: AnatomyDiagram[];
  onDiagramsSynced: (diagrams: AnatomyDiagram[]) => void;
  implantModules: ImplantModule[];
  onModulePublished: (module: ImplantModule) => void;
  onModuleDeleted: (moduleId: string) => void;
  onRefreshData: () => Promise<void>;
  lang: Lang;
}

const ADMIN_PIN = '1234';

export const AdminBuilderModal: React.FC<AdminBuilderModalProps> = ({
  open,
  onClose,
  anatomyDiagrams,
  onDiagramsSynced,
  implantModules,
  onModulePublished,
  onModuleDeleted,
  onRefreshData,
  lang,
}) => {
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [adminTab, setAdminTab] = useState<'paste' | 'anatomy'>('paste');

  const [connStatus, setConnStatus] = useState<SupabaseConnectionStatus>({
    checked: false,
    connected: false,
    levelCount: 0,
    anatomyCount: 0,
  });

  // Textbook Raw Text Auto-Converter State (Stages 2–6)
  const [targetStage, setTargetStage] = useState<ClinicalStageNumber>(2);
  const [moduleCategory, setModuleCategory] = useState<ImplantModuleCategory>('implant_dimensions');
  const [moduleTitleEn, setModuleTitleEn] = useState('');
  const [moduleSummaryAr, setModuleSummaryAr] = useState('');
  const [rawBookText, setRawBookText] = useState('');
  const [publishing, setPublishing] = useState(false);
  const [publishStatus, setPublishStatus] = useState<{
    message: string;
    sectionCount: number;
    measurementCount: number;
  } | null>(null);
  const [publishError, setPublishError] = useState('');

  // Stage 1 Anatomy Sync & Visual Coordinate Pin Editor State
  const [syncing, setSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<SyncAnatomyResult | null>(null);
  const [selectedDiagramId, setSelectedDiagramId] = useState<string>('');
  const [editablePins, setEditablePins] = useState<AnatomyLabelPin[]>([]);
  const [activePinIndex, setActivePinIndex] = useState<number>(0);
  const [savingPins, setSavingPins] = useState(false);
  const [pinSaveMsg, setPinSaveMsg] = useState<string>('');
  const imageCanvasRef = useRef<HTMLDivElement | null>(null);

  const runConnectionCheck = () => {
    setConnStatus({ checked: false, connected: false, levelCount: 0, anatomyCount: 0 });
    testSupabaseConnection().then((res) => setConnStatus(res));
  };

  useEffect(() => {
    if (!open) return;
    runConnectionCheck();
  }, [open]);

  // Initialize selected diagram for visual pin editor
  useEffect(() => {
    if (anatomyDiagrams.length === 0) return;
    const match =
      anatomyDiagrams.find((d) => d.id === selectedDiagramId) ?? anatomyDiagrams[0];
    if (match) {
      if (match.id !== selectedDiagramId) {
        setSelectedDiagramId(match.id);
      }
      setEditablePins(match.labels.map((l) => ({ ...l })));
      setActivePinIndex(0);
      setPinSaveMsg('');
    }
  }, [anatomyDiagrams, selectedDiagramId]);

  const selectedDiagram = useMemo(
    () => anatomyDiagrams.find((d) => d.id === selectedDiagramId) ?? anatomyDiagrams[0] ?? null,
    [anatomyDiagrams, selectedDiagramId]
  );

  const parsedPreview = useMemo(() => {
    if (!rawBookText.trim()) return { sections: [], measurements: [] };
    const sections = parseTextbookToClinicalCards(
      rawBookText,
      moduleCategory,
      moduleTitleEn,
      moduleSummaryAr
    );
    const measurements = extractClinicalMeasurements(rawBookText);
    return { sections, measurements };
  }, [rawBookText, moduleCategory, moduleTitleEn, moduleSummaryAr]);

  if (!open) return null;

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === ADMIN_PIN) {
      setUnlocked(true);
      setPinError('');
    } else {
      setPinError(
        lang === 'ar' ? 'رمز PIN غير صحيح (الافتراضي: 1234)' : 'Invalid PIN (Default: 1234)'
      );
    }
  };

  const handleStageChange = (stage: ClinicalStageNumber) => {
    setTargetStage(stage);
    setModuleCategory(defaultCategoryForStage(stage));
  };

  const handleParseAndPublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setPublishError('');
    setPublishStatus(null);

    if (!moduleTitleEn.trim()) {
      setPublishError(
        lang === 'ar'
          ? 'يرجى كتابة عنوان الدرس بالإنجليزية (title_en).'
          : 'Please enter an English lesson title (title_en).'
      );
      return;
    }

    if (!rawBookText.trim()) {
      setPublishError(
        lang === 'ar'
          ? 'يرجى لصق النص المنسوخ من الكتاب أولاً.'
          : 'Please paste textbook text first.'
      );
      return;
    }

    const structured = parseTextbookToClinicalCards(
      rawBookText,
      moduleCategory,
      moduleTitleEn,
      moduleSummaryAr
    );
    if (structured.length === 0) {
      setPublishError(
        lang === 'ar'
          ? 'تعذر استخراج نقاط سريرية من النص، تأكد من وجود جمل أو نقاط واضحة.'
          : 'Could not extract structured clinical points from the text.'
      );
      return;
    }

    const existingInStage = implantModules.filter((m) => m.stage_number === targetStage);
    const nextOrderIndex =
      existingInStage.length > 0
        ? Math.max(...existingInStage.map((m) => m.order_index)) + 1
        : 1;

    setPublishing(true);
    const res = await saveImplantModule({
      stage_number: targetStage,
      order_index: nextOrderIndex,
      category: moduleCategory,
      title_en: moduleTitleEn.trim(),
      summary_ar: moduleSummaryAr.trim() || undefined,
      raw_text: rawBookText.trim(),
      structured_content: structured,
    });
    setPublishing(false);

    if (res.success) {
      onModulePublished(res.module);
      setPublishStatus({
        message:
          res.savedTo === 'supabase'
            ? lang === 'ar'
              ? `تم تحويل النص وحفظه في المرحلة ${targetStage} (Supabase) بنجاح!`
              : `Parsed and saved to Stage ${targetStage} (Supabase)!`
            : lang === 'ar'
              ? `تم تحويل النص وحفظه في المرحلة ${targetStage} محلياً بنجاح.`
              : `Parsed and saved locally to Stage ${targetStage}.`,
        sectionCount: structured.length,
        measurementCount: extractClinicalMeasurements(rawBookText).length,
      });
      setModuleTitleEn('');
      setModuleSummaryAr('');
      setRawBookText('');
    }
  };

  const handleDeleteModule = async (id: string) => {
    await deleteImplantModule(id);
    onModuleDeleted(id);
  };

  const handleSyncAllDiagrams = async () => {
    setSyncing(true);
    setSyncResult(null);
    const res = await syncAllAnatomyDiagrams();
    setSyncing(false);
    setSyncResult(res);

    if (res.success) {
      onDiagramsSynced(res.diagrams);
      runConnectionCheck();
      await onRefreshData();
    }
  };

  const handleSelectDiagramForEdit = (diagId: string) => {
    setSelectedDiagramId(diagId);
    const match = anatomyDiagrams.find((d) => d.id === diagId);
    if (match) {
      setEditablePins(match.labels.map((l) => ({ ...l })));
      setActivePinIndex(0);
      setPinSaveMsg('');
    }
  };

  const handleCanvasClickPlacePin = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const clickX = ((e.clientX - rect.left) / rect.width) * 100;
    const clickY = ((e.clientY - rect.top) / rect.height) * 100;

    if (editablePins.length === 0) {
      const newPin: AnatomyLabelPin = {
        id: `pin-${Date.now()}`,
        label_en: 'New Anatomical Landmark',
        label_ar: 'معلم تشريحي جديد',
        box_x: Math.max(0, Math.min(82, Math.round(clickX - 9))),
        box_y: Math.max(0, Math.min(92, Math.round(clickY - 4))),
        width: 18,
        height: 8,
      };
      setEditablePins([newPin]);
      setActivePinIndex(0);
      return;
    }

    const idx = Math.max(0, Math.min(editablePins.length - 1, activePinIndex));
    const currentPin = editablePins[idx];
    const w = currentPin.width ?? 18;
    const h = currentPin.height ?? 8;

    const nextBoxX = Math.max(0, Math.min(100 - w, Math.round(clickX - w / 2)));
    const nextBoxY = Math.max(0, Math.min(100 - h, Math.round(clickY - h / 2)));

    setEditablePins((prev) =>
      prev.map((pin, pIdx) =>
        pIdx === idx ? { ...pin, box_x: nextBoxX, box_y: nextBoxY } : pin
      )
    );
  };

  const handleAddPin = () => {
    const newPin: AnatomyLabelPin = {
      id: `pin-${Date.now()}`,
      label_en: `Landmark ${editablePins.length + 1}`,
      label_ar: `معلم ${editablePins.length + 1}`,
      box_x: 10,
      box_y: Math.min(86, 12 + editablePins.length * 10),
      width: 20,
      height: 8,
    };
    const nextList = [...editablePins, newPin];
    setEditablePins(nextList);
    setActivePinIndex(nextList.length - 1);
    setPinSaveMsg('');
  };

  const handleUpdatePinField = (
    idx: number,
    field: keyof AnatomyLabelPin,
    value: string | number
  ) => {
    setEditablePins((prev) =>
      prev.map((pin, pIdx) => (pIdx === idx ? { ...pin, [field]: value } : pin))
    );
    setPinSaveMsg('');
  };

  const handleDeletePin = (idx: number) => {
    setEditablePins((prev) => prev.filter((_, pIdx) => pIdx !== idx));
    setActivePinIndex((curr) => Math.max(0, curr > idx ? curr - 1 : curr));
    setPinSaveMsg('');
  };

  const handleSaveDiagramPins = async () => {
    if (!selectedDiagram) return;
    setSavingPins(true);
    setPinSaveMsg('');

    const res = await upsertAnatomyDiagramInSupabase({
      id: selectedDiagram.id,
      slug: selectedDiagram.slug,
      category: selectedDiagram.category,
      title_ar: selectedDiagram.title_ar,
      title_en: selectedDiagram.title_en,
      order_index: selectedDiagram.order_index,
      labels: editablePins,
    });

    setSavingPins(false);

    if (res.success) {
      const updatedDiagrams = anatomyDiagrams.map((d) =>
        d.id === selectedDiagram.id
          ? { ...d, id: res.diagramId || d.id, labels: editablePins }
          : d
      );
      onDiagramsSynced(updatedDiagrams);
      setPinSaveMsg(
        res.savedTo === 'supabase'
          ? lang === 'ar'
            ? '✅ تم حفظ إحداثيات الدبابيس في Supabase بنجاح'
            : '✅ Saved pin coordinates to Supabase'
          : lang === 'ar'
            ? '✅ تم حفظ إحداثيات الدبابيس محلياً بنجاح'
            : '✅ Saved pin coordinates locally'
      );
    }
  };

  const totalCurrentLabels = anatomyDiagrams.reduce((sum, d) => sum + d.labels.length, 0);
  const customModules = implantModules.filter((m) => m.source !== 'seed');
  const stage2to6List = CLINICAL_ROADMAP_STAGES.filter((s) => s.stage_number >= 2);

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
              <span>{lang === 'ar' ? 'لوحة المزامنة والإدارة' : 'Admin Content Studio'}</span>
            </h2>

            {!connStatus.checked ? (
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                <Database className="w-3.5 h-3.5" />
                {lang === 'ar' ? 'جارٍ فحص الاتصال...' : 'Checking connection...'}
              </span>
            ) : connStatus.connected ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#10B981]/15 border border-[#10B981]/50 text-[#10B981] text-xs font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>{lang === 'ar' ? 'متصل بـ Supabase' : 'Supabase Connected'}</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-500/15 border border-amber-500/40 text-amber-300 text-xs font-semibold">
                <WifiOff className="w-3.5 h-3.5 shrink-0" />
                <span>وضع الأوفلاين (Local Mode)</span>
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
                {lang === 'ar' ? 'فتح لوحة الإدارة' : 'Unlock Admin Panel'}
              </button>
            </form>
          ) : (
            <div className="space-y-5">
              {/* Segmented Switch: Textbook Raw Text Auto-Converter (Stages 2-6) vs Stage 1 Pin Editor & Sync */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-1 bg-[#0F172A] border border-[#334155] rounded-xl">
                <button
                  type="button"
                  onClick={() => setAdminTab('paste')}
                  className={`btn-press min-h-[44px] px-3 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors ${
                    adminTab === 'paste'
                      ? 'bg-[#38BDF8] text-[#0F172A]'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <FileText className="w-4 h-4 shrink-0" />
                  <span>
                    {lang === 'ar'
                      ? 'محوّل نصوص الكتب (Stages 2–6)'
                      : 'Textbook Auto-Converter (Stages 2–6)'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setAdminTab('anatomy')}
                  className={`btn-press min-h-[44px] px-3 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors ${
                    adminTab === 'anatomy'
                      ? 'bg-[#38BDF8] text-[#0F172A]'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Crosshair className="w-4 h-4 shrink-0" />
                  <span>
                    {lang === 'ar'
                      ? 'المرحلة 1: التشريح ومحرّر الدبابيس'
                      : 'Stage 1: Anatomy & Pin Editor'}
                  </span>
                </button>
              </div>

              {adminTab === 'paste' ? (
                <div className="space-y-5">
                  <form
                    onSubmit={handleParseAndPublish}
                    className="bg-[#0F172A] border border-[#334155] rounded-2xl p-5 space-y-4"
                  >
                    <div className="space-y-1">
                      <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-[#38BDF8]" />
                        <span>Textbook Raw Text Auto-Converter (Stages 2–6)</span>
                      </h3>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        {lang === 'ar'
                          ? 'اختر المرحلة المستهدفة (Stage 2–6)، ثم الصق فقرات الكتاب ليتم تحويلها تلقائياً إلى بطاقات سريرية مع استخراج القياسات والمصطلحات الإنجليزية.'
                          : 'Select the target Stage (Stage 2 through Stage 6), paste textbook paragraphs, and publish structured clinical cards into implant_modules.'}
                      </p>
                    </div>

                    {/* Target Stage Dropdown (Stage 2 through Stage 6) + Category Selector */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="target-stage-select"
                          className="block text-xs font-semibold text-slate-300"
                        >
                          {lang === 'ar' ? 'المرحلة المستهدفة (Target Stage):' : 'Target Stage (Stage 2–6):'}
                        </label>
                        <select
                          id="target-stage-select"
                          value={targetStage}
                          onChange={(e) =>
                            handleStageChange(Number(e.target.value) as ClinicalStageNumber)
                          }
                          className="w-full min-h-[44px] bg-[#1E293B] border border-[#334155] focus:border-[#38BDF8] rounded-xl px-3 text-xs sm:text-sm text-white focus:outline-none"
                        >
                          {stage2to6List.map((st) => (
                            <option key={st.stage_number} value={st.stage_number}>
                              Stage {st.stage_number}: {st.title_en}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="module-category-select"
                          className="block text-xs font-semibold text-slate-300"
                        >
                          {lang === 'ar' ? 'التصنيف الفرعي (Category):' : 'Module Category:'}
                        </label>
                        <select
                          id="module-category-select"
                          value={moduleCategory}
                          onChange={(e) =>
                            setModuleCategory(e.target.value as ImplantModuleCategory)
                          }
                          className="w-full min-h-[44px] bg-[#1E293B] border border-[#334155] focus:border-[#38BDF8] rounded-xl px-3 text-xs sm:text-sm text-white focus:outline-none"
                        >
                          {IMPLANT_MODULE_CATEGORIES.map((cat) => (
                            <option key={cat.id} value={cat.id}>
                              {cat.titleEn}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Title Input (EN) + Arabic Context Summary */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="module-title-en"
                          className="block text-xs font-semibold text-slate-300"
                        >
                          {lang === 'ar' ? 'عنوان الدرس بالإنجليزية (title_en):' : 'Lesson Title (title_en):'}
                        </label>
                        <input
                          id="module-title-en"
                          type="text"
                          dir="ltr"
                          value={moduleTitleEn}
                          onChange={(e) => setModuleTitleEn(e.target.value)}
                          placeholder="e.g., Buser 3D Implant Comfort Zones"
                          className="w-full min-h-[44px] bg-[#1E293B] border border-[#334155] focus:border-[#38BDF8] rounded-xl px-3.5 text-sm text-white placeholder:text-slate-500 focus:outline-none"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="module-summary-ar"
                          className="block text-xs font-semibold text-slate-300"
                        >
                          {lang === 'ar'
                            ? 'توضيح عربي مختصر للدرس (اختياري):'
                            : 'Arabic Explanatory Context (Optional):'}
                        </label>
                        <input
                          id="module-summary-ar"
                          type="text"
                          dir="rtl"
                          value={moduleSummaryAr}
                          onChange={(e) => setModuleSummaryAr(e.target.value)}
                          placeholder="مثال: خطوات تحديد مقاس الغرسة والمسافات الآمنة..."
                          className="w-full min-h-[44px] bg-[#1E293B] border border-[#334155] focus:border-[#38BDF8] rounded-xl px-3.5 text-sm text-white placeholder:text-slate-500 focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* Large Paste Textarea */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor="raw-book-text"
                          className="block text-xs font-semibold text-slate-300"
                        >
                          {lang === 'ar'
                            ? 'الصق نص الكتاب هنا (Raw Textbook Text):'
                            : 'Paste Raw Textbook Paragraphs:'}
                        </label>
                        {rawBookText.trim() && (
                          <span className="font-mono-num text-[11px] text-[#38BDF8]">
                            {parsedPreview.sections.length} sections ·{' '}
                            {parsedPreview.measurements.length} measurements
                          </span>
                        )}
                      </div>
                      <textarea
                        id="raw-book-text"
                        dir="ltr"
                        rows={7}
                        value={rawBookText}
                        onChange={(e) => setRawBookText(e.target.value)}
                        placeholder={`Example:\nSafe Inter-Implant & Tooth Clearances:\n- Leave at least 1.5 mm between implant and adjacent natural tooth.\n- Maintain 3.0 mm minimum spacing between two adjacent implants.\n- Keep 2.0 mm buccal bone thickness and stay 2.0 mm above IAN.\nTip: Drilling speed 800 rpm with 35 Ncm final insertion torque.`}
                        className="w-full bg-[#1E293B] border border-[#334155] focus:border-[#38BDF8] rounded-xl p-3.5 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none leading-relaxed"
                      />
                    </div>

                    {/* Detected Measurements Preview */}
                    {parsedPreview.measurements.length > 0 && (
                      <div dir="ltr" className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] text-slate-400 me-1">Auto-detected:</span>
                        {parsedPreview.measurements.slice(0, 8).map((m) => (
                          <span
                            key={m}
                            className="px-2 py-0.5 rounded-full bg-[#38BDF8]/15 border border-[#38BDF8]/40 text-[#38BDF8] font-mono-num text-[11px] font-semibold"
                          >
                            {m}
                          </span>
                        ))}
                      </div>
                    )}

                    {publishError && (
                      <div className="rounded-xl bg-[#450A0A]/60 border border-[#EF4444]/60 px-3.5 py-2.5 text-xs text-red-100">
                        {publishError}
                      </div>
                    )}

                    {publishStatus && (
                      <div className="rounded-xl bg-[#064E3B]/45 border border-[#10B981] px-4 py-3 text-xs text-emerald-100 flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold text-[#10B981]">{publishStatus.message}</span>
                        <span className="font-mono-num">
                          {publishStatus.sectionCount} Sections · {publishStatus.measurementCount} Measurements
                        </span>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={publishing}
                      className="btn-press w-full min-h-[50px] px-5 py-3 rounded-xl bg-[#10B981] hover:bg-emerald-400 text-[#0F172A] font-extrabold text-sm flex items-center justify-center gap-2 disabled:opacity-60"
                    >
                      <Sparkles className="w-4 h-4 shrink-0" />
                      <span>
                        {publishing
                          ? lang === 'ar'
                            ? 'جارٍ التحويل والحفظ...'
                            : 'Parsing & Publishing...'
                          : `تحويل وحفظ في المرحلة ${targetStage} (Parse & Publish)`}
                      </span>
                    </button>
                  </form>

                  {/* Custom Published Modules List */}
                  {customModules.length > 0 && (
                    <div className="bg-[#0F172A] border border-[#334155] rounded-2xl p-4 space-y-2.5">
                      <div className="text-xs font-bold text-white">
                        {lang === 'ar'
                          ? `الدروس المنشورة من النصوص (${customModules.length})`
                          : `Published Textbook Lessons (${customModules.length})`}
                      </div>
                      <div className="divide-y divide-[#334155] max-h-[220px] overflow-y-auto">
                        {customModules.map((mod) => (
                          <div
                            key={mod.id}
                            className="py-2.5 flex items-center justify-between gap-3 text-xs"
                          >
                            <div dir="ltr" className="min-w-0">
                              <div className="font-semibold text-white truncate">
                                <span className="text-[#38BDF8] font-mono-num me-2">
                                  Stage {mod.stage_number}
                                </span>
                                {mod.title_en}
                              </div>
                              <div className="text-[11px] text-slate-400">
                                {mod.category} · {mod.structured_content.length} sections
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleDeleteModule(mod.id)}
                              aria-label={`Delete ${mod.title_en}`}
                              className="btn-press min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg bg-[#1E293B] border border-[#334155] text-slate-300 hover:border-[#EF4444] hover:text-[#EF4444]"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-5">
                  {/* Visual Coordinate Pin Editor for Stage 1 (anatomy_diagrams) */}
                  <div className="bg-[#0F172A] border border-[#334155] rounded-2xl p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                          <Crosshair className="w-4 h-4 text-[#38BDF8]" />
                          <span>
                            {lang === 'ar'
                              ? 'محرر إحداثيات دبابيس التشريح (Stage 1 Pin Editor)'
                              : 'Stage 1 Visual Coordinate Pin Editor (anatomy_diagrams)'}
                          </span>
                        </h3>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {lang === 'ar'
                            ? 'اختر اللوحة والتسمية، ثم اضغط على الصورة لتحديد إحداثيات الصندوق (%).'
                            : 'Select a plate and pin, then click anywhere on the diagram to place its mask box (%).'}
                        </p>
                      </div>

                      <select
                        aria-label="Select Anatomy Diagram"
                        dir="ltr"
                        value={selectedDiagram?.id ?? ''}
                        onChange={(e) => handleSelectDiagramForEdit(e.target.value)}
                        className="min-h-[40px] bg-[#1E293B] border border-[#334155] focus:border-[#38BDF8] rounded-xl px-3 text-xs text-white focus:outline-none"
                      >
                        {anatomyDiagrams.map((d) => (
                          <option key={d.id} value={d.id}>
                            #{d.order_index} — {getDiagramTitle(d)} ({d.labels.length} pins)
                          </option>
                        ))}
                      </select>
                    </div>

                    {selectedDiagram && (
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                        {/* Interactive Image Click Canvas */}
                        <div className="lg:col-span-7 bg-[#1E293B] border border-[#334155] rounded-xl p-2">
                          <div
                            ref={imageCanvasRef}
                            onClick={handleCanvasClickPlacePin}
                            className="relative inline-block w-full cursor-crosshair select-none overflow-hidden rounded-lg"
                          >
                            <PureAnatomyImage
                              diagram={selectedDiagram}
                              mode="highres"
                              alt={getDiagramTitle(selectedDiagram)}
                              className="w-full h-auto block"
                            />
                            {editablePins.map((pin, idx) => {
                              const isActive = idx === activePinIndex;
                              return (
                                <button
                                  key={pin.id}
                                  type="button"
                                  onClick={(ev) => {
                                    ev.stopPropagation();
                                    setActivePinIndex(idx);
                                  }}
                                  style={{
                                    left: `${pin.box_x}%`,
                                    top: `${pin.box_y}%`,
                                    width: `${pin.width ?? 18}%`,
                                    height: `${pin.height ?? 8}%`,
                                  }}
                                  className={`absolute rounded border-2 flex items-center justify-center px-1 text-[10px] font-bold transition-all overflow-hidden ${
                                    isActive
                                      ? 'bg-[#38BDF8]/35 border-[#38BDF8] text-white ring-2 ring-[#38BDF8]'
                                      : 'bg-[#0F172A]/75 border-amber-400/80 text-amber-200'
                                  }`}
                                >
                                  <span className="truncate">
                                    #{idx + 1} {pin.label_en}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Pin List & Coordinate Inputs */}
                        <div className="lg:col-span-5 space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-200">
                              Pins ({editablePins.length})
                            </span>
                            <button
                              type="button"
                              onClick={handleAddPin}
                              className="btn-press min-h-[34px] px-3 rounded-lg bg-[#1E293B] border border-[#334155] hover:border-[#38BDF8] text-xs font-semibold text-[#38BDF8] inline-flex items-center gap-1"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>Add Pin</span>
                            </button>
                          </div>

                          <div className="space-y-2 max-h-[260px] overflow-y-auto pe-1">
                            {editablePins.map((pin, idx) => {
                              const isActive = idx === activePinIndex;
                              return (
                                <div
                                  key={pin.id}
                                  onClick={() => setActivePinIndex(idx)}
                                  className={`rounded-xl border p-2.5 space-y-2 cursor-pointer transition-colors ${
                                    isActive
                                      ? 'bg-[#1E293B] border-[#38BDF8]'
                                      : 'bg-[#1E293B]/60 border-[#334155]'
                                  }`}
                                >
                                  <div className="flex items-center gap-2">
                                    <span className="font-mono-num text-xs font-bold text-[#38BDF8]">
                                      #{idx + 1}
                                    </span>
                                    <input
                                      type="text"
                                      dir="ltr"
                                      value={pin.label_en}
                                      onChange={(e) =>
                                        handleUpdatePinField(idx, 'label_en', e.target.value)
                                      }
                                      className="flex-1 min-h-[32px] bg-[#0F172A] border border-[#334155] rounded-lg px-2 text-xs text-white focus:border-[#38BDF8] focus:outline-none"
                                    />
                                    <button
                                      type="button"
                                      onClick={(ev) => {
                                        ev.stopPropagation();
                                        handleDeletePin(idx);
                                      }}
                                      aria-label="Remove pin"
                                      className="min-h-[32px] min-w-[32px] flex items-center justify-center rounded-lg text-slate-400 hover:text-[#EF4444]"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>

                                  <div dir="ltr" className="grid grid-cols-4 gap-1.5 text-[10px]">
                                    <label className="space-y-0.5">
                                      <span className="text-slate-400">X%</span>
                                      <input
                                        type="number"
                                        min={0}
                                        max={98}
                                        value={pin.box_x}
                                        onChange={(e) =>
                                          handleUpdatePinField(idx, 'box_x', Number(e.target.value))
                                        }
                                        className="w-full bg-[#0F172A] border border-[#334155] rounded px-1.5 py-1 text-white font-mono-num"
                                      />
                                    </label>
                                    <label className="space-y-0.5">
                                      <span className="text-slate-400">Y%</span>
                                      <input
                                        type="number"
                                        min={0}
                                        max={98}
                                        value={pin.box_y}
                                        onChange={(e) =>
                                          handleUpdatePinField(idx, 'box_y', Number(e.target.value))
                                        }
                                        className="w-full bg-[#0F172A] border border-[#334155] rounded px-1.5 py-1 text-white font-mono-num"
                                      />
                                    </label>
                                    <label className="space-y-0.5">
                                      <span className="text-slate-400">W%</span>
                                      <input
                                        type="number"
                                        min={4}
                                        max={98}
                                        value={pin.width ?? 18}
                                        onChange={(e) =>
                                          handleUpdatePinField(idx, 'width', Number(e.target.value))
                                        }
                                        className="w-full bg-[#0F172A] border border-[#334155] rounded px-1.5 py-1 text-white font-mono-num"
                                      />
                                    </label>
                                    <label className="space-y-0.5">
                                      <span className="text-slate-400">H%</span>
                                      <input
                                        type="number"
                                        min={3}
                                        max={98}
                                        value={pin.height ?? 8}
                                        onChange={(e) =>
                                          handleUpdatePinField(
                                            idx,
                                            'height',
                                            Number(e.target.value)
                                          )
                                        }
                                        className="w-full bg-[#0F172A] border border-[#334155] rounded px-1.5 py-1 text-white font-mono-num"
                                      />
                                    </label>
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          {pinSaveMsg && (
                            <div className="rounded-xl bg-[#064E3B]/45 border border-[#10B981] px-3 py-2 text-xs text-emerald-100 font-semibold">
                              {pinSaveMsg}
                            </div>
                          )}

                          <button
                            type="button"
                            disabled={savingPins}
                            onClick={handleSaveDiagramPins}
                            className="btn-press w-full min-h-[44px] px-4 rounded-xl bg-[#10B981] hover:bg-emerald-400 text-[#0F172A] font-extrabold text-xs sm:text-sm inline-flex items-center justify-center gap-2 disabled:opacity-60"
                          >
                            <Save className="w-4 h-4" />
                            <span>
                              {savingPins
                                ? lang === 'ar'
                                  ? 'جارٍ الحفظ...'
                                  : 'Saving...'
                                : lang === 'ar'
                                  ? 'حفظ إحداثيات الدبابيس'
                                  : 'Save Pin Coordinates'}
                            </span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 1-Click Sync All 20 Anatomy Diagrams */}
                  <div className="bg-[#0F172A] border border-[#334155] rounded-2xl p-5 space-y-4">
                    <div className="space-y-1">
                      <h3 className="text-sm sm:text-base font-bold text-white">
                        {lang === 'ar'
                          ? 'المزامنة السريعة لجميع لوحات التشريح (20)'
                          : '1-Click Anatomy Diagrams Sync'}
                      </h3>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        {lang === 'ar'
                          ? 'يجلب جميع اللوحات من جدول anatomy_diagrams في Supabase ويتحقق من روابط ImageKit.'
                          : 'Fetches all records from Supabase anatomy_diagrams and verifies ImageKit URLs.'}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={syncing}
                      onClick={handleSyncAllDiagrams}
                      className="btn-press w-full min-h-[50px] px-5 py-3 rounded-xl bg-[#38BDF8] hover:bg-[#7DD3FC] text-[#0F172A] font-bold text-sm flex items-center justify-center gap-2.5 disabled:opacity-60"
                    >
                      <RefreshCw className={`w-5 h-5 shrink-0 ${syncing ? 'animate-spin' : ''}`} />
                      <span>
                        {syncing
                          ? lang === 'ar'
                            ? 'جارٍ المزامنة والتحقق...'
                            : 'Syncing & Verifying...'
                          : 'مزامنة وتحميل جميع صور التشريح دفعة واحدة (Sync All 20 Anatomy Diagrams)'}
                      </span>
                    </button>

                    {syncResult ? (
                      syncResult.success ? (
                        <div className="bg-[#064E3B]/45 border border-[#10B981] rounded-xl p-4 space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-sm font-bold text-[#10B981]">
                              {syncResult.localMode
                                ? `وضع الأوفلاين (Local Mode) · ✅ ${syncResult.diagrams.length} Diagrams Ready`
                                : `✅ ${syncResult.diagrams.length} Diagrams Synced & Ready`}
                            </span>
                            <span className="font-mono-num text-xs text-emerald-200">
                              {syncResult.totalLabels} Labels · ImageKit{' '}
                              {syncResult.verifiedImageKitCount}/{syncResult.diagrams.length} OK
                            </span>
                          </div>
                        </div>
                      ) : (
                        <div
                          dir="ltr"
                          className="bg-[#450A0A]/50 border border-[#EF4444] rounded-xl p-4 text-xs font-mono-num text-red-100 break-all"
                        >
                          Sync failed: {syncResult.error}
                        </div>
                      )
                    ) : (
                      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#1E293B] border border-[#334155] rounded-xl px-4 py-3 text-xs">
                        <span className="text-slate-300">
                          {lang === 'ar' ? 'الحالة الحالية في التطبيق:' : 'Currently Loaded:'}
                        </span>
                        <span className="font-mono-num font-bold text-[#38BDF8]">
                          {anatomyDiagrams.length} Diagrams · {totalCurrentLabels} Labels
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Read-Only Synced Inventory */}
                  {anatomyDiagrams.length > 0 && (
                    <div className="bg-[#0F172A] border border-[#334155] rounded-2xl p-4 space-y-2.5">
                      <div className="flex items-center justify-between text-xs font-bold text-white">
                        <span>
                          {lang === 'ar'
                            ? `لوحات التشريح المحملة (${anatomyDiagrams.length})`
                            : `Loaded Anatomy Diagrams (${anatomyDiagrams.length})`}
                        </span>
                        <span className="font-mono-num text-slate-400">ImageKit Verified</span>
                      </div>

                      <div className="divide-y divide-[#334155] max-h-[200px] overflow-y-auto">
                        {anatomyDiagrams.map((diag) => {
                          const thumbUrl = buildAnatomyImageUrl(getDiagramFilename(diag), 'thumb');
                          const isFailed = syncResult?.failedUrls.includes(thumbUrl) ?? false;
                          return (
                            <div
                              key={diag.id}
                              className="py-2 flex items-center justify-between gap-3 text-xs"
                            >
                              <div dir="ltr" className="min-w-0">
                                <div className="font-semibold text-white truncate">
                                  <span className="font-mono-num text-[#38BDF8] me-2">
                                    #{diag.order_index}
                                  </span>
                                  {getDiagramTitle(diag)}
                                </div>
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#1E293B] border border-[#334155] font-mono-num text-[11px] text-slate-200">
                                  <Tag className="w-3 h-3 text-[#38BDF8]" />
                                  {diag.labels.length}
                                </span>
                                <span
                                  className={`text-[11px] font-mono-num font-semibold ${
                                    isFailed ? 'text-[#EF4444]' : 'text-[#10B981]'
                                  }`}
                                >
                                  {isFailed ? 'ERR' : 'OK'}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
