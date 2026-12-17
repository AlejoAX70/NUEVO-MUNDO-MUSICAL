/** Contratos del Storefront API que usa la tienda (solo los campos que se leen). */
export interface ApiMoney {
  amount: number;
  currency: string;
  originalAmount?: number;
}

export interface ApiVariant {
  id: string;
  sku: string;
  attributes: Record<string, unknown>;
  stock: number;
  priceOverride: ApiMoney | null;
}

export interface ApiProduct {
  id: string;
  name: string;
  /** Descripción y ficha técnica escritas en el panel (un backend anterior no las envía). */
  description?: string | null;
  specs?: { label: string; value: string }[];
  category: { id: string; name: string } | null;
  subcategory: { id: string; name: string } | null;
  images: { primary: string; images: { url: string; sortOrder: number }[] };
  price: ApiMoney;
  variants: ApiVariant[];
  inStock: boolean;
  totalStock: number;
  createdAt: string;
  discount?: { badgeLabel: string; endsAt?: string };
}

export interface ApiCatalogPage {
  products: ApiProduct[];
  pagination: { page: number; totalPages: number; hasNext: boolean };
}

export interface ApiCategory {
  id: string;
  name: string;
  imageUrl: string | null;
  subcategories: { id: string; name: string; imageUrl: string | null }[];
}

export interface ApiService {
  id: string;
  name: string;
  durationMinutes: number;
  locationType: "ON_SITE" | "REMOTE" | "CUSTOMER_LOCATION";
  price: ApiMoney;
  booking: { minLeadMinutes: number; maxAdvanceDays: number; autoConfirm: boolean };
}

/** GET /storefront/banners: lo que el panel tiene encendido y dentro de sus fechas */
export interface ApiBannerLink {
  id: string;
  linkType: "PRODUCT" | "CATEGORY";
  productId?: string | null;
  categoryId?: string | null;
}
export interface ApiBanners {
  modal?: (ApiBannerLink & { imageUrl: string | null; altText: string | null }) | null;
  persistent?: (ApiBannerLink & { message: string | null })[];
}

export interface ApiSlot {
  startsAt: string;
  time: string;
  staffId: string;
}

export interface ApiAvailability {
  timezone: string;
  days: { date: string; slots: ApiSlot[] }[];
}

export interface ApiBooking {
  reference: string;
  publicToken: string;
  status: "PENDING" | "CONFIRMED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED" | "NO_SHOW";
  timezone: string;
  startsAt: string;
  date: string;
  time: string;
  durationMinutes: number;
  service: { name: string };
  customer: { fullName: string };
  price: ApiMoney;
  notes: string | null;
  canCancel: boolean;
}

export interface ApiStoreInfo {
  id: string;
  name: string;
  paymentsEnabled: boolean;
  currency: string;
  timezone: string;
  bookingEnabled: boolean;
  businessHours: { weekday: number; opensAt: string; closesAt: string }[];
}
