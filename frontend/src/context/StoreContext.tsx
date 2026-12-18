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
import {
  DEFAULT_CATEGORIES,
  DEFAULT_STORE_INFO,
  FALLBACK_SAREES,
} from "../lib/catalogDefaults";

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

const StoreContext = createContext<StoreContextValue | null>(null);

function readLocalJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [sarees, setSarees] = useState<Saree[]>(FALLBACK_SAREES);
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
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
        api.getStoreInfo().catch(() => readLocalJson("vasu_store_local", DEFAULT_STORE_INFO)),
      ]);
      setSarees(
        Array.isArray(sareesData) && sareesData.length > 0
          ? sareesData
          : readLocalJson("vasu_sarees_local", FALLBACK_SAREES)
      );
      setCategories(
        Array.isArray(catsData) && catsData.length > 0
          ? catsData
          : readLocalJson("vasu_categories_local", DEFAULT_CATEGORIES)
      );
      setStoreInfo(infoData);
    } catch {
      setSarees(readLocalJson("vasu_sarees_local", FALLBACK_SAREES).filter((s) => s.is_available));
      setCategories(readLocalJson("vasu_categories_local", DEFAULT_CATEGORIES));
      setStoreInfo(readLocalJson("vasu_store_local", DEFAULT_STORE_INFO));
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
