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
        className="btn-press min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F5EFE6] text-[#1E2229] text-xs font-bold whitespace-nowrap shrink-0 hover:bg-white"
      >
        <Download className="w-3.5 h-3.5 text-[#0F3460]" />
        <span>Install App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="btn-press min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1E2229] border border-[#F5EFE6]/15 text-xs font-semibold text-white hover:border-[#F5EFE6]/45 whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5 text-[#F5EFE6]" />
          <span>Install</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 bg-[#1E2229]/85 backdrop-blur-sm flex items-center justify-center p-4" role="dialog" aria-modal="true">
            <div className="w-full max-w-sm bg-[#F5EFE6] border border-[#0F3460]/20 text-[#1E2229] rounded-2xl p-5 space-y-3 shadow-2xl">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#0F3460]">
                  Install Implantium on iOS
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="btn-press min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg bg-white border border-[#0F3460]/20 text-[#1E2229] hover:border-[#0F3460]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs sm:text-sm text-[#1E2229]/80 leading-relaxed whitespace-pre-line">
                {'1. Tap the Share button in Safari.\n2. Scroll down and tap Add to Home Screen.'}
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="btn-press w-full min-h-[42px] rounded-xl bg-[#0F3460] hover:bg-[#0F3460]/90 text-white font-bold text-xs"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC<{ lang: Lang }> = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed bottom-20 start-4 z-40 flex items-center gap-2 rounded-lg bg-[#FEF3C7] border border-[#D97706] px-3 py-2 text-xs font-bold text-[#92400E] shadow-lg">
      <WifiOff className="w-4 h-4 shrink-0" />
      <span>Offline Mode — Using cached clinical data</span>
    </div>
  );
};
