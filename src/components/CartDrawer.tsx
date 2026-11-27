import React from 'react';
import { CartItem } from '../types';
import { formatPrice } from '../utils/formatters';
import { ActivePromotion, getDiscountedPrice } from '../utils/promotions';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight, ShieldCheck, Truck } from 'lucide-react';
import { motion } from 'motion/react';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onClearCart: () => void;
  onProceedToCheckout: () => void;
  promotion: ActivePromotion;
}

const FREE_DELIVERY_THRESHOLD = 350000;
const BASE_UYCHI_DELIVERY_FEE = 15000;

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onProceedToCheckout,
  promotion,
}) => {
  if (!isOpen) return null;

  const baseSubtotal = items.reduce((acc, item) => acc + item.flower.price * item.quantity, 0);
  const discountedSubtotal = items.reduce((acc, item) => {
    const pct = promotion.discountPercentForItem(item.flower);
    const unitPrice = getDiscountedPrice(item.flower.price, pct);
    return acc + unitPrice * item.quantity;
  }, 0);

  const totalSavings = baseSubtotal - discountedSubtotal;
  const deliveryFee =
    discountedSubtotal >= FREE_DELIVERY_THRESHOLD || discountedSubtotal === 0
      ? 0
      : BASE_UYCHI_DELIVERY_FEE;
  const grandTotal = discountedSubtotal + deliveryFee;
  const remainingForFreeDelivery = Math.max(0, FREE_DELIVERY_THRESHOLD - discountedSubtotal);
  const freeDeliveryProgress = Math.min(100, (discountedSubtotal / FREE_DELIVERY_THRESHOLD) * 100);

  return (
    <div
      id="cart-drawer-backdrop"
      className="fixed inset-0 z-50 bg-stone-900/55 backdrop-blur-xs flex justify-end"
      onClick={onClose}
    >
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white h-full flex flex-col justify-between border-l border-stone-200"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-stone-200/80 flex items-center justify-between bg-[#FAF8F5]">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-rose-700" />
            <h2 className="font-serif-floral text-xl font-bold text-stone-900">Xaridlar savati</h2>
            <span className="text-xs font-semibold text-stone-500 tabular-nums">
              ({items.reduce((acc, item) => acc + item.quantity, 0)})
            </span>
          </div>

          <div className="flex items-center gap-2">
            {items.length > 0 && (
              <button
                type="button"
                onClick={onClearCart}
                className="text-xs text-stone-500 hover:text-rose-700 transition-colors cursor-pointer"
              >
                Tozalash
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-stone-200/70 text-stone-700 transition-colors cursor-pointer"
              aria-label="Yopish"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Free Delivery Progress */}
        <div className="px-5 py-3 bg-stone-50 border-b border-stone-200/60 text-xs">
          {deliveryFee === 0 && discountedSubtotal > 0 ? (
            <div className="flex items-center gap-2 text-emerald-800 font-semibold">
              <Truck className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>Namangan viloyati bo'ylab yetkazib berish BEPUL!</span>
            </div>
          ) : (
            <div>
              <div className="flex justify-between text-stone-600 mb-1.5">
                <span>Bepul yetkazishgacha:</span>
                <strong className="text-stone-900 font-bold tabular-nums">
                  {formatPrice(remainingForFreeDelivery)}
                </strong>
              </div>
              <div className="w-full bg-stone-200 h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-emerald-700 h-full rounded-full transition-all duration-300"
                  style={{ width: `${freeDeliveryProgress}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Items List */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6">
              <div className="w-14 h-14 rounded-full bg-stone-100 flex items-center justify-center mb-3">
                <ShoppingBag className="w-7 h-7 text-stone-400" />
              </div>
              <h3 className="font-semibold text-stone-800 text-base mb-1">
                Savatingiz hozircha bo'sh
              </h3>
              <p className="text-xs sm:text-sm text-stone-500 max-w-xs mb-4">
                Katalogdan tabiiy Jumila, atirgul, piyon, ramashka yoki lolalardan tanlang.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-full bg-rose-700 hover:bg-rose-800 text-white font-semibold text-xs sm:text-sm cursor-pointer"
              >
                Gullarni ko'rish
              </button>
            </div>
          ) : (
            items.map((item) => {
              const pct = promotion.discountPercentForItem(item.flower);
              const unitPrice = getDiscountedPrice(item.flower.price, pct);
              return (
                <div
                  key={item.id}
                  className="p-3.5 rounded-xl border border-stone-200/90 bg-white flex gap-3"
                >
                  <img
                    src={item.flower.image}
                    alt={item.flower.uzbekTitle}
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 rounded-xl object-cover shrink-0"
                  />
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-serif-floral font-bold text-sm text-stone-900 truncate">
                          {item.flower.uzbekTitle}
                        </h4>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.id)}
                          className="text-stone-400 hover:text-rose-700 p-0.5 transition-colors cursor-pointer"
                          title="O'chirish"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-baseline gap-2 text-xs">
                        <span className="text-rose-800 font-bold tabular-nums">
                          {formatPrice(unitPrice * item.quantity)}
                        </span>
                        {pct > 0 && (
                          <span className="text-stone-400 line-through tabular-nums">
                            {formatPrice(item.flower.price * item.quantity)}
                          </span>
                        )}
                      </div>

                      {item.customCardMessage && (
                        <p className="text-[11px] text-stone-500 italic truncate mt-0.5">
                          "{item.customCardMessage}"
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-2 mt-1">
                      <span className="text-xs text-stone-500 tabular-nums">
                        {formatPrice(unitPrice)} / {item.flower.unit}
                      </span>

                      <div className="flex items-center border border-stone-200 rounded-lg bg-stone-50 p-0.5">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.id, -1)}
                          className="w-6 h-6 rounded bg-white flex items-center justify-center text-stone-700 hover:bg-stone-100 cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-8 text-center text-xs font-bold text-stone-900 tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.id, 1)}
                          className="w-6 h-6 rounded bg-white flex items-center justify-center text-stone-700 hover:bg-stone-100 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Summary */}
        {items.length > 0 && (
          <div className="p-5 border-t border-stone-200 bg-stone-50">
            <div className="space-y-1.5 text-xs sm:text-sm text-stone-600 mb-4">
              <div className="flex justify-between">
                <span>Gullar qiymati:</span>
                <span className="font-semibold text-stone-900 tabular-nums">
                  {formatPrice(baseSubtotal)}
                </span>
              </div>

              {totalSavings > 0 && (
                <div className="flex justify-between text-rose-700 font-semibold">
                  <span>
                    {promotion.isNewYear ? 'Yangi yil chegirmasi:' : 'Juma aksiyasi (-10%):'}
                  </span>
                  <span className="tabular-nums">-{formatPrice(totalSavings)}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span>Yetkazish (Uychi):</span>
                <span className="font-semibold text-stone-900 tabular-nums">
                  {deliveryFee === 0 ? 'Bepul' : `${formatPrice(deliveryFee)} dan`}
                </span>
              </div>

              <div className="flex justify-between text-base font-bold text-stone-900 pt-2 border-t border-stone-200">
                <span>Jami to'lov:</span>
                <span className="text-rose-800 tabular-nums">{formatPrice(grandTotal)}</span>
              </div>
            </div>

            <button
              id="cart-checkout-proceed-button"
              type="button"
              onClick={onProceedToCheckout}
              className="w-full py-3.5 px-4 rounded-xl bg-rose-700 hover:bg-rose-800 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>Buyurtmani rasmiylashtirish</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="mt-3 flex items-center justify-center gap-1.5 text-xs text-stone-500">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
              <span>Namangan bo'ylab 24/7 tezkor yetkazish</span>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};
