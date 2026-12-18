export const DEFAULT_API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export function getApiBaseUrl(): string {
  if (typeof window !== "undefined") {
    const custom = localStorage.getItem("vasu_backend_url");
    if (custom && custom.trim()) return custom.trim().replace(/\/+$/, "");
  }
  return DEFAULT_API_BASE_URL;
}

export const API_BASE_URL = DEFAULT_API_BASE_URL;

export interface StoreInfo {
  store_name: string;
  address: string;
  phone: string;
  email: string;
  updated_at?: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  image_url: string | null;
  display_order: number;
  saree_count: number;
}

export interface Saree {
  id: number;
  sku: string;
  category: number;
  category_name: string;
  category_slug: string;
  name: string;
  slug: string;
  description: string;
  fabric_type: string;
  pallu_note: string;
  section_tag: string;
  color_name: string;
  color_hex: string;
  available_sizes: string;
  sizes: string[];
  price: string;
  discounted_price: string | null;
  effective_price: string;
  discount_percentage: number;
  stock_quantity: number;
  in_stock: boolean;
  image_url: string | null;
  secondary_image_url: string | null;
  is_featured: boolean;
  is_available: boolean;
  updated_at: string;
}

export interface UserProfile {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  full_name: string;
  is_staff: boolean;
  phone: string;
  address_line: string;
  city: string;
  state: string;
  pincode: string;
}

export interface CartItem {
  id: number;
  saree: number;
  saree_details: Saree;
  selected_size: string;
  quantity: number;
  unit_price: string;
  line_total: string;
}

export interface Cart {
  id: number;
  items: CartItem[];
  total_items: number;
  subtotal: string;
}

export interface BookingItem {
  id: number;
  saree_id: number | null;
  saree_slug: string | null;
  saree_name: string;
  saree_image: string;
  saree_price_at_booking: string;
  selected_size: string;
  quantity: number;
  line_total: string;
}

export interface Booking {
  id: number;
  booking_id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  delivery_address: string;
  city: string;
  state: string;
  pincode: string;
  total_amount: string;
  payment_method: string;
  payment_method_display: string;
  payment_status: string;
  payment_status_display: string;
  booking_status: string;
  booking_status_display: string;
  can_cancel: boolean;
  booking_date: string;
  items: BookingItem[];
}

export interface BookingTimelineStep {
  step: string;
  label: string;
  completed: boolean;
}

export interface BookingTrackResponse {
  booking_id: string;
  booking_status: string;
  booking_status_display: string;
  payment_status_display: string;
  total_amount: string;
  booking_date: string;
  timeline: BookingTimelineStep[];
}

async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers["Authorization"] = `Token ${token}`;
  }

  const res = await fetch(`${getApiBaseUrl()}${path}`, {
    ...options,
    headers,
    cache: "no-store",
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const firstErr =
      data?.detail ||
      data?.message ||
      (typeof data === "object" && data !== null
        ? Object.values(data).flat().join(" ")
        : "Request failed");
    throw new Error(String(firstErr || `HTTP ${res.status}`));
  }
  return data as T;
}

