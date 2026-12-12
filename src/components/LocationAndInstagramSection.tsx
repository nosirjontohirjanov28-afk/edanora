import React, { useState } from 'react';
import {
  MapPin,
  Navigation,
  Instagram,
  Phone,
  Copy,
  Check,
  ExternalLink,
  Clock,
  Flower2,
} from 'lucide-react';
import { STORE_INFO } from '../data/flowers';

export const LocationAndInstagramSection: React.FC = () => {
  const [copiedCoords, setCopiedCoords] = useState(false);
  const coordText = STORE_INFO.coordinates.display;

  const handleCopyCoords = async () => {
    try {
      await navigator.clipboard.writeText(coordText);
      setCopiedCoords(true);
      setTimeout(() => setCopiedCoords(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <section
      id="shop-location-section"
      className="mt-12 bg-white rounded-3xl border border-stone-200/80 p-6 sm:p-8 lg:p-10"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left: Address, Instagram & Map Navigation */}
        <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <p className="text-xs font-medium text-rose-800">
              Do'kon lokatsiyasi va Instagram sahifalarimiz
            </p>
            <h2 className="font-serif-floral text-2xl sm:text-3xl font-bold text-stone-900 leading-tight">
              Bizning manzil va rasmiy sahifalar
            </h2>
            <p className="text-sm text-stone-600 leading-relaxed">
              Do'konimiz Namangan viloyati, Uychi tumani markazida joylashgan. Xaritadan yo'lni
              ochib to'g'ri kelishingiz yoki Instagram orqali kundalik yangi guldastalarni
              kuzatishingiz mumkin.
            </p>
          </div>

          {/* Address & Landmark */}
          <div className="bg-stone-50 rounded-2xl border border-stone-200/80 p-4 space-y-3">
            <div className="flex items-start gap-3">
              <div className="relative w-10 h-10 rounded-xl bg-rose-700 text-white flex items-center justify-center shrink-0">
                <Flower2 className="w-5 h-5" />
                <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-white border border-rose-200 text-rose-700 flex items-center justify-center">
                  <MapPin className="w-2.5 h-2.5" />
                </span>
              </div>
              <div className="min-w-0">
                <p className="text-xs text-stone-500 font-medium">Manzil</p>
                <p className="text-sm font-semibold text-stone-900">{STORE_INFO.address}</p>
                <p className="text-xs text-stone-600 mt-0.5">{STORE_INFO.landmark}</p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-stone-200/70 text-xs">
              <div className="flex items-center gap-1.5 text-stone-600">
                <Clock className="w-3.5 h-3.5 text-emerald-700" />
                <span>Ish vaqti: 24/7 kun-u tun</span>
              </div>

              <button
                type="button"
                onClick={handleCopyCoords}
                className="inline-flex items-center gap-1.5 text-stone-700 hover:text-rose-700 font-medium tabular-nums cursor-pointer"
                title="Koordinatani nusxalash"
              >
                {copiedCoords ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-700" />
                    <span className="text-emerald-700">Nusxalandi</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>{coordText}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Map Launch Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <a
              href={STORE_INFO.yandexMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs sm:text-sm font-semibold transition-colors"
            >
              <Navigation className="w-4 h-4 text-amber-400" />
              <span>Yandex Navigator</span>
            </a>

            <a
              href={STORE_INFO.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-900 text-xs sm:text-sm font-semibold transition-colors"
            >
              <MapPin className="w-4 h-4 text-rose-700" />
              <span>Google Maps'da ochish</span>
            </a>
          </div>

          {/* Instagram Official Handles */}
          <div className="space-y-2.5">
            <p className="text-xs font-semibold text-stone-700">Rasmiy Instagram sahifalar:</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <a
                href={STORE_INFO.instagramMainUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-2 p-3 rounded-xl bg-rose-50/70 hover:bg-rose-100/80 border border-rose-200/80 transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-rose-700 text-white flex items-center justify-center shrink-0">
                    <Instagram className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-stone-900 truncate">
                      {STORE_INFO.instagramMainHandle}
                    </p>
                    <p className="text-[11px] text-stone-600 truncate">Tabiiy gullar</p>
                  </div>
                </div>
                <ExternalLink className="w-3.5 h-3.5 text-rose-700 shrink-0" />
              </a>

              <a
                href={STORE_INFO.instagramGiftsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-2 p-3 rounded-xl bg-stone-50 hover:bg-stone-100 border border-stone-200/80 transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-stone-900 text-white flex items-center justify-center shrink-0">
                    <Instagram className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-stone-900 truncate">
                      {STORE_INFO.instagramGiftsHandle}
                    </p>
                    <p className="text-[11px] text-stone-600 truncate">Sovg'alar olami</p>
                  </div>
                </div>
                <ExternalLink className="w-3.5 h-3.5 text-stone-600 shrink-0" />
              </a>
            </div>
          </div>
        </div>

        {/* Right: Interactive Map Frame with Flower Pin Marker */}
        <div className="lg:col-span-7 flex flex-col">
          <div className="relative flex-1 min-h-[300px] sm:min-h-[360px] rounded-2xl overflow-hidden border border-stone-200 bg-stone-100">
            <iframe
              title="Uychi gullari aniq lokatsiyasi — Namangan viloyati, Uychi tumani"
              src={STORE_INFO.googleMapsEmbedUrl}
              loading="lazy"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              className="w-full h-full min-h-[300px] sm:min-h-[360px] border-0"
            />

            {/* Custom Flower Pin Marker centered at Uychi gullari coordinates */}
            <a
              href={STORE_INFO.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Uychi gullari joylashuvi — xaritada ochish"
              className="group absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-full flex flex-col items-center z-10 cursor-pointer"
            >
              <div className="mb-1.5 px-2.5 py-1 rounded-lg bg-white/95 backdrop-blur-sm border border-rose-200 shadow-md flex items-center gap-1.5 whitespace-nowrap group-hover:border-rose-500 transition-colors">
                <Flower2 className="w-3.5 h-3.5 text-rose-700" />
                <span className="text-[11px] font-bold text-stone-900">Uychi gullari</span>
              </div>

              <div className="relative flex items-center justify-center">
                <span className="absolute w-11 h-11 rounded-full bg-rose-500/30 animate-ping" />
                <div className="relative w-10 h-10 rounded-full bg-rose-700 border-2 border-white shadow-lg flex items-center justify-center text-white group-hover:scale-110 transition-transform">
                  <Flower2 className="w-5 h-5" />
                </div>
              </div>

              <div className="w-0 h-0 border-l-[6px] border-r-[6px] border-t-[9px] border-l-transparent border-r-transparent border-t-rose-700 -mt-1 drop-shadow" />
              <div className="w-2.5 h-1 rounded-full bg-stone-900/35 blur-[1px] mt-0.5" />
            </a>

            <div className="absolute bottom-3 left-3 right-3 sm:right-auto bg-white/95 backdrop-blur-sm border border-stone-200 rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-bold text-stone-900 truncate flex items-center gap-1.5">
                  <Flower2 className="w-3.5 h-3.5 text-rose-700 shrink-0" />
                  <span>Uychi gullari · Uychi markazi</span>
                </p>
                <p className="text-[11px] text-stone-600 truncate">
                  Aniq mo'ljal uchun qo'ng'iroq qiling
                </p>
              </div>
              <a
                href={STORE_INFO.phoneHref}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold whitespace-nowrap shrink-0 tabular-nums"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>{STORE_INFO.phoneDisplay}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
