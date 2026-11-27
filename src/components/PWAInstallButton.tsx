import React, { useState } from 'react';
import { Download, Share, PlusSquare, Smartphone, WifiOff, X } from 'lucide-react';
import { usePWAInstall, useOnlineStatus } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  // Android / Chrome / Desktop installable prompt
  if (isInstallable) {
    return (
      <button
        id="pwa-install-android-button"
        type="button"
        onClick={install}
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-stone-900 hover:bg-stone-800 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Download className="w-4 h-4 text-rose-300" />
        <span>Ilovani o'rnatish</span>
      </button>
    );
  }

  // iPhone / iPad Safari guided instructions
  if (isIOS) {
    return (
      <>
        <button
          id="pwa-install-ios-button"
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-900 border border-stone-200 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Smartphone className="w-4 h-4 text-rose-700" />
          <span>iPhone-ga o'rnatish</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 backdrop-blur-xs p-4"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-3xl bg-white p-6 border border-stone-200 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-serif-floral text-xl font-bold text-stone-900">
                  iPhone / iPad ga o'rnatish
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="p-1.5 rounded-full hover:bg-stone-100 text-stone-600 cursor-pointer"
                  aria-label="Yopish"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="text-sm text-stone-600 leading-relaxed">
                «Uychi gullari» do'konini telefoningiz asosiy ekraniga ilova sifatida qo'shish uchun:
              </p>

              <ol className="space-y-3 text-sm text-stone-800">
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-rose-100 text-rose-800 text-xs font-bold flex items-center justify-center shrink-0">
                    1
                  </span>
                  <span className="flex items-center gap-1.5 flex-wrap">
                    Safari pastki panelidagi <Share className="w-4 h-4 text-blue-600 inline" />{' '}
                    <strong>Ulashish (Share)</strong> tugmasini bosing.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-rose-100 text-rose-800 text-xs font-bold flex items-center justify-center shrink-0">
                    2
                  </span>
                  <span className="flex items-center gap-1.5 flex-wrap">
                    Pastga surib <PlusSquare className="w-4 h-4 text-stone-700 inline" />{' '}
                    <strong>«Ekranning boshiga qo'shish» (Add to Home Screen)</strong> ni tanlang.
                  </span>
                </li>
              </ol>

              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-sm font-semibold cursor-pointer"
              >
                Tushunarli
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-amber-700 px-3.5 py-2 text-xs font-semibold text-white shadow-lg"
    >
      <WifiOff className="w-4 h-4 shrink-0" />
      <span>Oflayn rejim — keshlangan gullar katalogi ko'rsatilmoqda</span>
    </div>
  );
};
