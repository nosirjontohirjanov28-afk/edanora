import React, { useState } from 'react';
import {
  WRAPPER_OPTIONS,
  RIBBON_OPTIONS,
  CARD_PRESETS,
  STORE_INFO,
} from '../data/flowers';
import { Flower } from '../types';
import { formatPrice } from '../utils/formatters';
import { ActivePromotion, getDiscountedPrice } from '../utils/promotions';
import { X, Plus, Minus, ShoppingBag, CheckCircle, RefreshCw } from 'lucide-react';
import { motion } from 'motion/react';

interface BouquetBuilderProps {
  isOpen: boolean;
  onClose: () => void;
  onAddCustomBouquetToCart: (customItem: Flower, quantity: number, cardNote: string) => void;
  promotion: ActivePromotion;
  flowers: Flower[];
}

export const BouquetBuilder: React.FC<BouquetBuilderProps> = ({
  isOpen,
  onClose,
  onAddCustomBouquetToCart,
  promotion,
  flowers,
}) => {
  const stemFlowers = flowers.filter((f) => (f.unit === 'dona' || f.unit === 'vetka') && f.inStock);

  const [selectedStems, setSelectedStems] = useState<{ [id: string]: number }>({
    'jumila-atirguli': 7,
    'gifsofila-vetka': 3,
    'ramashka-vetka': 3,
  });

  const [selectedWrapper, setSelectedWrapper] = useState(WRAPPER_OPTIONS[0]);
  const [selectedRibbon, setSelectedRibbon] = useState(RIBBON_OPTIONS[0]);
  const [cardMessage, setCardMessage] = useState(CARD_PRESETS[0]);
  const [isSuccess, setIsSuccess] = useState(false);

  if (!isOpen) return null;

  const updateStemCount = (id: string, delta: number) => {
    setSelectedStems((prev) => {
      const current = prev[id] || 0;
      const next = Math.max(0, current + delta);
      if (next === 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: next };
    });
  };

  const totalStems = Object.values(selectedStems).reduce((acc, count) => acc + count, 0);

  const flowersBasePrice = Object.entries(selectedStems).reduce((acc, [id, count]) => {
    const f = stemFlowers.find((flower) => flower.id === id);
    return acc + (f ? f.price * count : 0);
  }, 0);

  const baseTotalPrice = flowersBasePrice + selectedWrapper.price;
  const discountPercent = promotion.discountPercentForItem({ category: 'guldasta', unit: 'guldasta' });
  const finalTotalPrice = getDiscountedPrice(baseTotalPrice, discountPercent);

  const handleReset = () => {
    setSelectedStems({
      'jumila-atirguli': 7,
      'gifsofila-vetka': 3,
    });
    setSelectedWrapper(WRAPPER_OPTIONS[0]);
    setSelectedRibbon(RIBBON_OPTIONS[0]);
    setCardMessage(CARD_PRESETS[0]);
  };

  const handleCompleteAndAdd = () => {
    if (totalStems === 0) return;

    const stemDescriptions = Object.entries(selectedStems)
      .map(([id, count]) => {
        const f = stemFlowers.find((flower) => flower.id === id);
        return `${count} ta ${f?.uzbekTitle || 'gul'}`;
      })
      .join(', ');

    const customBouquet: Flower = {
      id: `custom-bouquet-${Date.now()}`,
      name: 'Custom Natural Bouquet',
      uzbekTitle: `Maxsus Tabiiy Guldasta (${totalStems} dona)`,
      category: 'guldasta',
      price: baseTotalPrice,
      unit: 'guldasta',
      image: STORE_INFO.heroImage,
      description: `Siz tanlagan tabiiy gullar: ${stemDescriptions}. O'ram: ${selectedWrapper.name}, Tasma: ${selectedRibbon.name}.`,
      color: 'Mualliflik miksi',
      colorHex: selectedWrapper.color,
      rating: 5.0,
      reviewsCount: 1,
      inStock: true,
      stemLength: '60 sm',
      scent: "Xushbo'y",
      freshnessDays: 14,
      meaning: 'Sizning shaxsiy didingiz bilan yig‘ilgan tabiiy guldasta.',
      careTip: 'Poyalarini kesib, salqin suvda saqlang.',
      tags: ['Mualliflik', 'Tabiiy gullar'],
    };

    onAddCustomBouquetToCart(customBouquet, 1, cardMessage);
    setIsSuccess(true);
    setTimeout(() => {
      setIsSuccess(false);
      onClose();
    }, 750);
  };

  return (
    <div
      id="bouquet-builder-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-stone-900/60 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 16 }}
        transition={{ duration: 0.18 }}
        onClick={(e) => e.stopPropagation()}
        className="relative bg-white rounded-3xl max-w-4xl w-full overflow-hidden border border-stone-200 my-auto flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-stone-200/80 flex items-center justify-between bg-[#FAF8F5]">
          <div>
            <h2 className="font-serif-floral text-xl sm:text-2xl font-bold text-stone-900">
              O'z guldastangizni yig'ing
            </h2>
            <p className="text-xs sm:text-sm text-stone-500">
              Tabiiy Jumila, piyon, katalina, ramashka, gvazdika, gifsofila va lolalarni birlashtiring
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="p-2 text-stone-500 hover:text-stone-800 transition-colors cursor-pointer"
              title="Qayta boshlash"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full hover:bg-stone-200/60 text-stone-700 transition-colors cursor-pointer"
              aria-label="Yopish"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Panel */}
          <div className="lg:col-span-7 space-y-6">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-sm text-stone-900">
                  1. Tabiiy gullar va miqdorini tanlang
                </h3>
                <span className="text-xs text-rose-800 font-semibold tabular-nums">
                  Tanlandi: {totalStems} dona
                </span>
              </div>

              <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
                {stemFlowers.map((flower) => {
                  const count = selectedStems[flower.id] || 0;
                  return (
                    <div
                      key={flower.id}
                      className={`p-3 rounded-xl border transition-colors flex items-center justify-between gap-3 ${
                        count > 0
                          ? 'border-rose-300 bg-rose-50/40'
                          : 'border-stone-200 hover:border-stone-300 bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={flower.image}
                          alt={flower.uzbekTitle}
                          referrerPolicy="no-referrer"
                          className="w-12 h-12 rounded-xl object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-xs sm:text-sm text-stone-900 truncate">
                            {flower.uzbekTitle}
                          </p>
                          <p className="text-xs text-rose-800 font-medium tabular-nums">
                            {formatPrice(flower.price)} / {flower.unit}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center border border-stone-200 rounded-xl bg-white p-0.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => updateStemCount(flower.id, -1)}
                          disabled={count === 0}
                          className="w-7 h-7 rounded-lg hover:bg-stone-100 flex items-center justify-center text-stone-700 disabled:opacity-30 cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center font-bold text-xs text-stone-900 tabular-nums">
                          {count}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateStemCount(flower.id, 1)}
                          className="w-7 h-7 rounded-lg hover:bg-stone-100 flex items-center justify-center text-stone-700 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Wrapper & Ribbon */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <h3 className="font-semibold text-sm text-stone-900 mb-2.5">2. O'ram qog'ozi</h3>
                <div className="space-y-1.5">
                  {WRAPPER_OPTIONS.map((wrapper) => (
                    <button
                      key={wrapper.id}
                      type="button"
                      onClick={() => setSelectedWrapper(wrapper)}
                      className={`w-full p-2.5 rounded-xl border text-left text-xs font-medium flex items-center justify-between transition-colors cursor-pointer ${
                        selectedWrapper.id === wrapper.id
                          ? 'border-rose-600 bg-rose-50/50 text-stone-900 font-semibold'
                          : 'border-stone-200 hover:border-stone-300 text-stone-700'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-stone-300"
                          style={{ backgroundColor: wrapper.color }}
                        />
                        <span>{wrapper.name}</span>
                      </div>
                      <span className="text-stone-500 tabular-nums">+{formatPrice(wrapper.price)}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-sm text-stone-900 mb-2.5">3. Atlas tasma</h3>
                <div className="space-y-1.5">
                  {RIBBON_OPTIONS.map((ribbon) => (
                    <button
                      key={ribbon.id}
                      type="button"
                      onClick={() => setSelectedRibbon(ribbon)}
                      className={`w-full p-2.5 rounded-xl border text-left text-xs font-medium flex items-center justify-between transition-colors cursor-pointer ${
                        selectedRibbon.id === ribbon.id
                          ? 'border-rose-600 bg-rose-50/50 text-stone-900 font-semibold'
                          : 'border-stone-200 hover:border-stone-300 text-stone-700'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-stone-300"
                          style={{ backgroundColor: ribbon.color }}
                        />
                        <span>{ribbon.name}</span>
                      </div>
                      <span className="text-emerald-700 font-semibold">Bepul</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Card Message */}
            <div>
              <h3 className="font-semibold text-sm text-stone-900 mb-2">
                4. Bepul tabriknoma matni
              </h3>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {CARD_PRESETS.slice(0, 3).map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setCardMessage(preset)}
                    className="text-xs px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-rose-50 text-stone-700 hover:text-rose-800 border border-stone-200 transition-colors text-left cursor-pointer"
                  >
                    "{preset.slice(0, 28)}..."
                  </button>
                ))}
              </div>
              <textarea
                value={cardMessage}
                onChange={(e) => setCardMessage(e.target.value)}
                rows={2}
                placeholder="Tabriknomadagi dil so'zlaringiz..."
                className="w-full text-xs sm:text-sm p-3 rounded-xl border border-stone-200 focus:outline-none focus:border-rose-500 placeholder:text-stone-400"
              />
            </div>
          </div>

          {/* Right Summary */}
          <div className="lg:col-span-5 bg-stone-50 rounded-2xl p-5 border border-stone-200/80 flex flex-col justify-between">
            <div>
              <h3 className="font-serif-floral text-lg font-bold text-stone-900 mb-4">
                Guldasta jamlanmasi
              </h3>

              <div className="space-y-2 text-xs sm:text-sm mb-5">
                {totalStems === 0 ? (
                  <p className="text-stone-500">Chap tarafdan kamida bitta gul tanlang.</p>
                ) : (
                  Object.entries(selectedStems).map(([id, count]) => {
                    const f = stemFlowers.find((flower) => flower.id === id);
                    if (!f) return null;
                    return (
                      <div key={id} className="flex justify-between items-center text-stone-700 gap-2">
                        <span className="truncate">
                          {count} × {f.uzbekTitle}
                        </span>
                        <span className="font-semibold text-stone-900 tabular-nums shrink-0">
                          {formatPrice(f.price * count)}
                        </span>
                      </div>
                    );
                  })
                )}

                <div className="flex justify-between items-center text-stone-700 pt-2 border-t border-stone-200">
                  <span>O'ram ({selectedWrapper.name})</span>
                  <span className="font-semibold text-stone-900 tabular-nums">
                    {formatPrice(selectedWrapper.price)}
                  </span>
                </div>

                <div className="flex justify-between items-center text-stone-700">
                  <span>Tasma ({selectedRibbon.name})</span>
                  <span className="font-semibold text-emerald-700">Bepul</span>
                </div>

                <div className="flex justify-between items-center text-stone-700">
                  <span>Tabriknoma kartochkasi</span>
                  <span className="font-semibold text-emerald-700">Bepul</span>
                </div>

                {discountPercent > 0 && totalStems > 0 && (
                  <div className="flex justify-between items-center text-rose-700 font-semibold pt-2 border-t border-stone-200">
                    <span>
                      {promotion.isNewYear ? `Yangi yil chegirmasi (-${discountPercent}%)` : 'Juma aksiyasi (-10%)'}
                    </span>
                    <span className="tabular-nums">-{formatPrice(baseTotalPrice - finalTotalPrice)}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-stone-200">
              <div className="flex items-baseline justify-between mb-3">
                <span className="text-xs sm:text-sm text-stone-600 font-medium">Umumiy narx:</span>
                <div className="text-right">
                  {discountPercent > 0 && totalStems > 0 && (
                    <span className="text-xs text-stone-400 line-through block tabular-nums">
                      {formatPrice(baseTotalPrice)}
                    </span>
                  )}
                  <span className="text-xl font-bold text-stone-900 tabular-nums">
                    {formatPrice(totalStems > 0 ? finalTotalPrice : 0)}
                  </span>
                </div>
              </div>

              <button
                id="add-custom-bouquet-to-cart-button"
                type="button"
                onClick={handleCompleteAndAdd}
                disabled={totalStems === 0 || isSuccess}
                className={`w-full py-3.5 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                  isSuccess
                    ? 'bg-emerald-700 text-white'
                    : totalStems === 0
                    ? 'bg-stone-300 text-stone-500 cursor-not-allowed'
                    : 'bg-rose-700 hover:bg-rose-800 text-white'
                }`}
              >
                {isSuccess ? (
                  <>
                    <CheckCircle className="w-5 h-5" />
                    <span>Guldasta savatga qo'shildi</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-5 h-5 text-rose-200" />
                    <span>Savatga joylash</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
