import React, { useState } from 'react';
import { CartItem, OrderDetails } from '../types';
import { NAMANGAN_DISTRICTS, STORE_INFO } from '../data/flowers';
import { formatPrice } from '../utils/formatters';
import { ActivePromotion, getDiscountedPrice } from '../utils/promotions';
import { X, CheckCircle2, ShieldCheck, MapPin, Phone, User, Clock, CreditCard } from 'lucide-react';
import confetti from 'canvas-confetti';
import { motion } from 'motion/react';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onOrderPlaced: () => void;
  promotion: ActivePromotion;
}

const FREE_DELIVERY_THRESHOLD = 350000;

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  items,
  onOrderPlaced,
  promotion,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('+998 ');
  const [isGift, setIsGift] = useState(false);
  const [recipientName, setRecipientName] = useState('');
  const [recipientPhone, setRecipientPhone] = useState('+998 ');
  const [districtId, setDistrictId] = useState(NAMANGAN_DISTRICTS[0].id);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [deliveryTime, setDeliveryTime] = useState('Tezkor 24/7 (30–60 daqiqa ichida)');
  const [paymentMethod, setPaymentMethod] = useState<'click' | 'payme' | 'naqd'>('click');
  const [cardMessage, setCardMessage] = useState('');
  const [completedOrder, setCompletedOrder] = useState<OrderDetails | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [phoneError, setPhoneError] = useState('');

  if (!isOpen) return null;

  const selectedDistrict =
    NAMANGAN_DISTRICTS.find((d) => d.id === districtId) || NAMANGAN_DISTRICTS[0];

  const baseSubtotal = items.reduce((acc, item) => acc + item.flower.price * item.quantity, 0);
  const discountedSubtotal = items.reduce((acc, item) => {
    const pct = promotion.discountPercentForItem(item.flower);
    return acc + getDiscountedPrice(item.flower.price, pct) * item.quantity;
  }, 0);

  const discountAmount = baseSubtotal - discountedSubtotal;
  const deliveryFee =
    discountedSubtotal >= FREE_DELIVERY_THRESHOLD || discountedSubtotal === 0
      ? 0
      : selectedDistrict.fee;
  const grandTotal = discountedSubtotal + deliveryFee;

  const handleCloseModal = () => {
    setCompletedOrder(null);
    setPhoneError('');
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = customerPhone.replace(/\D/g, '');
    if (digits.length < 9) {
      setPhoneError("Iltimos, to'liq telefon raqamingizni kiriting.");
      return;
    }
    if (!customerName.trim() || !deliveryAddress.trim()) return;

    setPhoneError('');
    setIsSubmitting(true);

    setTimeout(() => {
      const orderNum = 'UYC-' + Math.floor(100000 + Math.random() * 900000);
      const newOrder: OrderDetails = {
        orderNumber: orderNum,
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        recipientName: isGift ? recipientName.trim() : undefined,
        recipientPhone: isGift ? recipientPhone.trim() : undefined,
        district: selectedDistrict.name,
        deliveryAddress: deliveryAddress.trim(),
        deliveryTime,
        paymentMethod,
        cardMessage: cardMessage.trim() || undefined,
        items,
        subtotal: baseSubtotal,
        discountAmount,
        totalAmount: grandTotal,
        deliveryFee,
        createdAt: new Date().toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' }),
      };

      setCompletedOrder(newOrder);
      setIsSubmitting(false);

      confetti({
        particleCount: 70,
        spread: 65,
        origin: { y: 0.6 },
        colors: ['#be123c', '#fb7185', '#f59e0b', '#047857'],
      });

      onOrderPlaced();
    }, 500);
  };

  return (
    <div
      id="checkout-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-stone-900/60 backdrop-blur-sm overflow-y-auto"
      onClick={handleCloseModal}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 16 }}
        transition={{ duration: 0.18 }}
        onClick={(e) => e.stopPropagation()}
        className="relative bg-white rounded-3xl max-w-xl w-full overflow-hidden border border-stone-200 my-auto"
      >
        <div className="p-5 border-b border-stone-200/70 flex items-center justify-between bg-[#FAF8F5]">
          <h2 className="font-serif-floral text-xl font-bold text-stone-900">
            {completedOrder ? 'Buyurtma qabul qilindi!' : 'Buyurtmani rasmiylashtirish'}
          </h2>
          <button
            type="button"
            onClick={handleCloseModal}
            className="p-1.5 rounded-full hover:bg-stone-200/70 text-stone-700 transition-colors cursor-pointer"
            aria-label="Yopish"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {completedOrder ? (
          <div className="p-6 sm:p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <h3 className="text-xl font-bold text-stone-900 mb-1">
              Rahmat, buyurtmangiz qabul qilindi!
            </h3>
            <p className="text-xs sm:text-sm text-stone-500 mb-6">
              Buyurtma raqami:{' '}
              <span className="font-mono font-bold text-rose-800 bg-rose-50 px-2 py-0.5 rounded tabular-nums">
                {completedOrder.orderNumber}
              </span>
            </p>

            <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200 text-left text-xs sm:text-sm space-y-2 mb-6">
              <div className="flex justify-between gap-2">
                <span className="text-stone-500">Mijoz:</span>
                <span className="font-semibold text-stone-900">{completedOrder.customerName}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-stone-500">Telefon:</span>
                <span className="font-semibold text-stone-900 tabular-nums">
                  {completedOrder.customerPhone}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-stone-500">Hudud:</span>
                <span className="font-semibold text-stone-900 text-right">
                  {completedOrder.district}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-stone-500">Manzil:</span>
                <span className="font-semibold text-stone-900 text-right">
                  {completedOrder.deliveryAddress}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-stone-500">Yetkazish vaqti:</span>
                <span className="font-semibold text-emerald-700">{completedOrder.deliveryTime}</span>
              </div>
              {completedOrder.discountAmount > 0 && (
                <div className="flex justify-between gap-2 text-rose-700 font-semibold">
                  <span>Chegirma tejaldi:</span>
                  <span className="tabular-nums">-{formatPrice(completedOrder.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t border-stone-200 font-bold text-base">
                <span>Jami to'lov:</span>
                <span className="text-rose-800 tabular-nums">
                  {formatPrice(completedOrder.totalAmount)}
                </span>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-stone-600 mb-5">
              Uychi gullari floristi hoziroq buyurtmangizni tayyorlaydi. Shoshilinch aloqa uchun:
            </p>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <a
                href={STORE_INFO.phoneHref}
                className="flex-1 py-3 px-4 rounded-xl bg-rose-700 hover:bg-rose-800 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 tabular-nums"
              >
                <Phone className="w-4 h-4" />
                <span>{STORE_INFO.phoneDisplay}</span>
              </a>
              <button
                type="button"
                onClick={handleCloseModal}
                className="flex-1 py-3 px-4 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-semibold text-sm cursor-pointer"
              >
                Do'konga qaytish
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4 max-h-[82vh] overflow-y-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-stone-700 flex items-center gap-1.5 mb-1">
                  <User className="w-3.5 h-3.5 text-stone-400" />
                  Ismingiz:
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Masalan: Jasur Karimov"
                  className="w-full text-xs sm:text-sm p-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-stone-700 flex items-center gap-1.5 mb-1">
                  <Phone className="w-3.5 h-3.5 text-stone-400" />
                  Telefon raqamingiz:
                </label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => {
                    setCustomerPhone(e.target.value);
                    if (phoneError) setPhoneError('');
                  }}
                  placeholder="+998 93 266 17 77"
                  className="w-full text-xs sm:text-sm p-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-rose-500 tabular-nums"
                />
                {phoneError && <p className="text-xs text-rose-700 mt-1">{phoneError}</p>}
              </div>
            </div>

            <label className="flex items-center gap-2 cursor-pointer text-xs sm:text-sm font-medium text-stone-700">
              <input
                type="checkbox"
                checked={isGift}
                onChange={(e) => setIsGift(e.target.checked)}
                className="rounded text-rose-700 focus:ring-rose-500 w-4 h-4"
              />
              <span>Sovg'a sifatida boshqa insonga yuborish</span>
            </label>

            {isGift && (
              <div className="p-3.5 rounded-xl bg-rose-50/50 border border-rose-200/70 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-stone-800 block mb-1">
                    Qabul qiluvchi ismi:
                  </label>
                  <input
                    type="text"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    placeholder="Masalan: Dilnoza opa"
                    className="w-full text-xs p-2 rounded-lg bg-white border border-rose-200 focus:outline-none focus:border-rose-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-stone-800 block mb-1">
                    Qabul qiluvchi telefoni:
                  </label>
                  <input
                    type="tel"
                    value={recipientPhone}
                    onChange={(e) => setRecipientPhone(e.target.value)}
                    placeholder="+998 93 ..."
                    className="w-full text-xs p-2 rounded-lg bg-white border border-rose-200 focus:outline-none focus:border-rose-500 tabular-nums"
                  />
                </div>
              </div>
            )}

            {/* Namangan District Selector */}
            <div>
              <label className="text-xs font-semibold text-stone-700 flex items-center gap-1.5 mb-1">
                <MapPin className="w-3.5 h-3.5 text-stone-400" />
                Namangan viloyati (Shahar / Tuman):
              </label>
              <select
                value={districtId}
                onChange={(e) => setDistrictId(e.target.value)}
                className="w-full text-xs sm:text-sm p-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-rose-500 bg-white"
              >
                {NAMANGAN_DISTRICTS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.eta})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-stone-700 block mb-1">
                Aniq manzil (Mahalla, ko'cha, uy raqami yoki mo'ljal):
              </label>
              <textarea
                required
                rows={2}
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                placeholder="Masalan: Uychi tumani, Yorqo'rg'on MFY, 12-uy..."
                className="w-full text-xs sm:text-sm p-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-rose-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-stone-700 flex items-center gap-1.5 mb-1">
                <Clock className="w-3.5 h-3.5 text-stone-400" />
                24/7 Yetkazib berish vaqti:
              </label>
              <select
                value={deliveryTime}
                onChange={(e) => setDeliveryTime(e.target.value)}
                className="w-full text-xs sm:text-sm p-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-rose-500 bg-white"
              >
                <option value="Tezkor 24/7 (30–60 daqiqa ichida)">
                  Tezkor 24/7 (30–60 daqiqa ichida)
                </option>
                <option value="Tungi yetkazish (00:00 – 07:00)">
                  Tungi yetkazish (00:00 – 07:00)
                </option>
                <option value="Kunduzgi (09:00 – 18:00)">Kunduzgi (09:00 – 18:00)</option>
                <option value="Kechki (18:00 – 23:59)">Kechki (18:00 – 23:59)</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-stone-700 flex items-center gap-1.5 mb-1.5">
                <CreditCard className="w-3.5 h-3.5 text-stone-400" />
                To'lov usuli:
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'click', label: 'Click' },
                  { id: 'payme', label: 'Payme' },
                  { id: 'naqd', label: 'Naqd / Karta' },
                ].map((pm) => (
                  <button
                    type="button"
                    key={pm.id}
                    onClick={() => setPaymentMethod(pm.id as any)}
                    className={`py-2 px-3 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                      paymentMethod === pm.id
                        ? 'border-rose-600 bg-rose-50 text-rose-900'
                        : 'border-stone-200 hover:border-stone-300 text-stone-700 bg-white'
                    }`}
                  >
                    {pm.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-stone-700 block mb-1">
                Kuryerga izoh (ixtiyoriy):
              </label>
              <input
                type="text"
                value={cardMessage}
                onChange={(e) => setCardMessage(e.target.value)}
                placeholder="Yetib borganda qo'ng'iroq qilinsin..."
                className="w-full text-xs sm:text-sm p-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-rose-500"
              />
            </div>

            <div className="pt-3 border-t border-stone-200 text-xs sm:text-sm text-stone-600 space-y-1">
              <div className="flex justify-between">
                <span>Gullar narxi:</span>
                <span className="font-semibold text-stone-900 tabular-nums">
                  {formatPrice(baseSubtotal)}
                </span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-rose-700 font-semibold">
                  <span>
                    {promotion.isNewYear ? 'Yangi yil chegirmasi:' : 'Juma aksiyasi (-10%):'}
                  </span>
                  <span className="tabular-nums">-{formatPrice(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Yetkazish ({selectedDistrict.name.split(' ')[0]}):</span>
                <span className="font-semibold text-stone-900 tabular-nums">
                  {deliveryFee === 0 ? 'Bepul' : formatPrice(deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-stone-900 pt-1.5 border-t border-stone-200">
                <span>Jami to'lov:</span>
                <span className="text-rose-800 tabular-nums">{formatPrice(grandTotal)}</span>
              </div>
            </div>

            <button
              id="confirm-place-order-button"
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 rounded-xl bg-rose-700 hover:bg-rose-800 text-white font-bold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              {isSubmitting ? (
                <span>Buyurtma yuborilmoqda...</span>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span className="tabular-nums">
                    Buyurtmani tasdiqlash ({formatPrice(grandTotal)})
                  </span>
                </>
              )}
            </button>

            <div className="text-center text-xs text-stone-500 flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
              <span>24/7 Namangan viloyati bo'ylab kafolatlangan yetkazish</span>
            </div>
          </form>
        )}
      </motion.div>
    </div>
  );
};
