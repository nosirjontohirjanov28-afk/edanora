export type FlowerCategory =
  | 'all'
  | 'atirgul'
  | 'piyon-katalina'
  | 'vetka'
  | 'xrizantema'
  | 'lola'
  | 'guldasta';

export interface Flower {
  id: string;
  name: string;
  uzbekTitle: string;
  category: Exclude<FlowerCategory, 'all'>;
  price: number; // asosiy narx (so'm)
  customDiscountPercent?: number; // Do'kon egasi belgilagan alohida skitka (0-90%)
  unit: string; // "dona" | "vetka" | "guldasta"
  image: string;
  images?: string[];
  description: string;
  color: string;
  colorHex: string;
  rating: number;
  reviewsCount: number;
  isPopular?: boolean;
  isNew?: boolean;
  inStock: boolean;
  stemLength: string;
  scent: 'Nozik' | "O'rtacha" | "Xushbo'y" | 'Kuchli';
  freshnessDays: number;
  meaning: string;
  careTip: string;
  tags: string[];
  searchKeywords?: string[];
}

export interface FlowerOverride {
  flowerId: string;
  price: number;
  discountPercent: number;
  inStock: boolean;
}

export interface StorePromoSettings {
  fridayDiscountEnabled: boolean;
  fridayDiscountPercent: number;
  newYearPromoMode: 'auto' | 'on' | 'off';
  newYearStemDiscount: number;
  newYearBouquetDiscount: number;
}

export interface CartItem {
  id: string;
  flower: Flower;
  quantity: number;
  customCardMessage?: string;
}

export interface OrderDetails {
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  recipientName?: string;
  recipientPhone?: string;
  district: string;
  deliveryAddress: string;
  deliveryTime: string;
  paymentMethod: 'click' | 'payme' | 'naqd';
  cardMessage?: string;
  items: CartItem[];
  subtotal: number;
  discountAmount: number;
  totalAmount: number;
  deliveryFee: number;
  createdAt: string;
}
