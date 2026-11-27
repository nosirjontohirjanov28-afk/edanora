import React, { useState } from 'react';
import { ArrowRight, Clock, Flower2, Phone, ShieldCheck, Percent } from 'lucide-react';
import { FlowerCategory } from '../types';
import { STORE_INFO } from '../data/flowers';
import { ActivePromotion } from '../utils/promotions';
import { PWAInstallButton } from './PWAInstallButton';

interface HeroBannerProps {
  onSelectCategory: (cat: FlowerCategory) => void;
  onOpenBuilder: () => void;
  promotion: ActivePromotion;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({
  onSelectCategory,
  onOpenBuilder,
  promotion,
}) => {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  return (
    <section id="shop-hero-section" className="mb-10 sm:mb-14">
      {/* Real Date-Driven Promotional Banner:
          - Yangi yil banneri faqat 20-dekabrdan 5-yanvargacha ko'rinadi
          - Juma aksiyasi esa har Juma kuni haqiqiy 10% chegirma bilan chiqadi */}
      {promotion.type !== 'none' && (
        <div
          id="active-promotion-banner"
          className={`mb-5 px-5 py-3.5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm ${
            promotion.isNewYear
              ? 'bg-emerald-950 text-emerald-50 border-emerald-800'
              : 'bg-rose-900 text-rose-50 border-rose-800'
          }`}
        >
          <div className="flex items-center gap-2.5 font-semibold">
            <Percent className="w-4 h-4 shrink-0 text-amber-300" />
            <span>{promotion.label}</span>
          </div>
          <p className="text-xs sm:text-sm opacity-90">{promotion.description}</p>
        </div>
      )}

      {/* Split Editorial Hero */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch bg-white rounded-3xl border border-stone-200/80 p-6 sm:p-10">
        {/* Left Content Column */}
        <div className="lg:col-span-7 flex flex-col justify-between">
          <div>
            <p className="text-xs sm:text-sm font-medium text-rose-800 mb-3">
              Uychi tumani · Namangan viloyati bo'ylab 24/7 yetkazish
            </p>

            <h1 className="text-3xl sm:text-4xl lg:text-[3.1rem] font-serif-floral font-bold text-stone-900 tracking-tight leading-[1.12] mb-4 max-w-2xl">
              Faqat tabiiy tirik gullar — <span className="italic text-rose-700">har lahzaga</span>{' '}
              jonli ifor
            </h1>

            <p className="text-stone-600 text-base leading-relaxed mb-7 max-w-xl">
              Jumila, qizil va oq atirgullar, piyon, katalina, ramashka vetka, gvazdika, gifsofila,
              xrizantema, lola va astrameriya — barchasi 100% tabiiy va haqiqiy bozor narxlarida.
              Kun-u tun 24/7 Namangan viloyatining istalgan nuqtasiga yetkazib beramiz.
            </p>

            {/* Primary CTA, Direct Call & Android/iPhone PWA Install */}
            <div className="flex flex-wrap items-center gap-3 sm:gap-3.5 mb-8">
              <button
                id="hero-builder-cta"
                type="button"
                onClick={onOpenBuilder}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-rose-700 hover:bg-rose-800 text-white font-semibold text-sm sm:text-base transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>O'z guldastangizni yig'ing</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <a
                href={STORE_INFO.phoneHref}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-900 font-semibold text-sm sm:text-base transition-colors whitespace-nowrap shrink-0 tabular-nums"
              >
                <Phone className="w-4 h-4 text-rose-700" />
                <span>{STORE_INFO.phoneDisplay}</span>
              </a>

              <PWAInstallButton />
            </div>
          </div>

          {/* Quick Category Route Links (unboxed clean buttons) */}
          <div className="pt-5 border-t border-stone-200/70">
            <p className="text-xs text-stone-500 font-medium mb-2.5">Tezkor tanlov:</p>
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'atirgul' as FlowerCategory, label: 'Jumila & Atirgullar' },
                { id: 'piyon-katalina' as FlowerCategory, label: 'Piyon & Katalina' },
                { id: 'vetka' as FlowerCategory, label: 'Ramashka, Gifsofila, Gvazdika' },
                { id: 'xrizantema' as FlowerCategory, label: 'Xrizantema' },
                { id: 'lola' as FlowerCategory, label: 'Lola' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectCategory(item.id)}
                  className="px-3.5 py-2 rounded-xl bg-stone-50 hover:bg-rose-50 text-stone-800 hover:text-rose-800 border border-stone-200/80 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Media Column */}
        <div className="lg:col-span-5 relative rounded-2xl overflow-hidden bg-stone-100 min-h-[260px] lg:min-h-full">
          {!heroImgFailed ? (
            <img
              src={STORE_INFO.heroImage}
              alt="Uychi gullari — tabiiy tirik gullar ustaxonasi"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="w-full h-full lg:h-full object-cover object-center"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-rose-50 to-stone-100">
              <Flower2 className="w-12 h-12 text-rose-700 mb-3" />
              <p className="font-serif-floral text-xl font-bold text-stone-900">Uychi gullari</p>
              <p className="text-sm text-stone-600">100% Tabiiy tirik gullar</p>
            </div>
          )}

          {/* Measured scrim overlay */}
          <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-black/80 via-black/40 to-transparent text-white">
            <p className="text-xs font-medium text-rose-200 mb-0.5">Uychi markazi · Namangan</p>
            <p className="font-serif-floral text-lg font-semibold leading-snug">
              Har kuni yangi uzilgan tirik gullar
            </p>
          </div>
        </div>
      </div>

      {/* Full-Width 4-Column Guarantee Strip */}
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-stone-200/80 p-4 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="font-semibold text-sm text-stone-900">24/7 Yetkazib berish</p>
            <p className="text-xs text-stone-500">Namangan viloyati bo'ylab tun-u kun</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-stone-200/80 p-4 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
            <Flower2 className="w-5 h-5" />
          </div>
          <div>
            <p className="font-semibold text-sm text-stone-900">100% Tabiiy gullar</p>
            <p className="text-xs text-stone-500">Sun'iy gulsiz, faqat yangi tirik gullar</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-stone-200/80 p-4 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-800 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="font-semibold text-sm text-stone-900">
              {promotion.isFriday ? 'Bugun Juma (-10%)' : 'Juma aksiyasi (-10%)'}
            </p>
            <p className="text-xs text-stone-500">
              {promotion.isFriday
                ? 'Hozir barcha gullarga 10% chegirma faol'
                : 'Har Juma kuni barcha gullarga -10%'}
            </p>
          </div>
        </div>

        <a
          href={STORE_INFO.phoneHref}
          className="bg-white hover:bg-stone-50 rounded-2xl border border-stone-200/80 hover:border-rose-300 p-4 flex items-center gap-3.5 transition-colors"
        >
          <div className="w-10 h-10 rounded-xl bg-stone-900 text-white flex items-center justify-center shrink-0">
            <Phone className="w-5 h-5" />
          </div>
          <div>
            <p className="font-semibold text-sm text-stone-900 tabular-nums">
              {STORE_INFO.phoneDisplay}
            </p>
            <p className="text-xs text-rose-700 font-medium">Bosib qo'ng'iroq qiling</p>
          </div>
        </a>
      </div>
    </section>
  );
};
