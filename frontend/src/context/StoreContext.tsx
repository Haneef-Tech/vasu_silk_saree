"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  api,
  Booking,
  Cart,
  Category,
  Saree,
  StoreInfo,
  UserProfile,
} from "../lib/api";

interface ToastMessage {
  id: number;
  text: string;
  tone: "success" | "error" | "info";
}

interface StoreContextValue {
  sarees: Saree[];
  categories: Category[];
  storeInfo: StoreInfo;
  user: UserProfile | null;
  token: string | null;
  cart: Cart | null;
  bookings: Booking[];
  wishlist: number[];
  loadingCatalog: boolean;
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  bagOpen: boolean;
  setBagOpen: (open: boolean) => void;
  ordersModalOpen: boolean;
  setOrdersModalOpen: (open: boolean) => void;
  storeModalOpen: boolean;
  setStoreModalOpen: (open: boolean) => void;
  toggleWishlist: (sareeId: number) => void;
  addToBag: (sareeId: number, quantity?: number, selectedSize?: string) => Promise<void>;
  updateBagQty: (itemId: number, quantity: number) => Promise<void>;
  removeFromBag: (itemId: number) => Promise<void>;
  loginUser: (username: string, password: string) => Promise<void>;
  registerUser: (payload: Record<string, string>) => Promise<void>;
  logoutUser: () => Promise<void>;
  refreshCartAndBookings: () => Promise<void>;
  refreshCatalog: () => Promise<void>;
  notify: (text: string, tone?: "success" | "error" | "info") => void;
  toasts: ToastMessage[];
}

const DEFAULT_STORE_INFO: StoreInfo = {
  store_name: "Vasu Kanchipattu Sarees",
  address: "Yerraguntla, Vempalli Road, Andhra Pradesh 516309",
  phone: "9182972908",
  email: "konetivasu064@gmail.com",
};

