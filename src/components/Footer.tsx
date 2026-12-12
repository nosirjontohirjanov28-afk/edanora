import React, { useState } from 'react';
import { Phone, MapPin, Clock, Send, Check } from 'lucide-react';
import { STORE_INFO } from '../data/flowers';
import { FlowerCategory } from '../types';

interface FooterProps {
  onSelectCategory?: (cat: FlowerCategory) => void;
  onOpenPriceManager?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onSelectCategory, onOpenPriceManager }) => {
  const [phoneOrTg, setPhoneOrTg] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneOrTg.trim()) return;
    setSubscribed(true);
    setPhoneOrTg('');
    setTimeout(() => setSubscribed(false), 4000);
  };

  const handleCategoryLink = (cat: FlowerCategory) => {
    if (onSelectCategory) {
      onSelectCategory(cat);
      const el = document.getElementById('catalog-products-section');
      el?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer
      id="app-footer"
      className="mt-16 bg-stone-900 text-stone-300 pt-12 pb-8 border-t border-stone-800"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          {/* Brand Info */}
          <div className="space-y-3">
            <h3 className="font-serif-floral text-xl font-bold text-white tracking-tight">
              {STORE_INFO.name}
            </h3>
            <p className="text-xs sm:text-sm text-stone-400 leading-relaxed">
              Namangan viloyati va Uychi tumani bo'ylab 24/7 ishlaydigan faqat tabiiy tirik gullar
              do'koni. Har bir guldasta yangi uzilgan gullardan tayyorlanadi.
            </p>
            <p className="text-xs text-emerald-400 font-medium">
              24/7 buyurtma va yetkazib berish
            </p>
          </div>

          {/* Categories */}
          <div>
            <h4 className="text-xs font-bold text-white mb-3">Tabiiy gullar</h4>
            <ul className="space-y-2 text-xs sm:text-sm text-stone-400">
              <li>
                <button
                  type="button"
                  onClick={() => handleCategoryLink('atirgul')}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Jumila, Qizil va Oq Atirgullar
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleCategoryLink('piyon-katalina')}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Piyon va Katalina gullari
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleCategoryLink('vetka')}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Ramashka, Gifsofila, Gvazdika, Astrameriya
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleCategoryLink('xrizantema')}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Xrizantema va Lola
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleCategoryLink('guldasta')}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Tayyor Guldastalar
                </button>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h4 className="text-xs font-bold text-white mb-3">Aloqa va manzil</h4>
            <div className="space-y-2.5 text-xs sm:text-sm text-stone-400">
              <a
                href={STORE_INFO.phoneHref}
                className="flex items-center gap-2 text-white font-semibold hover:text-rose-300 transition-colors tabular-nums"
              >
                <Phone className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{STORE_INFO.phoneDisplay}</span>
              </a>
              <a
                href="#shop-location-section"
                className="flex items-start gap-2 hover:text-white transition-colors"
              >
                <MapPin className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{STORE_INFO.address}</span>
              </a>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-rose-400 shrink-0" />
                <span>Yetkazib berish: 24/7 Namangan viloyati bo'ylab</span>
              </div>
              <div className="pt-1 flex flex-wrap gap-3 text-xs">
                <a
                  href={STORE_INFO.instagramMainUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-rose-300 hover:text-white underline underline-offset-4"
                >
                  {STORE_INFO.instagramMainHandle}
                </a>
                <a
                  href={STORE_INFO.instagramGiftsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-stone-300 hover:text-white underline underline-offset-4"
                >
                  {STORE_INFO.instagramGiftsHandle}
                </a>
              </div>
            </div>
          </div>

          {/* Quick Contact / Updates */}
          <div>
            <h4 className="text-xs font-bold text-white mb-3">Chegirmalar xabarnomasi</h4>
            <p className="text-xs text-stone-400 mb-3 leading-relaxed">
              Juma 10% aksiyasi va bayram chegirmalaridan xabardor bo'lish uchun raqamingizni
              qoldiring:
            </p>
            {subscribed ? (
              <div className="p-3 rounded-xl bg-emerald-950/70 border border-emerald-700 text-emerald-200 text-xs flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Rahmat! Raqamingiz saqlandi.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={phoneOrTg}
                  onChange={(e) => setPhoneOrTg(e.target.value)}
                  placeholder="+998 93 ..."
                  className="bg-stone-800 border border-stone-700 text-xs px-3 py-2.5 rounded-xl text-stone-200 focus:outline-none focus:border-rose-400 flex-1 placeholder:text-stone-500 tabular-nums"
                />
                <button
                  type="submit"
                  className="bg-rose-700 hover:bg-rose-600 text-white p-2.5 rounded-xl transition-colors cursor-pointer"
                  title="Yuborish"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="pt-6 border-t border-stone-800 flex flex-col sm:flex-row items-center justify-between text-xs text-stone-500 gap-3">
          <p>
            © {new Date().getFullYear()} {STORE_INFO.name}. Namangan viloyati bo'ylab 24/7
            xizmat.
          </p>
          <div className="flex items-center gap-4">
            {onOpenPriceManager && (
              <button
                type="button"
                onClick={onOpenPriceManager}
                className="text-stone-400 hover:text-sky-300 transition-colors cursor-pointer"
              >
                Narx va skitka boshqaruvi
              </button>
            )}
            <a
              href={STORE_INFO.phoneHref}
              className="text-stone-400 hover:text-white transition-colors tabular-nums"
            >
              {STORE_INFO.phoneDisplay}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
