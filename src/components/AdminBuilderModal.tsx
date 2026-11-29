import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Database,
  FileText,
  Lock,
  RefreshCw,
  Sparkles,
  Tag,
  Trash2,
  WifiOff,
  X,
} from 'lucide-react';
import {
  IMPLANT_MODULE_CATEGORIES,
  extractClinicalMeasurements,
  parseTextbookToClinicalCards,
} from '../lib/clinicalTextParser';
import { buildAnatomyImageUrl } from '../lib/imagekit';
import {
  deleteImplantModule,
  saveImplantModule,
  syncAllAnatomyDiagrams,
  testSupabaseConnection,
  type SyncAnatomyResult,
} from '../lib/implantService';
import type {
  AnatomyDiagram,
  ImplantModule,
  ImplantModuleCategory,
  Lang,
  SupabaseConnectionStatus,
} from '../types/implant';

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

  // Smart Paste & Auto-Structure State
  const [moduleCategory, setModuleCategory] =
    useState<ImplantModuleCategory>('implant_dimensions');
  const [moduleTitleEn, setModuleTitleEn] = useState('');
  const [rawBookText, setRawBookText] = useState('');
  const [publishing, setPublishing] = useState(false);
  const [publishStatus, setPublishStatus] = useState<{
    message: string;
    sectionCount: number;
    measurementCount: number;
  } | null>(null);
  const [publishError, setPublishError] = useState('');

  // Anatomy 1-Click Sync State
  const [syncing, setSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<SyncAnatomyResult | null>(null);

  const runConnectionCheck = () => {
    setConnStatus({ checked: false, connected: false, levelCount: 0, anatomyCount: 0 });
    testSupabaseConnection().then((res) => setConnStatus(res));
  };

  useEffect(() => {
    if (!open) return;
    runConnectionCheck();
  }, [open]);

  const parsedPreview = useMemo(() => {
    if (!rawBookText.trim()) return { sections: [], measurements: [] };
    const sections = parseTextbookToClinicalCards(
      rawBookText,
      moduleCategory,
      moduleTitleEn
    );
    const measurements = extractClinicalMeasurements(rawBookText);
    return { sections, measurements };
  }, [rawBookText, moduleCategory, moduleTitleEn]);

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

  const handleParseAndPublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setPublishError('');
    setPublishStatus(null);

    if (!moduleTitleEn.trim()) {
      setPublishError(
        lang === 'ar'
          ? 'يرجى كتابة عنوان البطاقة بالإنجليزية (title_en).'
          : 'Please enter an English card title (title_en).'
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
      moduleTitleEn
    );
    if (structured.length === 0) {
      setPublishError(
        lang === 'ar'
          ? 'تعذر استخراج نقاط سريرية من النص، تأكد من وجود جمل أو نقاط واضحة.'
          : 'Could not extract structured clinical points from the text.'
      );
      return;
    }

    setPublishing(true);
    const res = await saveImplantModule({
      category: moduleCategory,
      title_en: moduleTitleEn.trim(),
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
              ? 'تم تحويل النص وحفظه في Supabase (implant_modules) بنجاح!'
              : 'Parsed and published to Supabase implant_modules!'
            : lang === 'ar'
              ? 'تم تحويل النص وحفظه محلياً في التطبيق بنجاح (وضع الأوفلاين).'
              : 'Parsed and published locally in the app (Local Mode).',
        sectionCount: structured.length,
        measurementCount: extractClinicalMeasurements(rawBookText).length,
      });
      setModuleTitleEn('');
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

  const totalCurrentLabels = anatomyDiagrams.reduce((sum, d) => sum + d.labels.length, 0);
  const customModules = implantModules.filter((m) => m.source !== 'seed');

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-3xl bg-[#1E293B] border border-[#334155] rounded-2xl max-h-[92dvh] flex flex-col overflow-hidden">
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
                <span>
                  {lang === 'ar' ? 'متصل بـ Supabase' : 'Supabase Connected'}
                </span>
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
              {/* Segmented Switch: Smart Book Text Parser vs Anatomy Sync */}
              <div className="grid grid-cols-2 gap-2 p-1 bg-[#0F172A] border border-[#334155] rounded-xl">
                <button
                  type="button"
                  onClick={() => setAdminTab('paste')}
                  className={`btn-press min-h-[42px] px-3 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors ${
                    adminTab === 'paste'
                      ? 'bg-[#38BDF8] text-[#0F172A]'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <FileText className="w-4 h-4 shrink-0" />
                  <span>إضافة محتوى من نص منسوخ</span>
                </button>

                <button
                  type="button"
                  onClick={() => setAdminTab('anatomy')}
                  className={`btn-press min-h-[42px] px-3 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors ${
                    adminTab === 'anatomy'
                      ? 'bg-[#38BDF8] text-[#0F172A]'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <RefreshCw className="w-4 h-4 shrink-0" />
                  <span>مزامنة لوحات التشريح (20)</span>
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
                        <span>إضافة محتوى من نص منسوخ (Paste Book Text)</span>
                      </h3>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        {lang === 'ar'
                          ? 'الصق أي نص مباشر من كتب زراعة الأسنان وسيتم تقسيمه تلقائياً إلى عناوين ونقاط مركّزة مع استخراج القياسات (mm / RPM / Ncm) وإتاحتها مع النطق الصوتي.'
                          : 'Paste raw dental textbook text to automatically structure headings, concise bullet points, and highlighted clinical measurements.'}
                      </p>
                    </div>

                    {/* Category Selector */}
                    <div className="space-y-2">
                      <label className="block text-xs font-semibold text-slate-300">
                        {lang === 'ar' ? 'تصنيف الموضوع السريري:' : 'Clinical Category:'}
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {IMPLANT_MODULE_CATEGORIES.map((cat) => {
                          const selected = moduleCategory === cat.id;
                          return (
                            <button
                              key={cat.id}
                              type="button"
                              onClick={() => setModuleCategory(cat.id)}
                              className={`btn-press text-start px-3.5 py-2.5 rounded-xl border transition-colors ${
                                selected
                                  ? 'bg-[#38BDF8]/15 border-[#38BDF8] text-white'
                                  : 'bg-[#1E293B] border-[#334155] text-slate-300 hover:border-slate-500'
                              }`}
                            >
                              <div dir="ltr" className="text-xs font-bold text-white">
                                {cat.titleEn}
                              </div>
                              <div className="text-[11px] text-[#38BDF8] mt-0.5">
                                {cat.titleAr}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Title Input */}
                    <div className="space-y-1.5">
                      <label
                        htmlFor="module-title-en"
                        className="block text-xs font-semibold text-slate-300"
                      >
                        {lang === 'ar' ? 'عنوان البطاقة (English Title):' : 'Card Title (title_en):'}
                      </label>
                      <input
                        id="module-title-en"
                        type="text"
                        dir="ltr"
                        value={moduleTitleEn}
                        onChange={(e) => setModuleTitleEn(e.target.value)}
                        placeholder="e.g., Buser 3D Implant Comfort Zones & Spacing"
                        className="w-full min-h-[44px] bg-[#1E293B] border border-[#334155] focus:border-[#38BDF8] rounded-xl px-3.5 text-sm text-white placeholder:text-slate-500 focus:outline-none"
                      />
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
                            : 'Paste Raw Textbook Text:'}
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
                          : 'تحويل وحفظ في التطبيق (Parse & Publish)'}
                      </span>
                    </button>
                  </form>

                  {/* Custom Published Modules List */}
                  {customModules.length > 0 && (
                    <div className="bg-[#0F172A] border border-[#334155] rounded-2xl p-4 space-y-2.5">
                      <div className="text-xs font-bold text-white">
                        {lang === 'ar'
                          ? `البطاقات المنشورة من النصوص (${customModules.length})`
                          : `Published Text Modules (${customModules.length})`}
                      </div>
                      <div className="divide-y divide-[#334155] max-h-[220px] overflow-y-auto">
                        {customModules.map((mod) => (
                          <div
                            key={mod.id}
                            className="py-2.5 flex items-center justify-between gap-3 text-xs"
                          >
                            <div dir="ltr" className="min-w-0">
                              <div className="font-semibold text-white truncate">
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
                  {/* 1-Click Sync All 20 Anatomy Diagrams */}
                  <div className="bg-[#0F172A] border border-[#334155] rounded-2xl p-5 space-y-4">
                    <div className="space-y-1">
                      <h3 className="text-sm sm:text-base font-bold text-white">
                        {lang === 'ar'
                          ? 'المزامنة السريعة لجميع لوحات التشريح'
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
                      className="btn-press w-full min-h-[52px] px-5 py-3 rounded-xl bg-[#38BDF8] hover:bg-[#7DD3FC] text-[#0F172A] font-bold text-sm sm:text-base flex items-center justify-center gap-2.5 disabled:opacity-60"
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

                      <div className="divide-y divide-[#334155] max-h-[240px] overflow-y-auto">
                        {anatomyDiagrams.map((diag) => {
                          const thumbUrl = buildAnatomyImageUrl(diag.slug, 'thumb');
                          const isFailed = syncResult?.failedUrls.includes(thumbUrl) ?? false;
                          return (
                            <div
                              key={diag.id}
                              className="py-2.5 flex items-center justify-between gap-3 text-xs"
                            >
                              <div dir="ltr" className="min-w-0">
                                <div className="font-semibold text-white truncate">
                                  <span className="font-mono-num text-[#38BDF8] me-2">
                                    #{diag.order_index}
                                  </span>
                                  {diag.title_en}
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

