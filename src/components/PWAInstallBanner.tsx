import React, { useState } from 'react';
import { Download, WifiOff, X } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { usePWAInstall } from '../hooks/usePWAInstall';
import type { Lang } from '../types/implant';

export const PWAInstallButton: React.FC<{ lang: Lang }> = ({ lang }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="btn-press min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FBB836] text-[#1D2733] text-xs font-bold whitespace-nowrap shrink-0 hover:bg-[#FBB836]/90"
      >
        <Download className="w-3.5 h-3.5" />
        <span>{lang === 'ar' ? 'تثبيت التطبيق' : 'Install App'}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="btn-press min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0A4366] border border-white/15 text-xs font-semibold text-white hover:border-[#FBB836] whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5 text-[#FBB836]" />
          <span>{lang === 'ar' ? 'تثبيت iOS' : 'Install'}</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 bg-[#1D2733]/85 backdrop-blur-sm flex items-center justify-center p-4" role="dialog" aria-modal="true">
            <div className="w-full max-w-sm bg-[#0A4366] border border-white/15 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white">
                  {lang === 'ar' ? 'تثبيت Implantium على الآيفون' : 'Install Implantium on iOS'}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="btn-press min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg bg-[#1D2733] border border-white/15 text-white/80 hover:text-white hover:border-[#FBB836]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
                {lang === 'ar'
                  ? '1. اضغط على زر المشاركة (Share) في متصفح Safari.\n2. اختر "إضافة إلى الشاشة الرئيسية" (Add to Home Screen).'
                  : '1. Tap the Share button in Safari.\n2. Scroll down and tap Add to Home Screen.'}
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="btn-press w-full min-h-[42px] rounded-xl bg-[#FBB836] hover:bg-[#FBB836]/90 text-[#1D2733] font-bold text-xs"
              >
                {lang === 'ar' ? 'حسناً' : 'Got it'}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC<{ lang: Lang }> = ({ lang }) => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed bottom-20 start-4 z-40 flex items-center gap-2 rounded-lg bg-[#FBB836] border border-white/20 px-3 py-2 text-xs font-bold text-[#1D2733] shadow-lg">
      <WifiOff className="w-4 h-4 shrink-0" />
      <span>
        {lang === 'ar'
          ? 'وضع عدم الاتصال — يتم عرض البيانات المخزنة محلياً'
          : 'Offline Mode — Using cached clinical data'}
      </span>
    </div>
  );
};
