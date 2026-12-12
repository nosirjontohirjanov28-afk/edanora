import React, { useState, useEffect } from 'react';
import { Flower } from '../types';
import { STORE_INFO } from '../data/flowers';
import { formatPrice } from '../utils/formatters';
import { ActivePromotion, getDiscountedPrice } from '../utils/promotions';
import {
  X,
  Minus,
  Plus,
  ShoppingBag,
  Clock,
  Ruler,
  Wind,
  Droplet,
  Heart,
  CheckCircle2,
  ShieldCheck,
  Phone,
  Flower2,
} from 'lucide-react';
import { motion } from 'motion/react';

interface FlowerDetailModalProps {
  flower: Flower | null;
  onClose: () => void;
  onAddToCart: (flower: Flower, quantity: number, note?: string) => void;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  promotion: ActivePromotion;
}

export const FlowerDetailModal: React.FC<FlowerDetailModalProps> = ({
  flower,
  onClose,
  onAddToCart,
  isFavorite,
  onToggleFavorite,
  promotion,
}) => {
  const [quantity, setQuantity] = useState(5);
  const [selectedImage, setSelectedImage] = useState('');
  const [personalNote, setPersonalNote] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    if (flower) {
      const isSingleStemOrBranch = flower.unit === 'dona' || flower.unit === 'vetka';
      setQuantity(isSingleStemOrBranch ? 5 : 1);
      setSelectedImage(flower.image);
      setPersonalNote('');
      setIsSuccess(false);
      setImgFailed(false);
    }
  }, [flower]);

  if (!flower) return null;

  const discountPercent = promotion.discountPercentForItem(flower);
  const unitFinalPrice = getDiscountedPrice(flower.price, discountPercent);
  const totalPrice = unitFinalPrice * quantity;
  const isSingleStemOrBranch = flower.unit === 'dona' || flower.unit === 'vetka';
  const stemOptions = isSingleStemOrBranch ? [3, 7, 11, 15, 25, 51] : [1, 2, 3];

  const handleAddToCart = () => {
    onAddToCart(flower, quantity, personalNote);
    setIsSuccess(true);
    setTimeout(() => {
      setIsSuccess(false);
      onClose();
    }, 750);
  };

  return (
    <div
      id="flower-detail-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-stone-900/60 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 16 }}
        transition={{ duration: 0.18 }}
        onClick={(e) => e.stopPropagation()}
        className="relative bg-white rounded-3xl max-w-3xl w-full overflow-hidden border border-stone-200 my-auto"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-stone-700 flex items-center justify-center border border-stone-200 transition-colors cursor-pointer"
          aria-label="Yopish"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Left Column: Image & Meaning */}
          <div className="bg-stone-50 p-6 flex flex-col justify-between border-b md:border-b-0 md:border-r border-stone-200/70">
            <div>
              <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-stone-100">
                {!imgFailed && selectedImage ? (
                  <img
                    src={selectedImage}
                    alt={flower.uzbekTitle}
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="w-full h-full object-cover object-center"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-rose-50">
                    <Flower2 className="w-10 h-10 text-rose-700 mb-2" />
                    <span className="font-serif-floral font-bold text-stone-900">
                      {flower.uzbekTitle}
                    </span>
                  </div>
                )}

                {discountPercent > 0 && (
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-rose-700 text-white font-bold text-xs tabular-nums">
                    -{discountPercent}% {promotion.isNewYear ? 'Yangi yil' : 'Juma aksiyasi'}
                  </span>
                )}
              </div>

              {flower.images && flower.images.length > 1 && (
                <div className="flex gap-2 mt-3">
                  {flower.images.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setImgFailed(false);
                        setSelectedImage(img);
                      }}
                      className={`w-16 h-14 rounded-xl overflow-hidden border-2 transition-all shrink-0 cursor-pointer ${
                        selectedImage === img
                          ? 'border-rose-600'
                          : 'border-transparent opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-5 pt-4 border-t border-stone-200/70 text-xs sm:text-sm">
              <p className="font-semibold text-stone-900 mb-1">Gulning ma'nosi</p>
              <p className="text-stone-600 italic leading-relaxed">"{flower.meaning}"</p>
            </div>
          </div>

          {/* Right Column: Purchase Module */}
          <div className="p-6 flex flex-col justify-between max-h-[85vh] overflow-y-auto">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2 pr-8">
                <span className="text-xs font-medium text-rose-800">
                  100% Tabiiy gul · {flower.name}
                </span>
                <button
                  type="button"
                  onClick={() => onToggleFavorite(flower.id)}
                  className="p-1.5 text-stone-400 hover:text-rose-700 transition-colors cursor-pointer"
                  aria-label="Sevimlilarga qo'shish"
                >
                  <Heart
                    className={`w-5 h-5 ${isFavorite ? 'fill-rose-700 text-rose-700' : ''}`}
                  />
                </button>
              </div>

              <h2 className="text-2xl font-serif-floral font-bold text-stone-900 mb-3">
                {flower.uzbekTitle}
              </h2>

              <div className="flex items-baseline gap-2.5 mb-4 pb-4 border-b border-stone-100">
                <span className="text-2xl font-bold text-stone-900 tabular-nums">
                  {formatPrice(unitFinalPrice)}
                </span>
                <span className="text-xs text-stone-500">/ 1 {flower.unit}</span>
                {discountPercent > 0 && (
                  <span className="text-sm text-stone-400 line-through tabular-nums">
                    {formatPrice(flower.price)}
                  </span>
                )}
              </div>

              <p className="text-stone-600 text-sm leading-relaxed mb-5">{flower.description}</p>

              {/* Specs */}
              <div className="grid grid-cols-2 gap-3 mb-5 text-xs">
                <div className="p-3 rounded-xl bg-stone-50 flex items-center gap-2.5">
                  <Ruler className="w-4 h-4 text-stone-500 shrink-0" />
                  <div>
                    <p className="text-stone-500">Poyasi</p>
                    <p className="font-semibold text-stone-900 tabular-nums">{flower.stemLength}</p>
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-stone-50 flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-stone-500 shrink-0" />
                  <div>
                    <p className="text-stone-500">Yangi turishi</p>
                    <p className="font-semibold text-stone-900 tabular-nums">
                      {flower.freshnessDays} kungacha
                    </p>
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-stone-50 flex items-center gap-2.5">
                  <Wind className="w-4 h-4 text-stone-500 shrink-0" />
                  <div>
                    <p className="text-stone-500">Ifor darajasi</p>
                    <p className="font-semibold text-stone-900">{flower.scent}</p>
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-stone-50 flex items-center gap-2.5">
                  <Droplet className="w-4 h-4 text-stone-500 shrink-0" />
                  <div>
                    <p className="text-stone-500">Rangi</p>
                    <p className="font-semibold text-stone-900">{flower.color}</p>
                  </div>
                </div>
              </div>

              <p className="text-xs text-stone-600 bg-amber-50/70 border border-amber-200/70 rounded-xl p-3 mb-5">
                <strong className="text-amber-950">Parvarish maslahati:</strong> {flower.careTip}
              </p>

              {/* Quantity Selection */}
              <div className="mb-5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-stone-700">
                    Miqdori ({flower.unit}):
                  </span>
                  <span className="text-xs text-stone-600">
                    Jami:{' '}
                    <strong className="text-rose-800 font-bold tabular-nums">
                      {formatPrice(totalPrice)}
                    </strong>
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex items-center border border-stone-200 rounded-xl bg-stone-50 p-1">
                    <button
                      type="button"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="w-8 h-8 rounded-lg bg-white hover:bg-stone-100 flex items-center justify-center text-stone-700 cursor-pointer"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-10 text-center font-bold text-sm text-stone-900 tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity(quantity + 1)}
                      className="w-8 h-8 rounded-lg bg-white hover:bg-stone-100 flex items-center justify-center text-stone-700 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {stemOptions.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setQuantity(opt)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors tabular-nums cursor-pointer ${
                          quantity === opt
                            ? 'bg-rose-700 text-white'
                            : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                        }`}
                      >
                        {opt} ta
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Personal Card Note */}
              <div className="mb-5">
                <label className="text-xs font-semibold text-stone-700 block mb-1.5">
                  Bepul tabriknoma matni (ixtiyoriy):
                </label>
                <input
                  type="text"
                  value={personalNote}
                  onChange={(e) => setPersonalNote(e.target.value)}
                  placeholder="Masalan: Mehr va hurmat ila..."
                  className="w-full text-xs sm:text-sm p-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-rose-500 placeholder:text-stone-400"
                />
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="pt-4 border-t border-stone-100 space-y-2.5">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={isSuccess}
                className={`w-full py-3.5 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                  isSuccess
                    ? 'bg-emerald-700 text-white'
                    : 'bg-rose-700 hover:bg-rose-800 text-white'
                }`}
              >
                {isSuccess ? (
                  <>
                    <CheckCircle2 className="w-5 h-5" />
                    <span>Savatga qo'shildi</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-5 h-5 text-rose-200" />
                    <span className="tabular-nums">
                      Savatga qo'shish · {formatPrice(totalPrice)}
                    </span>
                  </>
                )}
              </button>

              <div className="flex items-center justify-between text-xs text-stone-500 pt-1">
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                  <span>24/7 Namangan yetkazish</span>
                </span>
                <a
                  href={STORE_INFO.phoneHref}
                  className="inline-flex items-center gap-1 text-rose-800 font-semibold hover:underline tabular-nums"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>{STORE_INFO.phoneDisplay}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
