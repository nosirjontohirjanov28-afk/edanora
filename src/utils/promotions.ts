import { Flower, StorePromoSettings } from '../types';

export const DEFAULT_STORE_SETTINGS: StorePromoSettings = {
  fridayDiscountEnabled: true,
  fridayDiscountPercent: 10,
  newYearPromoMode: 'auto',
  newYearStemDiscount: 10,
  newYearBouquetDiscount: 15,
};

export interface ActivePromotion {
  type: 'new_year' | 'friday' | 'none';
  isFriday: boolean;
  isNewYear: boolean;
  label: string;
  description: string;
  discountPercentForItem: (
    flower: Pick<Flower, 'category' | 'unit' | 'customDiscountPercent'>
  ) => number;
  baseDiscountPercent: number;
}

/**
 * O'zbekiston (Namangan / Toshkent, UTC+5) vaqti bo'yicha haqiqiy sana va hafta kunini aniqlaydi.
 */
export function getUzbekistanDateParts(now: Date = new Date()): {
  year: number;
  month: number;
  day: number;
  weekday: string;
} {
  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Tashkent',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      weekday: 'short',
    });
    const parts = formatter.formatToParts(now);
    const get = (type: string) => parts.find((p) => p.type === type)?.value || '';
    return {
      year: Number(get('year')) || now.getFullYear(),
      month: Number(get('month')) || now.getMonth() + 1,
      day: Number(get('day')) || now.getDate(),
      weekday: get('weekday'),
    };
  } catch {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return {
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      day: now.getDate(),
      weekday: days[now.getDay()],
    };
  }
}

/**
 * Har bir gulning shaxsiy skitkasi hamda umumiy Juma / Yangi yil aksiyalarini hisoblaydi.
 * Agar do'kon egasi biror gul uchun alohida skitka (0% dan katta) belgilagan bo'lsa,
 * o'sha shaxsiy skitka amal qiladi (yoki umumiy aksiya kattaroq bo'lsa — egasi ko'rganidek boshqariladi).
 */
export function getActivePromotion(
  now: Date = new Date(),
  settings: StorePromoSettings = DEFAULT_STORE_SETTINGS
): ActivePromotion {
  const { month, day, weekday } = getUzbekistanDateParts(now);

  const isFridayDay = weekday === 'Fri';
  const isNewYearCalendar = (month === 12 && day >= 20) || (month === 1 && day <= 5);

  const isNewYear =
    settings.newYearPromoMode === 'on' ||
    (settings.newYearPromoMode === 'auto' && isNewYearCalendar);

  const isFriday = settings.fridayDiscountEnabled && isFridayDay;

  if (isNewYear) {
    return {
      type: 'new_year',
      isFriday,
      isNewYear: true,
      label: `Yangi yil munosabati bilan gullar ${settings.newYearStemDiscount}-${settings.newYearBouquetDiscount}% chegirmada!`,
      description: `Donali tabiiy gullarga ${settings.newYearStemDiscount}%, tayyor guldastalarga ${settings.newYearBouquetDiscount}% chegirma amal qilmoqda.`,
      discountPercentForItem: (flower) => {
        if (typeof flower.customDiscountPercent === 'number' && flower.customDiscountPercent > 0) {
          return flower.customDiscountPercent;
        }
        return flower.unit === 'guldasta'
          ? settings.newYearBouquetDiscount
          : settings.newYearStemDiscount;
      },
      baseDiscountPercent: settings.newYearStemDiscount,
    };
  }

  if (isFriday) {
    return {
      type: 'friday',
      isFriday: true,
      isNewYear: false,
      label: `Juma aksiyasi: barcha tabiiy gullarga ${settings.fridayDiscountPercent}% chegirma`,
      description: `Bugun Juma! Uychi gullari do'konida tabiiy gullar uchun ${settings.fridayDiscountPercent}% chegirma amal qilmoqda.`,
      discountPercentForItem: (flower) => {
        if (typeof flower.customDiscountPercent === 'number' && flower.customDiscountPercent > 0) {
          return flower.customDiscountPercent;
        }
        return settings.fridayDiscountPercent;
      },
      baseDiscountPercent: settings.fridayDiscountPercent,
    };
  }

  return {
    type: 'none',
    isFriday: false,
    isNewYear: false,
    label: `Har Juma kuni ${settings.fridayDiscountPercent}% chegirma`,
    description: `Har Juma barcha tabiiy gullar uchun ${settings.fridayDiscountPercent}% Juma aksiyasi amal qiladi.`,
    discountPercentForItem: (flower) => {
      if (typeof flower.customDiscountPercent === 'number' && flower.customDiscountPercent > 0) {
        return flower.customDiscountPercent;
      }
      return 0;
    },
    baseDiscountPercent: 0,
  };
}

export function getDiscountedPrice(
  basePrice: number,
  discountPercent: number
): number {
  if (discountPercent <= 0) return basePrice;
  return Math.round((basePrice * (100 - discountPercent)) / 100 / 100) * 100;
}
