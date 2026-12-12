/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { collection, doc, limit, onSnapshot, query, where } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import { FLOWERS_DATA } from './data/flowers';
import {
  Flower,
  CartItem,
  FlowerCategory,
  FlowerOverride,
  StorePromoSettings,
} from './types';
import {
  DEFAULT_STORE_SETTINGS,
  getActivePromotion,
  getDiscountedPrice,
} from './utils/promotions';
import { PetalBackground } from './components/PetalBackground';
import { Header } from './components/Header';
import { HeroBanner } from './components/HeroBanner';
import { CategoryFilter } from './components/CategoryFilter';
import { FlowerCard } from './components/FlowerCard';
import { FlowerDetailModal } from './components/FlowerDetailModal';
import { BouquetBuilder } from './components/BouquetBuilder';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { TelegramPriceManagerModal } from './components/TelegramPriceManagerModal';
import { QuickCallSection } from './components/QuickCallSection';
import { LocationAndInstagramSection } from './components/LocationAndInstagramSection';
import { FlowerCareGuide } from './components/FlowerCareGuide';
import { Footer } from './components/Footer';
import { OfflineIndicator } from './components/PWAInstallButton';
import { Heart, Search } from 'lucide-react';
import { AnimatePresence } from 'motion/react';

function normalizeUzbekText(input: string): string {
  const cyrillicMap: Record<string, string> = {
    а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'j', з: 'z',
    и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r',
    с: 's', т: 't', у: 'u', ф: 'f', х: 'x', ц: 's', ч: 'ch', ш: 'sh', ъ: '',
    ь: '', э: 'e', ю: 'yu', я: 'ya', ў: "o'", қ: 'q', ғ: "g'", ҳ: 'h',
  };
  return input
    .toLowerCase()
    .trim()
    .split('')
    .map((ch) => cyrillicMap[ch] ?? ch)
    .join('');
}

