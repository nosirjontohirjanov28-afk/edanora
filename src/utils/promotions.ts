import { Flower } from '../types';

export interface ActivePromotion {
  type: 'new_year' | 'friday' | 'none';
  isFriday: boolean;
  isNewYear: boolean;
  label: string;
  description: string;
  discountPercentForItem: (flower: Pick<Flower, 'category' | 'unit'>) => number;
  baseDiscountPercent: number;
}

/**
 * O'zbekiston (Namangan / Toshkent, UTC+5) vaqti bo'yicha haqiqiy sana va hafta kunini aniqlaydi.
 */
export function getUzbekistanDateParts(now: Date = new Date()): {
  year: number;
  month: number; // 1-12
  day: number; // 1-31
  weekday: string; // 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'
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
 * Haqiqiy avtomatik aksiyalarni tekshiradi:
 * 1) Yangi yil davri (20-dekabrdan 5-yanvargacha): faqat Yangi yil kunlari 10-15% chegirma va banner chiqadi.
 * 2) Juma aksiyasi: har hafta Juma kuni barcha tabiiy gullarga haqiqiy 10% chegirma.
 */
export function getActivePromotion(now: Date = new Date()): ActivePromotion {
  const { month, day, weekday } = getUzbekistanDateParts(now);

  const isFriday = weekday === 'Fri';
  const isNewYear = (month === 12 && day >= 20) || (month === 1 && day <= 5);

  if (isNewYear) {
    return {
      type: 'new_year',
      isFriday,
      isNewYear: true,
      label: 'Yangi yil munosabati bilan gullar 10-15% chegirmada!',
      description:
        'Bayram kunlari munosabati bilan donali tabiiy gullarga 10%, tayyor guldastalarga 15% chegirma amal qilmoqda.',
      discountPercentForItem: (flower) => (flower.unit === 'guldasta' ? 15 : 10),
      baseDiscountPercent: 10,
    };
  }

  if (isFriday) {
    return {
      type: 'friday',
      isFriday: true,
      isNewYear: false,
      label: 'Juma aksiyasi: barcha tabiiy gullarga 10% chegirma',
      description:
        'Bugun Juma! Uychi gullari do‘konida har bir tabiiy gul va guldasta uchun 10% haqiqiy chegirma avtomatik hisoblanadi.',
      discountPercentForItem: () => 10,
      baseDiscountPercent: 10,
    };
  }

  return {
    type: 'none',
    isFriday: false,
    isNewYear: false,
    label: 'Har Juma kuni 10% chegirma',
    description: 'Har Juma barcha tabiiy gullar uchun 10% Juma aksiyasi amal qiladi.',
    discountPercentForItem: () => 0,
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
