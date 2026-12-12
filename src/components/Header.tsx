import React from 'react';
import { ShoppingBag, Phone, SlidersHorizontal } from 'lucide-react';
import { STORE_INFO } from '../data/flowers';

interface HeaderProps {
  cartCount: number;
  onOpenCart: () => void;
  onOpenCustomBuilder: () => void;
  onOpenPriceManager: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  cartCount,
  onOpenCart,
  onOpenCustomBuilder,
  onOpenPriceManager,
}) => {
  return (
    <header
      id="main-app-header"
      className="sticky top-0 z-40 bg-[#FAF8F5]/95 backdrop-blur-md border-b border-stone-200/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <a
          href="#top"
          className="font-serif-floral text-xl sm:text-2xl font-bold tracking-tight text-stone-900 whitespace-nowrap shrink-0 hover:text-rose-800 transition-colors"
        >
          {STORE_INFO.name}
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Asosiy menyu"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-stone-700"
        >
          <a
            href="#catalog-products-section"
            className="hover:text-rose-700 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Katalog
          </a>
          <button
            type="button"
            onClick={onOpenCustomBuilder}
            className="hover:text-rose-700 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Guldasta yig'ish
          </button>
          <a
            href="#quick-call-section"
            className="hover:text-rose-700 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Aloqa
          </a>
          <a
            href="#shop-location-section"
            className="hover:text-rose-700 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Manzil
          </a>
          <button
            id="header-open-price-manager"
            type="button"
            onClick={onOpenPriceManager}
            className="hover:text-[#1D8BC0] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Narx va Skitka
          </button>
          <a
            href={STORE_INFO.phoneHref}
            className="inline-flex items-center gap-1.5 text-stone-900 font-semibold hover:text-rose-700 transition-colors whitespace-nowrap shrink-0 tabular-nums"
          >
            <Phone className="w-3.5 h-3.5 text-rose-600" />
            <span>{STORE_INFO.phoneDisplay}</span>
          </a>
        </nav>

        {/* Zone 3: 1 Primary Action (+ mobile quick access) */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenPriceManager}
            aria-label="Narx va skitka boshqaruvi"
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-stone-200 bg-white text-stone-800 hover:border-sky-400 hover:text-[#1D8BC0] transition-colors shrink-0 cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>

          <a
            href={STORE_INFO.phoneHref}
            aria-label="Qo'ng'iroq qilish"
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-stone-200 bg-white text-stone-800 hover:border-rose-300 hover:text-rose-700 transition-colors shrink-0"
          >
            <Phone className="w-4 h-4" />
          </a>

          <button
            id="open-shopping-cart-button"
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-stone-900 hover:bg-stone-800 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4 text-rose-300" />
            <span>Savat</span>
            <span
              id="header-cart-badge"
              className="tabular-nums bg-rose-600 text-white text-xs font-bold px-2 py-0.5 rounded-full min-w-6 text-center"
            >
              {cartCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
