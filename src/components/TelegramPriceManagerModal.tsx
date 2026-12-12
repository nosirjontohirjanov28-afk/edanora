import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  Search,
  Check,
  LogIn,
  LogOut,
  Save,
  Copy,
  Send,
  RotateCcw,
  Percent,
  Tag,
  Lock,
} from 'lucide-react';
import { User, signInWithPopup, signOut } from 'firebase/auth';
import { doc, serverTimestamp, setDoc, writeBatch } from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType, OWNER_EMAIL } from '../firebase';
import { Flower, FlowerOverride, StorePromoSettings } from '../types';
import { FLOWERS_DATA, STORE_INFO } from '../data/flowers';
import { formatPrice } from '../utils/formatters';
import { ActivePromotion, getDiscountedPrice } from '../utils/promotions';

interface TelegramPriceManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  flowers: Flower[];
  overrides: Record<string, FlowerOverride>;
  storeSettings: StorePromoSettings;
  activePromotion: ActivePromotion;
}

interface DraftEdit {
  price: number;
  discountPercent: number;
  inStock: boolean;
}

const DISCOUNT_PRESETS = [0, 5, 10, 15, 20, 30];

export const TelegramPriceManagerModal: React.FC<TelegramPriceManagerModalProps> = ({
  isOpen,
  onClose,
  user,
  flowers,
  overrides,
  storeSettings,
  activePromotion,
}) => {
  const [activeTab, setActiveTab] = useState<'prices' | 'promos'>('prices');
  const [searchQuery, setSearchQuery] = useState('');
  const [drafts, setDrafts] = useState<Record<string, DraftEdit>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savingAll, setSavingAll] = useState(false);
  const [savedBanner, setSavedBanner] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [copiedTelegram, setCopiedTelegram] = useState(false);

  // Storewide promo drafts
  const [promoDraft, setPromoDraft] = useState<StorePromoSettings>(storeSettings);
  const [savingPromo, setSavingPromo] = useState(false);

  useEffect(() => {
    setPromoDraft(storeSettings);
  }, [storeSettings]);

  // Sync initial drafts when modal opens or flowers change
  useEffect(() => {
    if (!isOpen) return;
    const nextDrafts: Record<string, DraftEdit> = {};
    flowers.forEach((f) => {
      const ov = overrides[f.id];
      nextDrafts[f.id] = {
        price: ov ? ov.price : f.price,
        discountPercent: ov ? ov.discountPercent : f.customDiscountPercent ?? 0,
        inStock: ov ? ov.inStock : f.inStock,
      };
    });
    setDrafts(nextDrafts);
  }, [isOpen, flowers, overrides]);

  const isOwner =
    !!user && user.email?.toLowerCase() === OWNER_EMAIL.toLowerCase() && user.emailVerified;

  const filteredFlowers = useMemo(() => {
    if (!searchQuery.trim()) return flowers;
    const q = searchQuery.toLowerCase().trim();
    return flowers.filter(
      (f) =>
        f.uzbekTitle.toLowerCase().includes(q) ||
        f.name.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q)
    );
  }, [flowers, searchQuery]);

  const dirtyFlowerIds = useMemo(() => {
    return flowers
      .filter((f) => {
        const d = drafts[f.id];
        if (!d) return false;
        const currentPrice = overrides[f.id]?.price ?? f.price;
        const currentDiscount = overrides[f.id]?.discountPercent ?? (f.customDiscountPercent ?? 0);
        const currentStock = overrides[f.id]?.inStock ?? f.inStock;
        return (
          d.price !== currentPrice ||
          d.discountPercent !== currentDiscount ||
          d.inStock !== currentStock
        );
      })
      .map((f) => f.id);
  }, [flowers, drafts, overrides]);

  // Generate Telegram-formatted price list message
  const telegramChannelPost = useMemo(() => {
    const lines = [
      `🌸 *${STORE_INFO.name}* — Bugungi tabiiy gullar narxnomasi`,
      `📍 Namangan viloyati bo'ylab 24/7 yetkazish`,
      '',
    ];

    flowers.forEach((f) => {
      const d = drafts[f.id];
      const basePrice = d ? d.price : f.price;
      const customDisc = d ? d.discountPercent : f.customDiscountPercent ?? 0;
      const effectiveDisc =
        customDisc > 0 ? customDisc : activePromotion.discountPercentForItem(f);
      const finalPrice = getDiscountedPrice(basePrice, effectiveDisc);
      const stockStatus = (d ? d.inStock : f.inStock) ? '' : ' (Tugagan)';

      if (effectiveDisc > 0) {
        lines.push(
          `• ${f.uzbekTitle}: *${formatPrice(finalPrice)}* (eski ${formatPrice(basePrice)}, -${effectiveDisc}% skitka)${stockStatus}`
        );
      } else {
        lines.push(`• ${f.uzbekTitle}: *${formatPrice(finalPrice)}* / ${f.unit}${stockStatus}`);
      }
    });

    lines.push('');
    lines.push(`📞 Buyurtma uchun: ${STORE_INFO.phoneDisplay}`);
    return lines.join('\n');
  }, [flowers, drafts, activePromotion]);

  if (!isOpen) return null;

  const showToast = (msg: string) => {
    setSavedBanner(msg);
    setTimeout(() => setSavedBanner(null), 2600);
  };

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Kirishda xatolik yuz berdi.';
      setAuthError(msg);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const updateDraft = (id: string, patch: Partial<DraftEdit>) => {
    setDrafts((prev) => {
      const base = prev[id] || { price: 15000, discountPercent: 0, inStock: true };
      const nextPrice =
        patch.price !== undefined
          ? Math.max(1000, Math.min(50000000, Math.round(patch.price)))
          : base.price;
      const nextDiscount =
        patch.discountPercent !== undefined
          ? Math.max(0, Math.min(90, Math.round(patch.discountPercent)))
          : base.discountPercent;
      return {
        ...prev,
        [id]: {
          price: Number.isFinite(nextPrice) ? nextPrice : base.price,
          discountPercent: Number.isFinite(nextDiscount) ? nextDiscount : base.discountPercent,
          inStock: patch.inStock !== undefined ? patch.inStock : base.inStock,
        },
      };
    });
  };

  const handleSaveSingle = async (flowerId: string) => {
    if (!user || !isOwner) return;
    const d = drafts[flowerId];
    if (!d) return;

    setSavingId(flowerId);
    const path = `flowerOverrides/${flowerId}`;
    try {
      await setDoc(doc(db, 'flowerOverrides', flowerId), {
        flowerId,
        price: Math.max(1000, Math.min(50000000, Number(d.price) || 1000)),
        discountPercent: Math.max(0, Math.min(90, Number(d.discountPercent) || 0)),
        inStock: Boolean(d.inStock),
        updatedBy: user.uid,
        updatedAt: serverTimestamp(),
      });
      showToast('Narx va skitka saqlandi!');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    } finally {
      setSavingId(null);
    }
  };

  const handleSaveAllDirty = async () => {
    if (!user || !isOwner || dirtyFlowerIds.length === 0) return;
    setSavingAll(true);
    try {
      const batch = writeBatch(db);
      dirtyFlowerIds.forEach((flowerId) => {
        const d = drafts[flowerId];
        if (!d) return;
        batch.set(doc(db, 'flowerOverrides', flowerId), {
          flowerId,
          price: Math.max(1000, Math.min(50000000, Number(d.price) || 1000)),
          discountPercent: Math.max(0, Math.min(90, Number(d.discountPercent) || 0)),
          inStock: Boolean(d.inStock),
          updatedBy: user.uid,
          updatedAt: serverTimestamp(),
        });
      });
      await batch.commit();
      showToast(`${dirtyFlowerIds.length} ta gul narxi yangilandi!`);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'flowerOverrides');
    } finally {
      setSavingAll(false);
    }
  };

  const handleResetDefaultSingle = (flowerId: string) => {
    const base = FLOWERS_DATA.find((f) => f.id === flowerId);
    if (!base) return;
    updateDraft(flowerId, {
      price: base.price,
      discountPercent: 0,
      inStock: true,
    });
  };

  const handleSavePromoSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !isOwner) return;
    setSavingPromo(true);
    try {
      await setDoc(doc(db, 'storeSettings', 'main'), {
        settingId: 'main',
        fridayDiscountEnabled: Boolean(promoDraft.fridayDiscountEnabled),
        fridayDiscountPercent: Math.max(0, Math.min(90, Number(promoDraft.fridayDiscountPercent) || 0)),
        newYearPromoMode: promoDraft.newYearPromoMode,
        newYearStemDiscount: Math.max(0, Math.min(90, Number(promoDraft.newYearStemDiscount) || 0)),
        newYearBouquetDiscount: Math.max(
          0,
          Math.min(90, Number(promoDraft.newYearBouquetDiscount) || 0)
        ),
        updatedBy: user.uid,
        updatedAt: serverTimestamp(),
      });
      showToast('Umumiy aksiyalar saqlandi!');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'storeSettings/main');
    } finally {
      setSavingPromo(false);
    }
  };

  const handleCopyTelegramList = async () => {
    try {
      await navigator.clipboard.writeText(telegramChannelPost);
      setCopiedTelegram(true);
      setTimeout(() => setCopiedTelegram(false), 2500);
    } catch {
      // ignore clipboard error
    }
  };

  return (
    <div
      id="telegram-price-manager-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4 bg-stone-900/65 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl h-full sm:h-[88vh] bg-[#E7EBF0] sm:rounded-3xl overflow-hidden flex flex-col border border-stone-300 shadow-2xl"
      >
        {/* Telegram-Style Top Header Bar */}
        <div className="bg-[#229ED9] text-white px-4 py-3 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-white text-[#229ED9] font-serif-floral font-bold text-base flex items-center justify-center shrink-0">
              UG
            </div>
            <div className="min-w-0">
              <h2 className="font-semibold text-sm sm:text-base leading-tight truncate">
                Uychi gullari · Narx va Skitka
              </h2>
              <p className="text-xs text-sky-100 truncate">
                {isOwner
                  ? 'onlayn · barcha telefonlarga jonli saqlanadi'
                  : 'Telegram uslubidagi boshqaruv paneli'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {user && (
              <button
                type="button"
                onClick={handleSignOut}
                className="p-2 rounded-full hover:bg-white/15 text-white transition-colors cursor-pointer"
                title="Chiqish"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full hover:bg-white/15 text-white transition-colors cursor-pointer"
              aria-label="Yopish"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Toast confirmation banner */}
        {savedBanner && (
          <div className="bg-emerald-700 text-white text-xs sm:text-sm font-semibold px-4 py-2 text-center">
            {savedBanner}
          </div>
        )}

        {/* Auth Gate */}
        {!user ? (
          <div className="flex-1 p-5 sm:p-8 flex flex-col items-center justify-center">
            <div className="max-w-sm w-full bg-white rounded-2xl p-6 border border-stone-200 space-y-4 text-center">
              <div className="w-12 h-12 rounded-full bg-sky-50 text-[#229ED9] flex items-center justify-center mx-auto">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="font-serif-floral text-xl font-bold text-stone-900">
                Do'kon egasi kirishi
              </h3>
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                Har bir gul narxini va skitka foizini o'zgartirish uchun do'kon egasi Google akkaunti
                orqali kiring. O'zgartirishlar barcha mijozlar telefonida darhol ko'rinadi.
              </p>

              {authError && (
                <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-2.5">
                  {authError}
                </p>
              )}

              <button
                type="button"
                onClick={handleGoogleSignIn}
                className="w-full py-3 px-4 rounded-xl bg-[#229ED9] hover:bg-[#1b89be] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>Google bilan kirish</span>
              </button>
            </div>
          </div>
        ) : !isOwner ? (
          <div className="flex-1 p-5 sm:p-8 flex flex-col items-center justify-center">
            <div className="max-w-sm w-full bg-white rounded-2xl p-6 border border-stone-200 space-y-4 text-center">
              <h3 className="font-serif-floral text-xl font-bold text-stone-900">
                Ruxsat cheklangan
              </h3>
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                Siz <strong>{user.email}</strong> sifatida kirgansiz. Narx va skitkalarni faqat
                do'kon egasi ({OWNER_EMAIL}) o'zgartira oladi.
              </p>
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full py-2.5 px-4 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-sm font-semibold cursor-pointer"
              >
                Boshqa akkaunt bilan kirish
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Telegram Tabs Bar */}
            <div className="bg-white border-b border-stone-200 px-3 pt-2 flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setActiveTab('prices')}
                className={`flex-1 py-2.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                  activeTab === 'prices'
                    ? 'border-[#229ED9] text-[#1D8BC0]'
                    : 'border-transparent text-stone-500 hover:text-stone-800'
                }`}
              >
                <Tag className="w-4 h-4" />
                <span>Gullar narxi & Skitka ({flowers.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('promos')}
                className={`flex-1 py-2.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                  activeTab === 'promos'
                    ? 'border-[#229ED9] text-[#1D8BC0]'
                    : 'border-transparent text-stone-500 hover:text-stone-800'
                }`}
              >
                <Percent className="w-4 h-4" />
                <span>Aksiyalar & Telegram post</span>
              </button>
            </div>

            {activeTab === 'prices' ? (
              <>
                {/* Search inside manager */}
                <div className="px-3 pt-3 pb-2 bg-[#E7EBF0] shrink-0">
                  <div className="relative">
                    <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Gul nomini qidiring (Jumila, Piyon, Lola...)"
                      className="w-full bg-white text-sm text-stone-900 pl-9 pr-8 py-2.5 rounded-xl border border-stone-200 focus:border-[#229ED9] outline-none placeholder:text-stone-400"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-stone-400 hover:text-stone-700 cursor-pointer"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                </div>

                {/* Telegram Bubble / Inline-Keyboard List */}
                <div className="flex-1 overflow-y-auto px-3 pb-4 space-y-3">
                  {filteredFlowers.map((flower) => {
                    const draft = drafts[flower.id] || {
                      price: flower.price,
                      discountPercent: flower.customDiscountPercent ?? 0,
                      inStock: flower.inStock,
                    };
                    const effectiveDiscount =
                      draft.discountPercent > 0
                        ? draft.discountPercent
                        : activePromotion.discountPercentForItem({
                            ...flower,
                            customDiscountPercent: 0,
                          });
                    const finalPrice = getDiscountedPrice(draft.price, effectiveDiscount);
                    const isDirty = dirtyFlowerIds.includes(flower.id);
                    const isSavingThis = savingId === flower.id;

                    return (
                      <div
                        key={flower.id}
                        className="bg-white rounded-2xl p-3.5 sm:p-4 border border-stone-200/90 space-y-3"
                      >
                        {/* Top Row: Photo, Title, Stock Toggle */}
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={flower.image}
                              alt={flower.uzbekTitle}
                              className="w-11 h-11 rounded-xl object-cover shrink-0"
                            />
                            <div className="min-w-0">
                              <h4 className="font-semibold text-sm text-stone-900 truncate">
                                {flower.uzbekTitle}
                              </h4>
                              <p className="text-xs text-stone-500">
                                1 {flower.unit} ·{' '}
                                {effectiveDiscount > 0 ? (
                                  <span className="text-emerald-700 font-semibold tabular-nums">
                                    Sotuvda: {formatPrice(finalPrice)} (-{effectiveDiscount}%)
                                  </span>
                                ) : (
                                  <span className="text-stone-700 font-semibold tabular-nums">
                                    Sotuvda: {formatPrice(finalPrice)}
                                  </span>
                                )}
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => updateDraft(flower.id, { inStock: !draft.inStock })}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors shrink-0 cursor-pointer ${
                              draft.inStock
                                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                : 'bg-stone-100 text-stone-500 border border-stone-200'
                            }`}
                          >
                            {draft.inStock ? 'Mavjud' : 'Tugagan'}
                          </button>
                        </div>

                        {/* Price Input + Telegram Inline Keyboard Steppers */}
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs text-stone-600">
                            <span className="font-medium">Asosiy narx (so'm):</span>
                            <button
                              type="button"
                              onClick={() => handleResetDefaultSingle(flower.id)}
                              className="inline-flex items-center gap-1 text-stone-400 hover:text-stone-700 cursor-pointer"
                            >
                              <RotateCcw className="w-3 h-3" />
                              <span>Asl narx</span>
                            </button>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5">
                            <input
                              type="number"
                              min={1000}
                              max={50000000}
                              step={500}
                              value={draft.price}
                              onChange={(e) =>
                                updateDraft(flower.id, { price: Number(e.target.value) })
                              }
                              className="w-32 sm:w-36 bg-stone-50 border border-stone-200 focus:border-[#229ED9] rounded-xl px-3 py-2 text-sm font-bold text-stone-900 tabular-nums outline-none"
                            />
                            {[-5000, -1000, 1000, 5000].map((delta) => (
                              <button
                                key={delta}
                                type="button"
                                onClick={() =>
                                  updateDraft(flower.id, { price: draft.price + delta })
                                }
                                className="px-2.5 py-2 rounded-xl bg-[#EEF3F8] hover:bg-[#DCE7F2] text-[#1E7EB0] text-xs font-semibold tabular-nums transition-colors cursor-pointer"
                              >
                                {delta > 0 ? `+${delta / 1000}k` : `${delta / 1000}k`}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Discount % Input + Telegram Inline Keyboard Presets */}
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs text-stone-600">
                            <span className="font-medium">Alohida skitka (%):</span>
                            <span className="text-stone-400">0% = umumiy aksiya</span>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5">
                            <input
                              type="number"
                              min={0}
                              max={90}
                              value={draft.discountPercent}
                              onChange={(e) =>
                                updateDraft(flower.id, { discountPercent: Number(e.target.value) })
                              }
                              className="w-16 bg-stone-50 border border-stone-200 focus:border-[#229ED9] rounded-xl px-2.5 py-2 text-sm font-bold text-rose-700 tabular-nums outline-none text-center"
                            />
                            {DISCOUNT_PRESETS.map((pct) => (
                              <button
                                key={pct}
                                type="button"
                                onClick={() =>
                                  updateDraft(flower.id, { discountPercent: pct })
                                }
                                className={`px-2.5 py-2 rounded-xl text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                                  draft.discountPercent === pct
                                    ? 'bg-rose-700 text-white'
                                    : 'bg-[#EEF3F8] hover:bg-[#DCE7F2] text-[#1E7EB0]'
                                }`}
                              >
                                {pct === 0 ? 'Yo‘q' : `-${pct}%`}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Individual Save Button */}
                        <div className="pt-1 flex justify-end">
                          <button
                            type="button"
                            onClick={() => handleSaveSingle(flower.id)}
                            disabled={isSavingThis}
                            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                              isDirty
                                ? 'bg-[#229ED9] hover:bg-[#1b89be] text-white'
                                : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                            }`}
                          >
                            <Save className="w-3.5 h-3.5" />
                            <span>{isSavingThis ? 'Saqlanmoqda...' : 'Saqlash'}</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Sticky Bottom Batch Save */}
                {dirtyFlowerIds.length > 0 && (
                  <div className="p-3 bg-white border-t border-stone-200 shrink-0">
                    <button
                      type="button"
                      onClick={handleSaveAllDirty}
                      disabled={savingAll}
                      className="w-full py-3 rounded-xl bg-[#229ED9] hover:bg-[#1b89be] text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <Check className="w-4 h-4" />
                      <span>
                        {savingAll
                          ? 'Saqlanmoqda...'
                          : `Barcha o'zgarishlarni saqlash (${dirtyFlowerIds.length} ta)`}
                      </span>
                    </button>
                  </div>
                )}
              </>
            ) : (
              /* Tab 2: Storewide Promos & Telegram Share */
              <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-4">
                <form
                  onSubmit={handleSavePromoSettings}
                  className="bg-white rounded-2xl p-4 sm:p-5 border border-stone-200 space-y-4"
                >
                  <h3 className="font-serif-floral text-lg font-bold text-stone-900">
                    Umumiy Juma va Yangi yil aksiyalari
                  </h3>

                  {/* Friday Promo */}
                  <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200/80 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-sm text-stone-900">Juma aksiyasi</p>
                        <p className="text-xs text-stone-500">
                          Har hafta Juma kuni barcha tabiiy gullarga avtomatik chegirma
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setPromoDraft((p) => ({
                            ...p,
                            fridayDiscountEnabled: !p.fridayDiscountEnabled,
                          }))
                        }
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                          promoDraft.fridayDiscountEnabled
                            ? 'bg-emerald-700 text-white'
                            : 'bg-stone-200 text-stone-700'
                        }`}
                      >
                        {promoDraft.fridayDiscountEnabled ? 'Yoqilgan' : "O'chirilgan"}
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <label className="text-xs font-medium text-stone-700">
                        Juma skitka foizi (%):
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={90}
                        value={promoDraft.fridayDiscountPercent}
                        onChange={(e) =>
                          setPromoDraft((p) => ({
                            ...p,
                            fridayDiscountPercent: Number(e.target.value),
                          }))
                        }
                        className="w-20 bg-white border border-stone-200 rounded-lg px-2.5 py-1.5 text-sm font-bold text-stone-900 tabular-nums"
                      />
                    </div>
                  </div>

                  {/* New Year Promo */}
                  <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200/80 space-y-3">
                    <div>
                      <p className="font-semibold text-sm text-stone-900">Yangi yil aksiyasi</p>
                      <p className="text-xs text-stone-500">
                        «Avto» holatida faqat 20-dekabrdan 5-yanvargacha chiqadi
                      </p>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: 'auto' as const, label: 'Avto (Yangi yilda)' },
                        { id: 'on' as const, label: 'Hozir yoqish' },
                        { id: 'off' as const, label: "O'chirish" },
                      ].map((mode) => (
                        <button
                          key={mode.id}
                          type="button"
                          onClick={() =>
                            setPromoDraft((p) => ({ ...p, newYearPromoMode: mode.id }))
                          }
                          className={`py-2 px-2 rounded-lg text-xs font-semibold border cursor-pointer ${
                            promoDraft.newYearPromoMode === mode.id
                              ? 'bg-[#229ED9] text-white border-[#229ED9]'
                              : 'bg-white text-stone-700 border-stone-200'
                          }`}
                        >
                          {mode.label}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs text-stone-600 block mb-1">
                          Donali gullar (%):
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={90}
                          value={promoDraft.newYearStemDiscount}
                          onChange={(e) =>
                            setPromoDraft((p) => ({
                              ...p,
                              newYearStemDiscount: Number(e.target.value),
                            }))
                          }
                          className="w-full bg-white border border-stone-200 rounded-lg px-2.5 py-1.5 text-sm font-bold text-stone-900 tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-stone-600 block mb-1">
                          Guldastalar (%):
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={90}
                          value={promoDraft.newYearBouquetDiscount}
                          onChange={(e) =>
                            setPromoDraft((p) => ({
                              ...p,
                              newYearBouquetDiscount: Number(e.target.value),
                            }))
                          }
                          className="w-full bg-white border border-stone-200 rounded-lg px-2.5 py-1.5 text-sm font-bold text-stone-900 tabular-nums"
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={savingPromo}
                    className="w-full py-3 rounded-xl bg-[#229ED9] hover:bg-[#1b89be] text-white font-bold text-sm cursor-pointer"
                  >
                    {savingPromo ? 'Saqlanmoqda...' : 'Aksiya sozlamalarini saqlash'}
                  </button>
                </form>

                {/* Ready-to-Post Telegram Price List Bubble */}
                <div className="bg-white rounded-2xl p-4 sm:p-5 border border-stone-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif-floral text-lg font-bold text-stone-900">
                      Telegram kanalga tayyor narxnoma
                    </h3>
                  </div>
                  <pre className="whitespace-pre-wrap text-xs text-stone-700 bg-[#F4F7FA] p-3.5 rounded-xl border border-stone-200 max-h-52 overflow-y-auto font-sans leading-relaxed">
                    {telegramChannelPost}
                  </pre>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleCopyTelegramList}
                      className="flex-1 py-2.5 px-4 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {copiedTelegram ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      <span>{copiedTelegram ? 'Nusxalandi!' : 'Matnni nusxalash'}</span>
                    </button>

                    <a
                      href={`https://t.me/share/url?url=${encodeURIComponent(window.location.origin)}&text=${encodeURIComponent(telegramChannelPost)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 py-2.5 px-4 rounded-xl bg-[#229ED9] hover:bg-[#1b89be] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2"
                    >
                      <Send className="w-4 h-4" />
                      <span>Telegramga yuborish</span>
                    </a>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