export const api = {
  getStoreInfo: () => apiRequest<StoreInfo>("/api/store-info/"),
  getCategories: () => apiRequest<Category[]>("/api/products/categories/"),
  getSarees: (query = "") =>
    apiRequest<Saree[]>(`/api/products/sarees/${query ? `?${query}` : ""}`),
  getLatestPrices: () =>
    apiRequest<
      Array<{
        id: number;
        effective_price: string;
        price: string;
        discounted_price: string | null;
        stock_quantity: number;
        in_stock: boolean;
      }>
    >("/api/products/sarees/prices/"),

  register: (payload: Record<string, string>) =>
    apiRequest<{ token: string; user: UserProfile }>("/api/auth/register/", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  login: (payload: { username: string; password: string }) =>
    apiRequest<{ token: string; user: UserProfile }>("/api/auth/login/", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  logout: (token: string) =>
    apiRequest<{ message: string }>(
      "/api/auth/logout/",
      { method: "POST" },
      token
    ),
  getProfile: (token: string) =>
    apiRequest<UserProfile>("/api/auth/profile/", {}, token),

  getCart: (token: string) => apiRequest<Cart>("/api/cart/", {}, token),
  addToCart: (
    token: string,
    payload: { saree_id: number; quantity?: number; selected_size?: string }
  ) =>
    apiRequest<Cart>(
      "/api/cart/add/",
      { method: "POST", body: JSON.stringify(payload) },
      token
    ),
  updateCartItem: (
    token: string,
    itemId: number,
    payload: { quantity: number; selected_size?: string }
  ) =>
    apiRequest<Cart>(
      `/api/cart/items/${itemId}/`,
      { method: "PATCH", body: JSON.stringify(payload) },
      token
    ),
  removeCartItem: (token: string, itemId: number) =>
    apiRequest<Cart>(
      `/api/cart/items/${itemId}/remove/`,
      { method: "DELETE" },
      token
    ),

  createBooking: (token: string, payload: Record<string, unknown>) =>
    apiRequest<{ message: string; booking: Booking }>(
      "/api/bookings/create/",
      { method: "POST", body: JSON.stringify(payload) },
      token
    ),
  getBookings: (token: string) =>
    apiRequest<Booking[]>("/api/bookings/", {}, token),
  trackBooking: (token: string, bookingId: string) =>
    apiRequest<BookingTrackResponse>(
      `/api/bookings/${encodeURIComponent(bookingId)}/track/`,
      {},
      token
    ),
  cancelBooking: (token: string, bookingId: string) =>
    apiRequest<{ message: string; booking: Booking }>(
      `/api/bookings/${encodeURIComponent(bookingId)}/cancel/`,
      { method: "POST" },
      token
    ),

  askAssistant: (
    message: string,
    history: Array<{ role: "user" | "assistant"; content: string }> = []
  ) =>
    apiRequest<{ reply: string }>("/api/assistant/chat/", {
      method: "POST",
      body: JSON.stringify({ message, history }),
    }),
};

export function formatINR(value: string | number): string {
  const num = typeof value === "string" ? parseFloat(value) : value;
  if (Number.isNaN(num)) return "₹0";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(num);
}

export function resolveMediaUrl(url: string | null | undefined, fallback = ""): string {
  if (!url) return fallback;
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:")) return url;
  if (url.startsWith("/media/")) return `${getApiBaseUrl()}${url}`;
  return url;
}

export interface AdminDashboardData {
  total_sarees: number;
  available_sarees: number;
  total_categories: number;
  total_bookings: number;
  pending_bookings: number;
  confirmed_bookings: number;
  processing_bookings: number;
  shipped_bookings: number;
  completed_bookings: number;
  cancelled_bookings: number;
  total_customers: number;
  total_revenue_completed: string;
}

export interface AdminCustomer {
  id: number;
  username: string;
  email: string;
  full_name: string;
  phone: string;
  city: string;
  total_bookings: number;
  total_spent: string | null;
  date_joined: string;
}

export const adminApi = {
  getDashboard: (token: string) =>
    apiRequest<AdminDashboardData>("/api/admin/dashboard/", {}, token),
  getSarees: (token: string) =>
    apiRequest<Saree[]>("/api/admin/sarees/", {}, token),
  createSaree: (token: string, payload: Record<string, unknown>) =>
    apiRequest<Saree>(
      "/api/admin/sarees/",
      { method: "POST", body: JSON.stringify(payload) },
      token
    ),
  updateSaree: (token: string, id: number, payload: Record<string, unknown>) =>
    apiRequest<Saree>(
      `/api/admin/sarees/${id}/`,
      { method: "PATCH", body: JSON.stringify(payload) },
      token
    ),
  deleteSaree: (token: string, id: number) =>
    fetch(`${getApiBaseUrl()}/api/admin/sarees/${id}/`, {
      method: "DELETE",
      headers: { Authorization: `Token ${token}` },
    }).then((r) => {
      if (!r.ok) throw new Error("Failed to delete saree");
    }),
  getCategories: (token: string) =>
    apiRequest<Category[]>("/api/admin/categories/", {}, token),
  createCategory: (token: string, payload: Record<string, unknown>) =>
    apiRequest<Category>(
      "/api/admin/categories/",
      { method: "POST", body: JSON.stringify(payload) },
      token
    ),
  deleteCategory: (token: string, id: number) =>
    fetch(`${getApiBaseUrl()}/api/admin/categories/${id}/`, {
      method: "DELETE",
      headers: { Authorization: `Token ${token}` },
    }).then((r) => {
      if (!r.ok) throw new Error("Failed to delete category");
    }),
  getBookings: (token: string, query = "") =>
    apiRequest<Booking[]>(`/api/admin/bookings/${query ? `?${query}` : ""}`, {}, token),
  updateBookingStatus: (token: string, bookingId: string, bookingStatus: string) =>
    apiRequest<{ message: string; booking: Booking }>(
      `/api/admin/bookings/${encodeURIComponent(bookingId)}/status/`,
      { method: "PATCH", body: JSON.stringify({ booking_status: bookingStatus }) },
      token
    ),
  getCustomers: (token: string) =>
    apiRequest<AdminCustomer[]>("/api/admin/customers/", {}, token),
  updateStoreInfo: (token: string, payload: Partial<StoreInfo>) =>
    apiRequest<StoreInfo>(
      "/api/admin/store-info/",
      { method: "PATCH", body: JSON.stringify(payload) },
      token
    ),
};
