import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Database,
  Lock,
  RefreshCw,
  Tag,
  WifiOff,
  X,
} from 'lucide-react';
import { buildAnatomyImageUrl } from '../lib/imagekit';
import {
  syncAllAnatomyDiagrams,
  testSupabaseConnection,
  type SyncAnatomyResult,
} from '../lib/implantService';
import type {
  AnatomyDiagram,
  Lang,
  SupabaseConnectionStatus,
} from '../types/implant';

interface AdminBuilderModalProps {
  open: boolean;
  onClose: () => void;
  anatomyDiagrams: AnatomyDiagram[];
  onDiagramsSynced: (diagrams: AnatomyDiagram[]) => void;
  onRefreshData: () => Promise<void>;
  lang: Lang;
}

const ADMIN_PIN = '1234';

export const AdminBuilderModal: React.FC<AdminBuilderModalProps> = ({
  open,
  onClose,
  anatomyDiagrams,
  onDiagramsSynced,
  onRefreshData,
  lang,
}) => {
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  const [connStatus, setConnStatus] = useState<SupabaseConnectionStatus>({
    checked: false,
    connected: false,
    levelCount: 0,
    anatomyCount: 0,
  });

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
              <span>{lang === 'ar' ? 'لوحة المزامنة والإدارة' : 'Admin Sync Panel'}</span>
            </h2>

            {/* Connection Status Badge */}
            {!connStatus.checked ? (
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                <Database className="w-3.5 h-3.5" />
                {lang === 'ar' ? 'جارٍ فحص جدول anatomy_diagrams...' : 'Querying anatomy_diagrams...'}
              </span>
            ) : connStatus.connected ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#10B981]/15 border border-[#10B981]/50 text-[#10B981] text-xs font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {lang === 'ar'
                    ? `متصل بـ anatomy_diagrams (${connStatus.anatomyCount} صف)`
                    : `Connected: anatomy_diagrams (${connStatus.anatomyCount} rows)`}
                </span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-500/15 border border-amber-500/40 text-amber-300 text-xs font-semibold">
                <WifiOff className="w-3.5 h-3.5 shrink-0" />
                <span>وضع الأوفلاين (Local Mode)</span>
              </span>
            )}

            <button
              type="button"
              onClick={runConnectionCheck}
              title={lang === 'ar' ? 'إعادة فحص الاتصال' : 'Re-test Supabase connection'}
              className="btn-press min-h-[30px] px-2 py-1 rounded-md bg-[#0F172A] border border-[#334155] text-[11px] text-slate-300 hover:border-[#38BDF8] inline-flex items-center gap-1"
            >
              <RefreshCw className="w-3 h-3" />
              <span>{lang === 'ar' ? 'فحص' : 'Test'}</span>
            </button>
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

        {/* Subtle Local Mode Info Strip (Zero-Crash Graceful Fallback) */}
        {connStatus.checked && !connStatus.connected && (
          <div className="px-5 py-2 bg-[#0F172A] border-b border-[#334155] text-[11px] text-slate-400 flex flex-wrap items-center justify-between gap-2">
            <span>
              {lang === 'ar'
                ? 'وضع الأوفلاين (Local Mode): تم تفعيل مجموعة الـ 20 لوحة تشريحية المدمجة مع ImageKit تلقائياً.'
                : 'وضع الأوفلاين (Local Mode): Built-in 20 ImageKit anatomy diagrams loaded automatically.'}
            </span>
            <span className="font-mono-num text-amber-300/90">
              {connStatus.anatomyCount} Diagrams Ready
            </span>
          </div>
        )}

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
                      ? 'يجلب جميع اللوحات من جدول anatomy_diagrams في Supabase ويتحقق من روابط ImageKit (وإذا كان الجدول فارغاً يقوم بتعبئة اللوحات القياسية الـ 20 تلقائياً).'
                      : 'Fetches all records from Supabase anatomy_diagrams, verifies ImageKit URLs, and auto-seeds the 20 standard anatomical slugs if the table is empty.'}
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
                        ? 'جارٍ المزامنة والتحقق من روابط ImageKit...'
                        : 'Syncing & Verifying ImageKit URLs...'
                      : 'مزامنة وتحميل جميع صور التشريح دفعة واحدة (Sync All 20 Anatomy Diagrams)'}
                  </span>
                </button>

                {/* Status Badge */}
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
                          {syncResult.totalLabels} {lang === 'ar' ? 'تسمية تفاعلية' : 'Interactive Labels'} · ImageKit{' '}
                          {syncResult.verifiedImageKitCount}/{syncResult.diagrams.length} OK
                        </span>
                      </div>
                      {syncResult.seeded && (
                        <div className="text-xs text-emerald-100">
                          {lang === 'ar'
                            ? 'تمت تعبئة الـ 20 لوحة القياسية في Supabase تلقائياً لأن الجدول كان فارغاً.'
                            : 'Auto-seeded the 20 standard slugs into Supabase anatomy_diagrams.'}
                        </div>
                      )}
                      {syncResult.failedUrls.length > 0 && (
                        <div dir="ltr" className="text-[11px] font-mono-num text-amber-300 space-y-0.5 pt-1">
                          <div>Unreachable ImageKit URLs ({syncResult.failedUrls.length}):</div>
                          {syncResult.failedUrls.map((u) => (
                            <div key={u} className="truncate">
                              • {u}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div
                      dir="ltr"
                      className="bg-[#450A0A]/50 border border-[#EF4444] rounded-xl p-4 text-xs font-mono-num text-red-100 break-all"
                    >
                      ❌ Sync failed: {syncResult.error}
                    </div>
                  )
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-[#1E293B] border border-[#334155] rounded-xl px-4 py-3 text-xs">
                    <span className="text-slate-300">
                      {lang === 'ar' ? 'الحالة الحالية في التطبيق:' : 'Currently Loaded:'}
                    </span>
                    <span className="font-mono-num font-bold text-[#38BDF8]">
                      {anatomyDiagrams.length} {lang === 'ar' ? 'لوحة' : 'Diagrams'} · {totalCurrentLabels}{' '}
                      {lang === 'ar' ? 'تسمية لعبة' : 'Game Labels'}
                    </span>
                  </div>
                )}
              </div>

              {/* Clean Read-Only Synced Inventory */}
              {anatomyDiagrams.length > 0 && (
                <div className="bg-[#0F172A] border border-[#334155] rounded-2xl p-4 space-y-2.5">
                  <div className="flex items-center justify-between text-xs font-bold text-white">
                    <span>
                      {connStatus.checked && !connStatus.connected
                        ? lang === 'ar'
                          ? `اللوحات المحملة محلياً (${anatomyDiagrams.length})`
                          : `Local Anatomy Diagrams (${anatomyDiagrams.length})`
                        : lang === 'ar'
                          ? `اللوحات المحملة من Supabase (${anatomyDiagrams.length})`
                          : `Synced Anatomy Diagrams (${anatomyDiagrams.length})`}
                    </span>
                    <span className="font-mono-num text-slate-400">ImageKit Verified</span>
                  </div>

                  <div className="divide-y divide-[#334155] max-h-[280px] overflow-y-auto">
                    {anatomyDiagrams.map((diag) => {
                      const thumbUrl = buildAnatomyImageUrl(diag.slug, 'thumb');
                      const isFailed = syncResult?.failedUrls.includes(thumbUrl) ?? false;
                      return (
                        <div
                          key={diag.id}
                          className="py-2.5 flex items-center justify-between gap-3 text-xs"
                        >
                          <div className="min-w-0">
                            <div className="font-semibold text-white truncate">
                              <span className="font-mono-num text-[#38BDF8] me-2">
                                #{diag.order_index}
                              </span>
                              {diag.title_ar} ·{' '}
                              <span className="text-slate-400 font-normal">{diag.title_en}</span>
                            </div>
                            <div dir="ltr" className="text-[11px] font-mono-num text-slate-500 truncate mt-0.5">
                              {thumbUrl}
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
      </div>
    </div>
  );
};
