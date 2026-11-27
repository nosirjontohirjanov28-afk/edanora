import React from 'react';
import { CATEGORIES } from '../data/flowers';
import { FlowerCategory } from '../types';
import { Search, Heart, Sparkles } from 'lucide-react';

interface CategoryFilterProps {
  activeCategory: FlowerCategory;
  onSelectCategory: (cat: FlowerCategory) => void;
  sortBy: 'popular' | 'price-asc' | 'price-desc' | 'rating';
  onSortChange: (sort: 'popular' | 'price-asc' | 'price-desc' | 'rating') => void;
  totalFiltered: number;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  favoritesCount: number;
  showingFavoritesOnly: boolean;
  onToggleFavoritesOnly: () => void;
  petalsEnabled: boolean;
  onTogglePetals: () => void;
}

export const CategoryFilter: React.FC<CategoryFilterProps> = ({
  activeCategory,
  onSelectCategory,
  sortBy,
  onSortChange,
  totalFiltered,
  searchQuery,
  onSearchChange,
  favoritesCount,
  showingFavoritesOnly,
  onToggleFavoritesOnly,
  petalsEnabled,
  onTogglePetals,
}) => {
  return (
    <div id="catalog-filter-bar" className="mb-8 space-y-4">
      {/* Search, Favorites, Petal Toggle & Sort Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            id="catalog-flower-search"
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Jumila, piyon, ramashka, gvazdika, gifsofila, lola..."
            className="w-full bg-white text-sm text-stone-900 pl-10 pr-8 py-2.5 rounded-xl border border-stone-200 focus:border-rose-500 outline-none transition-colors placeholder:text-stone-400"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Qidiruvni tozalash"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-stone-500 hover:text-stone-800 cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>

        {/* Right Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            id="toggle-favorites-button"
            type="button"
            onClick={onToggleFavoritesOnly}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showingFavoritesOnly
                ? 'bg-rose-700 text-white border-rose-700'
                : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50'
            }`}
          >
            <Heart className={`w-4 h-4 ${showingFavoritesOnly ? 'fill-white' : ''}`} />
            <span>Sevimlilar ({favoritesCount})</span>
          </button>

          <button
            type="button"
            onClick={onTogglePetals}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              petalsEnabled
                ? 'bg-stone-900 text-white border-stone-900'
                : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50'
            }`}
          >
            <Sparkles className="w-4 h-4 text-rose-300" />
            <span>{petalsEnabled ? 'Gulbarg animatsiyasi' : "Animatsiya o'chiq"}</span>
          </button>

          <select
            id="sort-select"
            aria-label="Saralash"
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as any)}
            className="bg-white border border-stone-200 text-stone-800 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-medium focus:outline-none focus:border-rose-500 cursor-pointer"
          >
            <option value="popular">Saralash: Eng xaridorgir</option>
            <option value="price-asc">Narxi: Arzondan qimmatga</option>
            <option value="price-desc">Narxi: Qimmatdan arzonga</option>
            <option value="rating">Mijozlar bahosi</option>
          </select>
        </div>
      </div>

      {/* Category Filter Buttons */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {CATEGORIES.map((cat) => {
          const isActive = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.id as FlowerCategory)}
              className={`shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'bg-rose-700 text-white'
                  : 'bg-white hover:bg-stone-100 text-stone-700 border border-stone-200/80'
              }`}
            >
              <span>{cat.label}</span>
              <span className="tabular-nums opacity-75">({cat.count})</span>
            </button>
          );
        })}
      </div>

      {/* Results Count */}
      <div className="text-xs sm:text-sm text-stone-500">
        Ko'rsatilmoqda: <strong className="text-stone-900 font-semibold tabular-nums">{totalFiltered}</strong> ta tabiiy gul turi
      </div>
    </div>
  );
};