export default function App() {
  // --- Firebase Auth & Live Firestore Pricing/Promo State ---
  const [user, setUser] = useState<User | null>(null);
  const [overrides, setOverrides] = useState<Record<string, FlowerOverride>>({});
  const [storeSettings, setStoreSettings] = useState<StorePromoSettings>(DEFAULT_STORE_SETTINGS);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
    });
    return unsubscribeAuth;
  }, []);

  useEffect(() => {
    const overridesQuery = query(
      collection(db, 'flowerOverrides'),
      where('price', '>=', 1000),
      limit(100)
    );
    const unsubscribeOverrides = onSnapshot(
      overridesQuery,
      (snapshot) => {
        const nextMap: Record<string, FlowerOverride> = {};
        snapshot.forEach((docSnap) => {
          const data = docSnap.data() as Partial<FlowerOverride>;
          if (typeof data.flowerId === 'string' && typeof data.price === 'number') {
            nextMap[data.flowerId] = {
              flowerId: data.flowerId,
              price: data.price,
              discountPercent: typeof data.discountPercent === 'number' ? data.discountPercent : 0,
              inStock: typeof data.inStock === 'boolean' ? data.inStock : true,
            };
          }
        });
        setOverrides(nextMap);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'flowerOverrides');
      }
    );

    const settingsRef = doc(db, 'storeSettings', 'main');
    const unsubscribeSettings = onSnapshot(
      settingsRef,
      (docSnap) => {
        if (docSnap.exists()) {
          const d = docSnap.data() as Partial<StorePromoSettings>;
          setStoreSettings({
            fridayDiscountEnabled:
              typeof d.fridayDiscountEnabled === 'boolean'
                ? d.fridayDiscountEnabled
                : DEFAULT_STORE_SETTINGS.fridayDiscountEnabled,
            fridayDiscountPercent:
              typeof d.fridayDiscountPercent === 'number'
                ? d.fridayDiscountPercent
                : DEFAULT_STORE_SETTINGS.fridayDiscountPercent,
            newYearPromoMode:
              d.newYearPromoMode === 'auto' ||
              d.newYearPromoMode === 'on' ||
              d.newYearPromoMode === 'off'
                ? d.newYearPromoMode
                : DEFAULT_STORE_SETTINGS.newYearPromoMode,
            newYearStemDiscount:
              typeof d.newYearStemDiscount === 'number'
                ? d.newYearStemDiscount
                : DEFAULT_STORE_SETTINGS.newYearStemDiscount,
            newYearBouquetDiscount:
              typeof d.newYearBouquetDiscount === 'number'
                ? d.newYearBouquetDiscount
                : DEFAULT_STORE_SETTINGS.newYearBouquetDiscount,
          });
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'storeSettings/main');
      }
    );

    return () => {
      unsubscribeOverrides();
      unsubscribeSettings();
    };
  }, []);

  const activePromotion = useMemo(
    () => getActivePromotion(new Date(), storeSettings),
    [storeSettings]
  );

  // Merge static catalog with live Firestore prices & custom discounts
  const liveFlowers = useMemo<Flower[]>(() => {
    return FLOWERS_DATA.map((flower) => {
      const ov = overrides[flower.id];
      if (!ov) return flower;
      return {
        ...flower,
        price: ov.price,
        customDiscountPercent: ov.discountPercent,
        inStock: ov.inStock,
      };
    });
  }, [overrides]);

  // --- Persistent Cart & Favorites ---
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('uychi_gullari_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('uychi_gullari_favorites');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('uychi_gullari_cart', JSON.stringify(cartItems));
    } catch {
      // ignore
    }
  }, [cartItems]);

  useEffect(() => {
    try {
      localStorage.setItem('uychi_gullari_favorites', JSON.stringify(favorites));
    } catch {
      // ignore
    }
  }, [favorites]);

  // Keep standard catalog items in cart synced with latest Firestore price & discount
  const syncedCartItems = useMemo(() => {
    return cartItems.map((item) => {
      const latest = liveFlowers.find((f) => f.id === item.flower.id);
      return latest ? { ...item, flower: latest } : item;
    });
  }, [cartItems, liveFlowers]);

  // --- Filtering & Sorting ---
  const [activeCategory, setActiveCategory] = useState<FlowerCategory>('all');
  const [sortBy, setSortBy] = useState<'popular' | 'price-asc' | 'price-desc' | 'rating'>('popular');
  const [searchQuery, setSearchQuery] = useState('');
  const [showingFavoritesOnly, setShowingFavoritesOnly] = useState(false);

  // --- UI Modals / Drawers ---
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isBuilderOpen, setIsBuilderOpen] = useState(false);
  const [isPriceManagerOpen, setIsPriceManagerOpen] = useState(false);
  const [selectedFlowerDetailId, setSelectedFlowerDetailId] = useState<string | null>(null);
  const [petalsEnabled, setPetalsEnabled] = useState(true);

  const selectedFlowerDetail = useMemo(
    () => liveFlowers.find((f) => f.id === selectedFlowerDetailId) || null,
    [liveFlowers, selectedFlowerDetailId]
  );

  // --- Filtered & Sorted Natural Flowers ---
  const filteredFlowers = useMemo(() => {
    let result = [...liveFlowers];

    if (showingFavoritesOnly) {
      result = result.filter((flower) => favorites.includes(flower.id));
    }

    if (activeCategory !== 'all') {
      result = result.filter((flower) => flower.category === activeCategory);
    }

    if (searchQuery.trim()) {
      const queryText = normalizeUzbekText(searchQuery);
      result = result.filter(
        (flower) =>
          normalizeUzbekText(flower.uzbekTitle).includes(queryText) ||
          normalizeUzbekText(flower.name).includes(queryText) ||
          normalizeUzbekText(flower.description).includes(queryText) ||
          normalizeUzbekText(flower.category).includes(queryText) ||
          flower.tags.some((tag) => normalizeUzbekText(tag).includes(queryText)) ||
          (flower.searchKeywords &&
            flower.searchKeywords.some((kw) => normalizeUzbekText(kw).includes(queryText)))
      );
    }

    if (sortBy === 'popular') {
      result.sort((a, b) => {
        if (a.isPopular && !b.isPopular) return -1;
        if (!a.isPopular && b.isPopular) return 1;
        return b.reviewsCount - a.reviewsCount;
      });
    } else if (sortBy === 'price-asc') {
      result.sort((a, b) => {
        const priceA = getDiscountedPrice(a.price, activePromotion.discountPercentForItem(a));
        const priceB = getDiscountedPrice(b.price, activePromotion.discountPercentForItem(b));
        return priceA - priceB;
      });
    } else if (sortBy === 'price-desc') {
      result.sort((a, b) => {
        const priceA = getDiscountedPrice(a.price, activePromotion.discountPercentForItem(a));
        const priceB = getDiscountedPrice(b.price, activePromotion.discountPercentForItem(b));
        return priceB - priceA;
      });
    } else if (sortBy === 'rating') {
      result.sort((a, b) => b.rating - a.rating);
    }

    return result;
  }, [liveFlowers, activeCategory, sortBy, searchQuery, showingFavoritesOnly, favorites, activePromotion]);

  // --- Cart Actions ---
  const handleAddToCart = (flower: Flower, quantity = 1, note?: string) => {
    const cleanNote = note?.trim() ? note.trim() : undefined;
    setCartItems((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.flower.id === flower.id && item.customCardMessage === cleanNote
      );

      if (existingIndex > -1) {
        const next = [...prev];
        next[existingIndex] = {
          ...next[existingIndex],
          quantity: next[existingIndex].quantity + quantity,
        };
        return next;
      }

      return [
        ...prev,
        {
          id: `${flower.id}-${Date.now()}`,
          flower,
          quantity,
          customCardMessage: cleanNote,
        },
      ];
    });
  };

  const handleUpdateQuantity = (id: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) => {
          if (item.id === id) {
            const nextQty = item.quantity + delta;
            return nextQty > 0 ? { ...item, quantity: nextQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const handleRemoveCartItem = (id: string) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const handleToggleFavorite = (flowerId: string) => {
    setFavorites((prev) =>
      prev.includes(flowerId) ? prev.filter((id) => id !== flowerId) : [...prev, flowerId]
    );
  };

  const handleAddCustomBouquet = (customItem: Flower, quantity: number, cardNote: string) => {
    handleAddToCart(customItem, quantity, cardNote);
    setIsCartOpen(true);
  };

  const totalCartCount = syncedCartItems.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <div
      id="top"
      className="min-h-screen bg-[#FAF8F5] text-[#23201E] flex flex-col relative selection:bg-rose-200 selection:text-rose-950"
    >
      <PetalBackground enabled={petalsEnabled} />

      <Header
        cartCount={totalCartCount}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenCustomBuilder={() => setIsBuilderOpen(true)}
        onOpenPriceManager={() => setIsPriceManagerOpen(true)}
      />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 w-full z-10">
        <HeroBanner
          onSelectCategory={(cat) => {
            setActiveCategory(cat);
            setShowingFavoritesOnly(false);
            const el = document.getElementById('catalog-products-section');
            el?.scrollIntoView({ behavior: 'smooth' });
          }}
          onOpenBuilder={() => setIsBuilderOpen(true)}
          promotion={activePromotion}
        />

        {/* Natural Flowers Catalog */}
        <section id="catalog-products-section">
          <div className="mb-5">
            <h2 className="font-serif-floral text-2xl sm:text-3xl font-bold text-stone-900">
              Tabiiy gullar katalogi
            </h2>
            <p className="text-xs sm:text-sm text-stone-500 mt-1">
              Har bir gul yangi uzilgan tirik holda taqdim etiladi
            </p>
          </div>

          {showingFavoritesOnly && (
            <div className="mb-4 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-between text-xs sm:text-sm text-rose-900">
              <span className="flex items-center gap-2 font-semibold">
                <Heart className="w-4 h-4 fill-rose-700 text-rose-700" />
                <span>Sevimli gullaringiz ({filteredFlowers.length} ta)</span>
              </span>
              <button
                type="button"
                onClick={() => setShowingFavoritesOnly(false)}
                className="underline hover:text-rose-950 font-medium cursor-pointer"
              >
                Barchasini ko'rish
              </button>
            </div>
          )}

          <CategoryFilter
            activeCategory={activeCategory}
            onSelectCategory={(cat) => {
              setActiveCategory(cat);
              setShowingFavoritesOnly(false);
            }}
            sortBy={sortBy}
            onSortChange={setSortBy}
            totalFiltered={filteredFlowers.length}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            favoritesCount={favorites.length}
            showingFavoritesOnly={showingFavoritesOnly}
            onToggleFavoritesOnly={() => setShowingFavoritesOnly(!showingFavoritesOnly)}
            petalsEnabled={petalsEnabled}
            onTogglePetals={() => setPetalsEnabled(!petalsEnabled)}
          />

          {filteredFlowers.length === 0 ? (
            <div className="py-16 text-center bg-white rounded-3xl border border-stone-200 p-8">
              <div className="w-14 h-14 rounded-full bg-stone-100 flex items-center justify-center mx-auto mb-3">
                <Search className="w-6 h-6 text-stone-400" />
              </div>
              <h3 className="font-serif-floral text-xl font-bold text-stone-900 mb-1">
                Qidiruv bo'yicha gul topilmadi
              </h3>
              <p className="text-xs sm:text-sm text-stone-500 max-w-sm mx-auto mb-5">
                Boshqa gul nomini kiriting (masalan: Jumila, Piyon, Ramashka, Gvazdika, Lola).
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('all');
                  setShowingFavoritesOnly(false);
                }}
                className="px-5 py-2.5 rounded-full bg-rose-700 hover:bg-rose-800 text-white font-semibold text-xs sm:text-sm cursor-pointer"
              >
                Barcha gullarni ko'rsatish
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
              <AnimatePresence>
                {filteredFlowers.map((flower) => (
                  <FlowerCard
                    key={flower.id}
                    flower={flower}
                    onAddToCart={(f, q) => handleAddToCart(f, q)}
                    onOpenDetails={(f) => setSelectedFlowerDetailId(f.id)}
                    isFavorite={favorites.includes(flower.id)}
                    onToggleFavorite={handleToggleFavorite}
                    promotion={activePromotion}
                  />
                ))}
              </AnimatePresence>
            </div>
          )}
        </section>

        {/* Quick Call & Callback Section */}
        <QuickCallSection />

        {/* Shop Location & Official Instagram Section */}
        <LocationAndInstagramSection />

        {/* Flower Care Guide */}
        <FlowerCareGuide />
      </main>

      <Footer
        onSelectCategory={(cat) => {
          setActiveCategory(cat);
          setShowingFavoritesOnly(false);
        }}
        onOpenPriceManager={() => setIsPriceManagerOpen(true)}
      />

      <FlowerDetailModal
        flower={selectedFlowerDetail}
        onClose={() => setSelectedFlowerDetailId(null)}
        onAddToCart={handleAddToCart}
        isFavorite={selectedFlowerDetail ? favorites.includes(selectedFlowerDetail.id) : false}
        onToggleFavorite={handleToggleFavorite}
        promotion={activePromotion}
      />

      <BouquetBuilder
        isOpen={isBuilderOpen}
        onClose={() => setIsBuilderOpen(false)}
        onAddCustomBouquetToCart={handleAddCustomBouquet}
        promotion={activePromotion}
        flowers={liveFlowers}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={syncedCartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={handleClearCart}
        onProceedToCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
        promotion={activePromotion}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        items={syncedCartItems}
        onOrderPlaced={() => {
          handleClearCart();
        }}
        promotion={activePromotion}
      />

      <TelegramPriceManagerModal
        isOpen={isPriceManagerOpen}
        onClose={() => setIsPriceManagerOpen(false)}
        user={user}
        flowers={liveFlowers}
        overrides={overrides}
        storeSettings={storeSettings}
        activePromotion={activePromotion}
      />

      <OfflineIndicator />
    </div>
  );
}