const FALLBACK_SAREES: Saree[] = [
  {
    id: 1,
    sku: "NLM-KAN-001",
    category: 1,
    category_name: "Kanchipuram Icons",
    category_slug: "kanchipuram-icons",
    name: "Kanchi Rani",
    slug: "kanchi-rani",
    description: "Handwoven in Kanchipuram with pure mulberry silk and tested temple zari.",
    fabric_type: "Pure Kanchipuram Mulberry Silk",
    pallu_note: "Rich temple korvai border with peacock motif zari pallu.",
    section_tag: "Pick a Silk",
    color_name: "Rani Crimson",
    color_hex: "#8B1E3F",
    available_sizes: "Free Size",
    sizes: ["Free Size"],
    price: "28500.00",
    discounted_price: "24900.00",
    effective_price: "24900.00",
    discount_percentage: 13,
    stock_quantity: 8,
    in_stock: true,
    image_url: "/images/kanchi-rani.jpg",
    secondary_image_url: "/images/bridal-muhurtham.jpg",
    is_featured: true,
    is_available: true,
    updated_at: "",
  },
  {
    id: 2,
    sku: "NLM-CHK-002",
    category: 4,
    category_name: "Checked Sarees",
    category_slug: "checked-sarees",
    name: "Palace Check",
    slug: "palace-check",
    description: "Classic palace check geometry paired with rich handloom silk lustre.",
    fabric_type: "Pure Kanchipuram Silk",
    pallu_note: "Gold kattam checks with contrast maroon bridal pallu.",
    section_tag: "Pick a Silk",
    color_name: "Temple Gold",
    color_hex: "#B8860B",
    available_sizes: "Free Size",
    sizes: ["Free Size"],
    price: "24000.00",
    discounted_price: null,
    effective_price: "24000.00",
    discount_percentage: 0,
    stock_quantity: 6,
    in_stock: true,
    image_url: "/images/palace-check.jpg",
    secondary_image_url: null,
    is_featured: true,
    is_available: true,
    updated_at: "",
  },
  {
    id: 3,
    sku: "NLM-KAN-003",
    category: 1,
    category_name: "Kanchipuram Icons",
    category_slug: "kanchipuram-icons",
    name: "Bengal Garden",
    slug: "bengal-garden",
    description: "Lively heritage drape inspired by temple courtyard gardens.",
    fabric_type: "Handwoven Tussar & Silk Blend",
    pallu_note: "Botanical floral jaal along a gold-dipped selvedge.",
    section_tag: "Pick a Silk",
    color_name: "Emerald Vriksha",
    color_hex: "#1B4D3E",
    available_sizes: "Free Size",
    sizes: ["Free Size"],
    price: "19500.00",
    discounted_price: "17500.00",
    effective_price: "17500.00",
    discount_percentage: 10,
    stock_quantity: 10,
    in_stock: true,
    image_url: "/images/ivory-elephant.jpg",
    secondary_image_url: null,
    is_featured: true,
    is_available: true,
    updated_at: "",
  },
  {
    id: 4,
    sku: "NLM-BRD-004",
    category: 2,
    category_name: "Bridal Collection",
    category_slug: "bridal-collection",
    name: "Ivory Elephant Muhurtham",
    slug: "ivory-elephant-muhurtham",
    description: "Signature bridal drape from the Try the Look and Bridal Collection.",
    fabric_type: "Pure Kanchipuram Zari Silk",
    pallu_note: "Yali and elephant motifs in antique gold zari on ivory silk.",
    section_tag: "Bridal",
    color_name: "Sacred Ivory",
    color_hex: "#D8C7A8",
    available_sizes: "Free Size",
    sizes: ["Free Size"],
    price: "46000.00",
    discounted_price: "41400.00",
    effective_price: "41400.00",
    discount_percentage: 10,
    stock_quantity: 4,
    in_stock: true,
    image_url: "/images/ivory-elephant.jpg",
    secondary_image_url: null,
    is_featured: true,
    is_available: true,
    updated_at: "",
  },
  {
    id: 5,
    sku: "NLM-BRD-005",
    category: 2,
    category_name: "Bridal Collection",
    category_slug: "bridal-collection",
    name: "Sindooram Temple Bridal",
    slug: "sindooram-temple-bridal",
    description: "Crafted for the muhurtham and every vow after.",
    fabric_type: "3-Ply Kanchipuram Bridal Silk",
    pallu_note: "Grand gopuram border with heavy pure zari wedding pallu.",
    section_tag: "Bridal",
    color_name: "Deep Maroon",
    color_hex: "#5B1124",
    available_sizes: "Free Size",
    sizes: ["Free Size"],
    price: "52000.00",
    discounted_price: null,
    effective_price: "52000.00",
    discount_percentage: 0,
    stock_quantity: 3,
    in_stock: true,
    image_url: "/images/bridal-muhurtham.jpg",
    secondary_image_url: null,
    is_featured: true,
    is_available: true,
    updated_at: "",
  },
  {
    id: 6,
    sku: "NLM-BAN-006",
    category: 3,
    category_name: "Banarasi Heirlooms",
    category_slug: "banarasi-heirlooms",
    name: "Kashi Zari Brocade",
    slug: "kashi-zari-brocade",
    description: "Heirloom Katan silk woven over three weeks by master karigars.",
    fabric_type: "Pure Katan Banarasi Silk",
    pallu_note: "Intricate shikargah brocade with antique gold kadhua pallu.",
    section_tag: "Zari & Brocade",
    color_name: "Midnight Indigo",
    color_hex: "#1E2952",
    available_sizes: "Free Size",
    sizes: ["Free Size"],
    price: "34000.00",
    discounted_price: "30600.00",
    effective_price: "30600.00",
    discount_percentage: 10,
    stock_quantity: 5,
    in_stock: true,
    image_url: "/images/palace-check.jpg",
    secondary_image_url: null,
    is_featured: false,
    is_available: true,
    updated_at: "",
  },
  {
    id: 7,
    sku: "NLM-HLF-007",
    category: 5,
    category_name: "Half Sarees",
    category_slug: "half-sarees",
    name: "Mayuri Silk Half Saree",
    slug: "mayuri-silk-half-saree",
    description: "Festive heritage half saree tailored for auspicious ceremonies.",
    fabric_type: "Pure Kanchipuram Silk",
    pallu_note: "Peacock border skirt paired with sheer gold tissue voni.",
    section_tag: "Half Sarees",
    color_name: "Peacock Teal",
    color_hex: "#0F5257",
    available_sizes: "Free Size",
    sizes: ["Free Size"],
    price: "22500.00",
    discounted_price: null,
    effective_price: "22500.00",
    discount_percentage: 0,
    stock_quantity: 7,
    in_stock: true,
    image_url: "/images/kanchi-rani.jpg",
    secondary_image_url: null,
    is_featured: false,
    is_available: true,
    updated_at: "",
  },
  {
    id: 8,
    sku: "NLM-BLS-008",
    category: 6,
    category_name: "Blouses",
    category_slug: "blouses",
    name: "Gopuram Zari Brocade Blouse",
    slug: "gopuram-zari-brocade-blouse",
    description: "Ready-to-wear pure silk brocade blouse from The Rack collection.",
    fabric_type: "Pure Silk Zari Brocade",
    pallu_note: "Hand-finished temple motif elbow sleeves.",
    section_tag: "Blouses",
    color_name: "Antique Gold",
    color_hex: "#9C7A2F",
    available_sizes: "34,36,38,40,42",
    sizes: ["34", "36", "38", "40", "42"],
    price: "6800.00",
    discounted_price: "5900.00",
    effective_price: "5900.00",
    discount_percentage: 13,
    stock_quantity: 15,
    in_stock: true,
    image_url: "/images/bridal-muhurtham.jpg",
    secondary_image_url: null,
    is_featured: false,
    is_available: true,
    updated_at: "",
  },
];

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [sarees, setSarees] = useState<Saree[]>(FALLBACK_SAREES);
  const [categories, setCategories] = useState<Category[]>([]);
  const [storeInfo, setStoreInfo] = useState<StoreInfo>(DEFAULT_STORE_INFO);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [cart, setCart] = useState<Cart | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);
  const [ordersModalOpen, setOrdersModalOpen] = useState(false);
  const [storeModalOpen, setStoreModalOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback(
    (text: string, tone: "success" | "error" | "info" = "info") => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setToasts((prev) => [...prev, { id, text, tone }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const refreshCatalog = useCallback(async () => {
    try {
      const [sareesData, catsData, infoData] = await Promise.all([
        api.getSarees(),
        api.getCategories(),
        api.getStoreInfo().catch(() => DEFAULT_STORE_INFO),
      ]);
      setSarees(Array.isArray(sareesData) && sareesData.length > 0 ? sareesData : FALLBACK_SAREES);
      setCategories(Array.isArray(catsData) ? catsData : []);
      setStoreInfo(infoData);
    } catch {
      // Keep graceful fallback if backend restarts momentarily
    } finally {
      setLoadingCatalog(false);
    }
  }, []);

  const refreshCartAndBookings = useCallback(
    async (overrideToken?: string | null) => {
      const activeToken = overrideToken ?? token;
      if (!activeToken) {
        setCart(null);
        setBookings([]);
        return;
      }
      try {
        const [cartData, bookingsData] = await Promise.all([
          api.getCart(activeToken),
          api.getBookings(activeToken),
        ]);
        setCart(cartData);
        setBookings(Array.isArray(bookingsData) ? bookingsData : []);
      } catch {
        // Ignore transient errors
      }
    },
    [token]
  );

  // Initial load & restore saved auth + wishlist
  useEffect(() => {
    refreshCatalog();
    const savedToken = localStorage.getItem("noolam_token");
    const savedWish = localStorage.getItem("noolam_wishlist");
    if (savedWish) {
      try {
        setWishlist(JSON.parse(savedWish));
      } catch {
        setWishlist([]);
      }
    }
    if (savedToken) {
      setToken(savedToken);
      api
        .getProfile(savedToken)
        .then((prof) => {
          setUser(prof);
          return refreshCartAndBookings(savedToken);
        })
        .catch(() => {
          localStorage.removeItem("noolam_token");
          setToken(null);
        });
    }
  }, [refreshCatalog, refreshCartAndBookings]);

  // Periodically sync live prices from Django Admin every 15s
  useEffect(() => {
    const timer = setInterval(async () => {
      try {
        const latest = await api.getLatestPrices();
        if (!Array.isArray(latest) || latest.length === 0) return;
        const map = new Map(latest.map((p) => [p.id, p]));
        setSarees((prev) =>
          prev.map((s) => {
            const upd = map.get(s.id);
            return upd
              ? {
                  ...s,
                  price: upd.price,
                  discounted_price: upd.discounted_price,
                  effective_price: upd.effective_price,
                  stock_quantity: upd.stock_quantity,
                  in_stock: upd.in_stock,
                }
              : s;
          })
        );
      } catch {
        // silent background sync
      }
    }, 15000);
    return () => clearInterval(timer);
  }, []);

  const toggleWishlist = useCallback(
    (sareeId: number) => {
      setWishlist((prev) => {
        const exists = prev.includes(sareeId);
        const next = exists ? prev.filter((id) => id !== sareeId) : [...prev, sareeId];
        localStorage.setItem("noolam_wishlist", JSON.stringify(next));
        notify(exists ? "Removed from wishlist" : "Saved to wishlist", "info");
        return next;
      });
    },
    [notify]
  );

  const loginUser = useCallback(
    async (username: string, password: string) => {
      const res = await api.login({ username, password });
      localStorage.setItem("noolam_token", res.token);
      setToken(res.token);
      setUser(res.user);
      await refreshCartAndBookings(res.token);
      setAuthModalOpen(false);
      notify(`Welcome back, ${res.user.full_name}`, "success");
    },
    [notify, refreshCartAndBookings]
  );

  const registerUser = useCallback(
    async (payload: Record<string, string>) => {
      const res = await api.register(payload);
      localStorage.setItem("noolam_token", res.token);
      setToken(res.token);
      setUser(res.user);
      await refreshCartAndBookings(res.token);
      setAuthModalOpen(false);
      notify(`Account created. Welcome, ${res.user.full_name}!`, "success");
    },
    [notify, refreshCartAndBookings]
  );

  const logoutUser = useCallback(async () => {
    if (token) {
      await api.logout(token).catch(() => {});
    }
    localStorage.removeItem("noolam_token");
    setToken(null);
    setUser(null);
    setCart(null);
    setBookings([]);
    notify("Signed out successfully", "info");
  }, [notify, token]);

  const addToBag = useCallback(
    async (sareeId: number, quantity = 1, selectedSize = "Free Size") => {
      if (!token) {
        notify("Please sign in to add sarees to your bag", "info");
        setAuthModalOpen(true);
        return;
      }
      try {
        const updated = await api.addToCart(token, {
          saree_id: sareeId,
          quantity,
          selected_size: selectedSize,
        });
        setCart(updated);
        setBagOpen(true);
        notify("Added to your Vasu Kanchipattu bag", "success");
      } catch (err) {
        notify(err instanceof Error ? err.message : "Could not add to bag", "error");
      }
    },
    [notify, token]
  );

  const updateBagQty = useCallback(
    async (itemId: number, quantity: number) => {
      if (!token) return;
      try {
        const updated = await api.updateCartItem(token, itemId, { quantity });
        setCart(updated);
      } catch (err) {
        notify(err instanceof Error ? err.message : "Could not update quantity", "error");
      }
    },
    [notify, token]
  );

  const removeFromBag = useCallback(
    async (itemId: number) => {
      if (!token) return;
      try {
        const updated = await api.removeCartItem(token, itemId);
        setCart(updated);
        notify("Removed from bag", "info");
      } catch (err) {
        notify(err instanceof Error ? err.message : "Could not remove item", "error");
      }
    },
    [notify, token]
  );

  return (
    <StoreContext.Provider
      value={{
        sarees,
        categories,
        storeInfo,
        user,
        token,
        cart,
        bookings,
        wishlist,
        loadingCatalog,
        authModalOpen,
        setAuthModalOpen,
        bagOpen,
        setBagOpen,
        ordersModalOpen,
        setOrdersModalOpen,
        storeModalOpen,
        setStoreModalOpen,
        toggleWishlist,
        addToBag,
        updateBagQty,
        removeFromBag,
        loginUser,
        registerUser,
        logoutUser,
        refreshCartAndBookings,
        refreshCatalog,
        notify,
        toasts,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}
