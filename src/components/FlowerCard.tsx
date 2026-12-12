import React, { useState } from 'react';
import { Flower } from '../types';
import { formatPrice } from '../utils/formatters';
import { ActivePromotion, getDiscountedPrice } from '../utils/promotions';
import { Heart, Plus, Check, Flower2 } from 'lucide-react';
import { motion } from 'motion/react';

interface FlowerCardProps {
  flower: Flower;
  onAddToCart: (flower: Flower, quantity?: number) => void;
  onOpenDetails: (flower: Flower) => void;
  isFavorite: boolean;
  onToggleFavorite: (flowerId: string) => void;
  promotion: ActivePromotion;
}

export const FlowerCard: React.FC<FlowerCardProps> = ({
  flower,
  onAddToCart,
  onOpenDetails,
  isFavorite,
  onToggleFavorite,
  promotion,
}) => {
  const [justAdded, setJustAdded] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const discountPercent = promotion.discountPercentForItem(flower);
  const finalPrice = getDiscountedPrice(flower.price, discountPercent);

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    onAddToCart(flower, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleFavorite(flower.id);
  };

  const categoryLabel =
    flower.category === 'atirgul'
      ? 'Atirgul'
      : flower.category === 'piyon-katalina'
      ? 'Piyon / Katalina'
      : flower.category === 'vetka'
      ? 'Tabiiy Vetka'
      : flower.category === 'xrizantema'
      ? 'Xrizantema'
      : flower.category === 'lola'
      ? 'Lola'
      : 'Tayyor Guldasta';

  return (
    <motion.article
      id={`flower-card-${flower.id}`}
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.18 }}
      onClick={() => onOpenDetails(flower)}
      className="group relative bg-white rounded-2xl border border-stone-200/80 hover:border-stone-300 overflow-hidden flex flex-col cursor-pointer transition-all duration-200"
    >
      {/* Image Container (~68% visual weight) */}
      <div className="relative aspect-[4/3] overflow-hidden bg-stone-100">
        {!imgFailed ? (
          <img
            src={flower.image}
            alt={flower.uzbekTitle}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300 ease-out"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-rose-50 to-stone-100">
            <Flower2 className="w-9 h-9 text-rose-700 mb-2" />
            <span className="font-serif-floral font-bold text-sm text-stone-900">
              {flower.uzbekTitle}
            </span>
          </div>
        )}

        {/* Single quiet discount or stock tag */}
        {!flower.inStock ? (
          <div className="absolute top-3 left-3 bg-stone-800 text-white text-xs font-bold px-2.5 py-1 rounded-lg">
            Hozircha tugagan
          </div>
        ) : discountPercent > 0 ? (
          <div className="absolute top-3 left-3 bg-rose-700 text-white text-xs font-bold px-2.5 py-1 rounded-lg tabular-nums">
            -{discountPercent}%{' '}
            {flower.customDiscountPercent && flower.customDiscountPercent > 0
              ? 'Skitka'
              : promotion.isNewYear
              ? 'Yangi yil'
              : 'Juma'}
          </div>
        ) : null}

        {/* Favorite Toggle Button */}
        <button
          type="button"
          onClick={handleFavoriteClick}
          aria-label={isFavorite ? "Sevimlilardan o'chirish" : "Sevimlilarga qo'shish"}
          className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
            isFavorite
              ? 'bg-rose-700 text-white'
              : 'bg-white/90 hover:bg-white text-stone-700 hover:text-rose-700'
          }`}
        >
          <Heart className={`w-4 h-4 ${isFavorite ? 'fill-white' : ''}`} />
        </button>
      </div>

      {/* Card Content */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Clean unboxed metadata row */}
          <div className="flex items-center gap-1.5 text-xs text-stone-500 mb-1.5 truncate">
            <span>{categoryLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{flower.color}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{flower.stemLength}</span>
          </div>

          <h3 className="font-serif-floral text-base sm:text-lg font-bold text-stone-900 group-hover:text-rose-800 transition-colors line-clamp-1 mb-1">
            {flower.uzbekTitle}
          </h3>

          <p className="text-stone-600 text-xs sm:text-sm line-clamp-2 leading-relaxed mb-4">
            {flower.description}
          </p>
        </div>

        {/* Price & Action Footer */}
        <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-2 mt-auto">
          <div>
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="text-base sm:text-lg font-bold text-stone-900 tabular-nums">
                {formatPrice(finalPrice)}
              </span>
              {discountPercent > 0 && (
                <span className="text-xs text-stone-400 line-through tabular-nums">
                  {formatPrice(flower.price)}
                </span>
              )}
            </div>
            <p className="text-xs text-stone-500">1 {flower.unit} · Tabiiy</p>
          </div>

          <button
            id={`add-to-cart-${flower.id}`}
            type="button"
            disabled={!flower.inStock}
            onClick={handleAdd}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl font-semibold text-xs sm:text-sm transition-colors whitespace-nowrap shrink-0 ${
              !flower.inStock
                ? 'bg-stone-100 text-stone-400 cursor-not-allowed'
                : justAdded
                ? 'bg-emerald-700 text-white cursor-pointer'
                : 'bg-rose-50 hover:bg-rose-700 text-rose-800 hover:text-white border border-rose-200 hover:border-rose-700 cursor-pointer'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-4 h-4" />
                <span>Qo'shildi</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                <span>Savatga</span>
              </>
            )}
          </button>
        </div>
      </div>
    </motion.article>
  );
};
