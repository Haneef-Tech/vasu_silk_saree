"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Layers,
  LogOut,
  Package,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
} from "lucide-react";
import {
  adminApi,
  AdminCustomer,
  AdminDashboardData,
  api,
  Booking,
  Category,
  formatINR,
  getApiBaseUrl,
  resolveMediaUrl,
  Saree,
  StoreInfo,
} from "../../lib/api";
import {
  DEFAULT_CATEGORIES,
  DEFAULT_STORE_INFO,
  FALLBACK_SAREES,
} from "../../lib/catalogDefaults";

type TabKey = "overview" | "sarees" | "categories" | "bookings" | "customers" | "settings";

function readLocal<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function AdminDashboardPage() {
  const [token, setToken] = useState<string | null>(null);
  const [isLocalMode, setIsLocalMode] = useState(false);
  const [authed, setAuthed] = useState(false);

  // Login form
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [backendUrlInput, setBackendUrlInput] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginBusy, setLoginBusy] = useState(false);

  // Data state
  const [activeTab, setActiveTab] = useState<TabKey>("overview");
  const [dashboard, setDashboard] = useState<AdminDashboardData | null>(null);
  const [sarees, setSarees] = useState<Saree[]>(FALLBACK_SAREES);
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [storeInfo, setStoreInfo] = useState<StoreInfo>(DEFAULT_STORE_INFO);
  const [toast, setToast] = useState<string>("");

  // Filters
  const [bookingSearch, setBookingSearch] = useState("");
  const [bookingStatusFilter, setBookingStatusFilter] = useState("");

  // Add Saree form
  const [newSaree, setNewSaree] = useState({
    name: "",
    category: 1,
    price: "",
    discounted_price: "",
    stock_quantity: "5",
    fabric_type: "Pure Kanchipuram Mulberry Silk",
    color_name: "",
    pallu_note: "",
    image_url: "/images/kanchi-rani.jpg",
    is_featured: true,
    is_available: true,
  });

  // Add Category form
  const [newCatName, setNewCatName] = useState("");
  const [newCatDesc, setNewCatDesc] = useState("");

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3200);
  };

  const loadAllData = useCallback(async (authToken: string | null, localOnly: boolean) => {
    if (!localOnly && authToken) {
      try {
        const [dash, sList, cList, bList, custList, stInfo] = await Promise.all([
          adminApi.getDashboard(authToken),
          adminApi.getSarees(authToken),
          adminApi.getCategories(authToken),
          adminApi.getBookings(authToken),
          adminApi.getCustomers(authToken),
          api.getStoreInfo(),
        ]);
        setDashboard(dash);
        setSarees(Array.isArray(sList) ? sList : []);
        setCategories(Array.isArray(cList) ? cList : []);
        setBookings(Array.isArray(bList) ? bList : []);
        setCustomers(Array.isArray(custList) ? custList : []);
        setStoreInfo(stInfo);
        return;
      } catch {
        // Fallback to local state if backend became unreachable
      }
    }

    const locSarees = readLocal<Saree[]>("vasu_sarees_local", FALLBACK_SAREES);
    const locCats = readLocal<Category[]>("vasu_categories_local", DEFAULT_CATEGORIES);
    const locBookings = readLocal<Booking[]>("vasu_bookings_local", []);
    const locStore = readLocal<StoreInfo>("vasu_store_local", DEFAULT_STORE_INFO);
    setSarees(locSarees);
    setCategories(locCats);
    setBookings(locBookings);
    setStoreInfo(locStore);
    setCustomers([]);

    const completedRevenue = locBookings
      .filter((b) => b.booking_status === "DELIVERED")
      .reduce((sum, b) => sum + parseFloat(b.total_amount || "0"), 0);

    setDashboard({
      total_sarees: locSarees.length,
      available_sarees: locSarees.filter((s) => s.is_available && s.stock_quantity > 0).length,
      total_categories: locCats.length,
      total_bookings: locBookings.length,
      pending_bookings: locBookings.filter((b) => b.booking_status === "PENDING").length,
      confirmed_bookings: locBookings.filter((b) => b.booking_status === "CONFIRMED").length,
      processing_bookings: locBookings.filter((b) => b.booking_status === "PROCESSING").length,
      shipped_bookings: locBookings.filter((b) => b.booking_status === "SHIPPED").length,
      completed_bookings: locBookings.filter((b) => b.booking_status === "DELIVERED").length,
      cancelled_bookings: locBookings.filter((b) => b.booking_status === "CANCELLED").length,
      total_customers: 0,
      total_revenue_completed: String(completedRevenue),
    });
  }, []);

  useEffect(() => {
    setBackendUrlInput(getApiBaseUrl());
    const savedAdminToken = localStorage.getItem("vasu_admin_token");
    const savedMode = localStorage.getItem("vasu_admin_local") === "1";
    if (savedAdminToken) {
      setToken(savedAdminToken);
      setIsLocalMode(false);
      setAuthed(true);
      loadAllData(savedAdminToken, false);
    } else if (savedMode) {
      setIsLocalMode(true);
      setAuthed(true);
      loadAllData(null, true);
    }
  }, [loadAllData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setLoginBusy(true);
    if (backendUrlInput.trim()) {
      localStorage.setItem("vasu_backend_url", backendUrlInput.trim());
    }

    try {
      const res = await api.login({ username, password });
      if (!res.user.is_staff) {
        setLoginError("This account does not have Administrator permissions.");
        setLoginBusy(false);
        return;
      }
      localStorage.setItem("vasu_admin_token", res.token);
      localStorage.removeItem("vasu_admin_local");
      setToken(res.token);
      setIsLocalMode(false);
      setAuthed(true);
      await loadAllData(res.token, false);
    } catch {
      // Allow standalone Netlify admin login using default admin credentials
      if (username.trim() === "admin" && password === "Admin@12345") {
        localStorage.setItem("vasu_admin_local", "1");
        localStorage.removeItem("vasu_admin_token");
        setToken(null);
        setIsLocalMode(true);
        setAuthed(true);
        await loadAllData(null, true);
      } else {
        setLoginError(
          "Could not sign in. For standalone mode use admin / Admin@12345, or connect your live Backend URL below."
        );
      }
    } finally {
      setLoginBusy(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("vasu_admin_token");
    localStorage.removeItem("vasu_admin_local");
    setToken(null);
    setAuthed(false);
    setIsLocalMode(false);
    setPassword("");
  };

  const handleAddSaree = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSaree.name.trim() || !newSaree.price) return;
    if (!isLocalMode && token) {
      try {
        await adminApi.createSaree(token, {
          name: newSaree.name,
          category: Number(newSaree.category),
          price: newSaree.price,
          discounted_price: newSaree.discounted_price || null,
          stock_quantity: Number(newSaree.stock_quantity),
          fabric_type: newSaree.fabric_type,
          color_name: newSaree.color_name,
          pallu_note: newSaree.pallu_note,
          is_featured: newSaree.is_featured,
          is_available: newSaree.is_available,
        });
        await loadAllData(token, false);
        showToast("Saree added to live database!");
        setNewSaree({ ...newSaree, name: "", price: "", discounted_price: "", pallu_note: "" });
        return;
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Failed to add saree");
        return;
      }
    }

    const catObj = categories.find((c) => c.id === Number(newSaree.category)) || categories[0];
    const priceNum = parseFloat(newSaree.price);
    const discNum = newSaree.discounted_price ? parseFloat(newSaree.discounted_price) : null;
    const eff = discNum && discNum < priceNum ? discNum : priceNum;
    const created: Saree = {
      id: Date.now(),
      sku: `VKS-${Date.now().toString().slice(-4)}`,
      category: catObj?.id || 1,
      category_name: catObj?.name || "Kanchipuram Icons",
      category_slug: catObj?.slug || "kanchipuram-icons",
      name: newSaree.name.trim(),
      slug: newSaree.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      description: newSaree.pallu_note || newSaree.fabric_type,
      fabric_type: newSaree.fabric_type,
      pallu_note: newSaree.pallu_note,
      section_tag: "Pick a Silk",
      color_name: newSaree.color_name || "Royal Zari",
      color_hex: "#6B162B",
      available_sizes: "Free Size",
      sizes: ["Free Size"],
      price: priceNum.toFixed(2),
      discounted_price: discNum ? discNum.toFixed(2) : null,
      effective_price: eff.toFixed(2),
      discount_percentage: discNum && discNum < priceNum ? Math.round(((priceNum - discNum) / priceNum) * 100) : 0,
      stock_quantity: Number(newSaree.stock_quantity) || 1,
      in_stock: newSaree.is_available && Number(newSaree.stock_quantity) > 0,
      image_url: newSaree.image_url || "/images/kanchi-rani.jpg",
      secondary_image_url: null,
      is_featured: newSaree.is_featured,
      is_available: newSaree.is_available,
      updated_at: new Date().toISOString(),
    };
    const next = [created, ...sarees];
    localStorage.setItem("vasu_sarees_local", JSON.stringify(next));
    await loadAllData(null, true);
    showToast("Saree added & reflected on storefront!");
    setNewSaree({ ...newSaree, name: "", price: "", discounted_price: "", pallu_note: "" });
  };

  const handleUpdateSaree = async (s: Saree, patch: Partial<Saree>) => {
    if (!isLocalMode && token) {
      try {
        await adminApi.updateSaree(token, s.id, patch as Record<string, unknown>);
        await loadAllData(token, false);
        showToast(`Updated ${s.name}`);
        return;
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Update failed");
        return;
      }
    }

    const next = sarees.map((item) => {
      if (item.id !== s.id) return item;
      const merged = { ...item, ...patch };
      const p = parseFloat(merged.price);
      const d = merged.discounted_price ? parseFloat(merged.discounted_price) : null;
      const eff = d && d < p ? d : p;
      return {
        ...merged,
        effective_price: eff.toFixed(2),
        discount_percentage: d && d < p ? Math.round(((p - d) / p) * 100) : 0,
        in_stock: merged.is_available && merged.stock_quantity > 0,
      };
    });
    localStorage.setItem("vasu_sarees_local", JSON.stringify(next));
    await loadAllData(null, true);
    showToast(`Updated ${s.name}`);
  };

  const handleDeleteSaree = async (s: Saree) => {
    if (!isLocalMode && token) {
      await adminApi.deleteSaree(token, s.id);
      await loadAllData(token, false);
      showToast(`Deleted ${s.name}`);
      return;
    }
    const next = sarees.filter((item) => item.id !== s.id);
    localStorage.setItem("vasu_sarees_local", JSON.stringify(next));
    await loadAllData(null, true);
    showToast(`Deleted ${s.name}`);
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    if (!isLocalMode && token) {
      await adminApi.createCategory(token, { name: newCatName.trim(), description: newCatDesc });
      await loadAllData(token, false);
      setNewCatName("");
      setNewCatDesc("");
      showToast("Category created");
      return;
    }
    const created: Category = {
      id: Date.now(),
      name: newCatName.trim(),
      slug: newCatName.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      description: newCatDesc,
      image_url: null,
      display_order: categories.length + 1,
      saree_count: 0,
    };
    const next = [...categories, created];
    localStorage.setItem("vasu_categories_local", JSON.stringify(next));
    await loadAllData(null, true);
    setNewCatName("");
    setNewCatDesc("");
    showToast("Category added");
  };

  const handleBookingStatus = async (bookingId: string, nextStatus: string) => {
    if (!isLocalMode && token) {
      await adminApi.updateBookingStatus(token, bookingId, nextStatus);
      await loadAllData(token, false);
      showToast(`Booking ${bookingId} → ${nextStatus}`);
      return;
    }
    const next = bookings.map((b) =>
      b.booking_id === bookingId
        ? { ...b, booking_status: nextStatus, booking_status_display: nextStatus }
        : b
    );
    localStorage.setItem("vasu_bookings_local", JSON.stringify(next));
    await loadAllData(null, true);
    showToast(`Booking ${bookingId} → ${nextStatus}`);
  };

  const handleSaveStoreInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (backendUrlInput.trim()) {
      localStorage.setItem("vasu_backend_url", backendUrlInput.trim());
    }
    if (!isLocalMode && token) {
      await adminApi.updateStoreInfo(token, storeInfo);
      await loadAllData(token, false);
      showToast("Store settings saved to backend!");
      return;
    }
    localStorage.setItem("vasu_store_local", JSON.stringify(storeInfo));
    showToast("Store settings saved!");
  };

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      const q = bookingSearch.trim().toLowerCase();
      const matchQ =
        !q ||
        b.booking_id.toLowerCase().includes(q) ||
        b.customer_name.toLowerCase().includes(q) ||
        b.customer_phone.toLowerCase().includes(q);
      const matchStatus =
        !bookingStatusFilter || b.booking_status === bookingStatusFilter;
      return matchQ && matchStatus;
    });
  }, [bookings, bookingSearch, bookingStatusFilter]);

  if (!authed) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#1a050b] via-[#340915] to-[#1a050b] px-4 py-12">
        <div className="w-full max-w-md rounded-3xl border border-[#d4a14a]/50 bg-white p-8 shadow-[0_30px_80px_rgba(0,0,0,0.45)]">
          <div className="flex items-center justify-between mb-6">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6b162b] hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Store</span>
            </Link>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#fbf3e6] px-3 py-1 text-[10px] font-bold tracking-wider text-[#6b162b] uppercase">
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin Portal
            </span>
          </div>

          <h1 className="font-heritage-serif text-3xl font-bold text-[#1a1315]">
            Vasu Kanchipattu Sarees
          </h1>
          <p className="mt-1 text-xs text-[#6f6164]">
            Sign in to manage sarees, prices, categories, bookings, and store settings.
          </p>

          {loginError && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-5 space-y-3.5">
            <div>
              <label className="block text-[11px] font-semibold text-[#4b3e41] mb-1">
                Admin Username
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full rounded-xl border border-[#dfd5c7] px-3.5 py-2.5 text-sm outline-none focus:border-[#6b162b]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#4b3e41] mb-1">
                Password
              </label>
              <input
                type="password"
                required
                placeholder="Enter password (Admin@12345)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-[#dfd5c7] px-3.5 py-2.5 text-sm outline-none focus:border-[#6b162b]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#4b3e41] mb-1">
                Backend API URL (optional when hosted)
              </label>
              <input
                type="url"
                placeholder="http://127.0.0.1:8000"
                value={backendUrlInput}
                onChange={(e) => setBackendUrlInput(e.target.value)}
                className="w-full rounded-xl border border-[#dfd5c7] px-3.5 py-2 text-xs text-[#5f5356] outline-none focus:border-[#6b162b]"
              />
            </div>

            <button
              type="submit"
              disabled={loginBusy}
              className="w-full rounded-full bg-[#6b162b] py-3 text-xs font-bold tracking-[0.14em] text-white uppercase shadow-lg hover:bg-[#821b35] transition disabled:opacity-60"
            >
              {loginBusy ? "Signing In..." : "Sign In to Admin Dashboard"}
            </button>
          </form>

          <div className="mt-4 rounded-xl bg-[#fbf8f3] border border-[#e7dfd4] p-3 text-[11px] text-[#5f5356]">
            Default Admin Login: <strong>admin</strong> / <strong>Admin@12345</strong>
          </div>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-[#fbf8f3] text-[#1a1315]">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 border-b border-[#d4a14a]/40 bg-gradient-to-r from-[#2b0912] via-[#5b1124] to-[#2b0912] text-white shadow">
        <div className="mx-auto max-w-[1360px] px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[#e7c677] bg-[#3c0917] font-heritage-serif font-bold text-[#f7df9d]">
              V
            </div>
            <div>
              <div className="font-heritage-serif text-lg font-bold tracking-wide text-[#fbe8b2]">
                {storeInfo.store_name} · Admin
              </div>
              <div className="text-[10px] tracking-[0.18em] text-[#e7c677]/90 uppercase">
                {isLocalMode ? "Browser Store Mode (Netlify)" : `Connected to ${getApiBaseUrl()}`}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-white/20 transition"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>View Storefront</span>
            </Link>
            {!isLocalMode && (
              <a
                href={`${getApiBaseUrl()}/admin/`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#e7c677]/50 px-3.5 py-1.5 text-xs font-semibold text-[#f7df9d] hover:bg-white/10 transition"
              >
                <span>Django Admin</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-[#6b162b] hover:bg-[#fbf3e6] transition"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="border-b border-[#e7dfd4] bg-white">
        <div className="mx-auto max-w-[1360px] px-6 flex gap-2 overflow-x-auto py-3">
          {(
            [
              ["overview", "Overview", Sparkles],
              ["sarees", `Sarees (${sarees.length})`, Layers],
              ["categories", `Categories (${categories.length})`, Layers],
              ["bookings", `Bookings (${bookings.length})`, Package],
              ["customers", `Customers (${customers.length})`, Users],
              ["settings", "Store Settings", Settings],
            ] as const
          ).map(([key, label, Icon]) => (
            <button
              key={key}
              type="button"
              onClick={() => setActiveTab(key)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold shrink-0 transition ${
                activeTab === key
                  ? "bg-[#6b162b] text-white shadow"
                  : "bg-[#fbf8f3] text-[#4b3e41] hover:bg-[#f2e8d9]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl border border-[#c9973b] bg-[#2b0912] px-4 py-3 text-xs font-semibold text-[#f7df9d] shadow-xl">
          <CheckCircle2 className="h-4 w-4 text-green-400" />
          <span>{toast}</span>
        </div>
      )}

      <div className="mx-auto max-w-[1360px] px-6 py-8">
        {/* OVERVIEW */}
        {activeTab === "overview" && dashboard && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              ["Total Sarees", dashboard.total_sarees, `${dashboard.available_sarees} available`],
              ["Total Bookings", dashboard.total_bookings, "All customer orders"],
              ["Pending Bookings", dashboard.pending_bookings, "Awaiting confirmation"],
              ["Confirmed Bookings", dashboard.confirmed_bookings, `${dashboard.shipped_bookings} shipped`],
              ["Completed Bookings", dashboard.completed_bookings, "Delivered orders"],
              ["Cancelled Bookings", dashboard.cancelled_bookings, "Stock restored"],
              ["Total Customers", dashboard.total_customers, "Registered shoppers"],
              ["Completed Revenue", formatINR(dashboard.total_revenue_completed), "From delivered orders"],
            ].map(([label, val, sub]) => (
              <div
                key={String(label)}
                className="rounded-2xl border border-[#e7dfd4] border-t-4 border-t-[#6b162b] bg-white p-5 shadow-sm"
              >
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#7c6a6d]">
                  {label}
                </div>
                <div className="mt-2 text-2xl font-extrabold text-[#1a1315]">{val}</div>
                <div className="mt-1 text-xs text-[#7c6a6d]">{sub}</div>
              </div>
            ))}
          </div>
        )}

        {/* SAREES MANAGEMENT */}
        {activeTab === "sarees" && (
          <div className="space-y-8">
            <form
              onSubmit={handleAddSaree}
              className="rounded-2xl border border-[#e7dfd4] bg-white p-6 shadow-sm"
            >
              <h2 className="text-base font-bold text-[#6b162b] mb-4 flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Add New Saree
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Saree Name (e.g. Temple Peacock Pattu)"
                  value={newSaree.name}
                  onChange={(e) => setNewSaree({ ...newSaree, name: e.target.value })}
                  className="rounded-xl border border-[#dfd5c7] px-3 py-2 text-xs outline-none focus:border-[#6b162b]"
                />
                <select
                  value={newSaree.category}
                  onChange={(e) => setNewSaree({ ...newSaree, category: Number(e.target.value) })}
                  className="rounded-xl border border-[#dfd5c7] px-3 py-2 text-xs outline-none focus:border-[#6b162b]"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  required
                  placeholder="Price (₹)"
                  value={newSaree.price}
                  onChange={(e) => setNewSaree({ ...newSaree, price: e.target.value })}
                  className="rounded-xl border border-[#dfd5c7] px-3 py-2 text-xs outline-none focus:border-[#6b162b]"
                />
                <input
                  type="number"
                  placeholder="Discounted Price (₹ optional)"
                  value={newSaree.discounted_price}
                  onChange={(e) => setNewSaree({ ...newSaree, discounted_price: e.target.value })}
                  className="rounded-xl border border-[#dfd5c7] px-3 py-2 text-xs outline-none focus:border-[#6b162b]"
                />
                <input
                  type="number"
                  min={0}
                  placeholder="Stock Quantity"
                  value={newSaree.stock_quantity}
                  onChange={(e) => setNewSaree({ ...newSaree, stock_quantity: e.target.value })}
                  className="rounded-xl border border-[#dfd5c7] px-3 py-2 text-xs outline-none focus:border-[#6b162b]"
                />
                <input
                  type="text"
                  placeholder="Fabric Type"
                  value={newSaree.fabric_type}
                  onChange={(e) => setNewSaree({ ...newSaree, fabric_type: e.target.value })}
                  className="rounded-xl border border-[#dfd5c7] px-3 py-2 text-xs outline-none focus:border-[#6b162b]"
                />
                <input
                  type="text"
                  placeholder="Pallu / Description Note"
                  value={newSaree.pallu_note}
                  onChange={(e) => setNewSaree({ ...newSaree, pallu_note: e.target.value })}
                  className="rounded-xl border border-[#dfd5c7] px-3 py-2 text-xs outline-none focus:border-[#6b162b]"
                />
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => {
                      if (typeof reader.result === "string") {
                        setNewSaree((prev) => ({ ...prev, image_url: reader.result as string }));
                      }
                    };
                    reader.readAsDataURL(file);
                  }}
                  className="rounded-xl border border-[#dfd5c7] px-3 py-1.5 text-xs"
                />
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4 text-xs">
                  <label className="inline-flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={newSaree.is_featured}
                      onChange={(e) => setNewSaree({ ...newSaree, is_featured: e.target.checked })}
                    />
                    <span>Featured</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={newSaree.is_available}
                      onChange={(e) => setNewSaree({ ...newSaree, is_available: e.target.checked })}
                    />
                    <span>Available</span>
                  </label>
                </div>
                <button
                  type="submit"
                  className="rounded-full bg-[#6b162b] px-6 py-2 text-xs font-bold text-white hover:bg-[#821b35] transition"
                >
                  + Save Saree
                </button>
              </div>
            </form>

            <div className="overflow-x-auto rounded-2xl border border-[#e7dfd4] bg-white shadow-sm">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#efe8dd] bg-[#fbf8f3] text-[11px] uppercase text-[#6f6164]">
                  <tr>
                    <th className="p-3.5">Saree</th>
                    <th className="p-3.5">Category</th>
                    <th className="p-3.5">Price (₹)</th>
                    <th className="p-3.5">Discount (₹)</th>
                    <th className="p-3.5">Stock</th>
                    <th className="p-3.5">Featured</th>
                    <th className="p-3.5">Available</th>
                    <th className="p-3.5">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f1ece4]">
                  {sarees.map((s) => (
                    <tr key={s.id} className="hover:bg-[#fffdf9]">
                      <td className="p-3.5">
                        <div className="flex items-center gap-3">
                          <img
                            src={resolveMediaUrl(s.image_url, "/images/kanchi-rani.jpg")}
                            alt={s.name}
                            className="h-12 w-10 rounded object-cover border border-[#e7dfd4]"
                          />
                          <div>
                            <div className="font-bold text-[#1a1315]">{s.name}</div>
                            <div className="text-[11px] text-[#7c6a6d]">{s.sku}</div>
                          </div>
                        </div>
                      </td>
                      <td className="p-3.5">{s.category_name}</td>
                      <td className="p-3.5">
                        <input
                          type="number"
                          defaultValue={parseFloat(s.price)}
                          onBlur={(e) => {
                            if (e.target.value && parseFloat(e.target.value) !== parseFloat(s.price)) {
                              handleUpdateSaree(s, { price: e.target.value });
                            }
                          }}
                          className="w-24 rounded-lg border border-[#dfd5c7] px-2 py-1 text-xs"
                        />
                      </td>
                      <td className="p-3.5">
                        <input
                          type="number"
                          placeholder="—"
                          defaultValue={s.discounted_price ? parseFloat(s.discounted_price) : ""}
                          onBlur={(e) => {
                            const val = e.target.value ? e.target.value : null;
                            handleUpdateSaree(s, { discounted_price: val });
                          }}
                          className="w-24 rounded-lg border border-[#dfd5c7] px-2 py-1 text-xs"
                        />
                      </td>
                      <td className="p-3.5">
                        <input
                          type="number"
                          min={0}
                          defaultValue={s.stock_quantity}
                          onBlur={(e) => {
                            const qty = Number(e.target.value);
                            if (!Number.isNaN(qty) && qty !== s.stock_quantity) {
                              handleUpdateSaree(s, { stock_quantity: qty });
                            }
                          }}
                          className="w-16 rounded-lg border border-[#dfd5c7] px-2 py-1 text-xs"
                        />
                      </td>
                      <td className="p-3.5">
                        <input
                          type="checkbox"
                          checked={s.is_featured}
                          onChange={(e) => handleUpdateSaree(s, { is_featured: e.target.checked })}
                        />
                      </td>
                      <td className="p-3.5">
                        <input
                          type="checkbox"
                          checked={s.is_available}
                          onChange={(e) => handleUpdateSaree(s, { is_available: e.target.checked })}
                        />
                      </td>
                      <td className="p-3.5">
                        <button
                          type="button"
                          onClick={() => handleDeleteSaree(s)}
                          className="inline-flex items-center gap-1 rounded-full border border-red-200 px-2.5 py-1 text-[11px] font-semibold text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-3 w-3" />
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* CATEGORIES */}
        {activeTab === "categories" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <form
              onSubmit={handleAddCategory}
              className="rounded-2xl border border-[#e7dfd4] bg-white p-6 shadow-sm space-y-3 h-fit"
            >
              <h2 className="text-base font-bold text-[#6b162b]">Add Category</h2>
              <input
                type="text"
                required
                placeholder="Category Name"
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                className="w-full rounded-xl border border-[#dfd5c7] px-3 py-2 text-xs outline-none focus:border-[#6b162b]"
              />
              <textarea
                rows={3}
                placeholder="Description"
                value={newCatDesc}
                onChange={(e) => setNewCatDesc(e.target.value)}
                className="w-full rounded-xl border border-[#dfd5c7] px-3 py-2 text-xs outline-none focus:border-[#6b162b]"
              />
              <button
                type="submit"
                className="w-full rounded-full bg-[#6b162b] py-2.5 text-xs font-bold text-white"
              >
                + Add Category
              </button>
            </form>

            <div className="md:col-span-2 rounded-2xl border border-[#e7dfd4] bg-white p-6 shadow-sm divide-y divide-[#f1ece4]">
              {categories.map((cat) => (
                <div key={cat.id} className="flex items-center justify-between py-3">
                  <div>
                    <div className="font-bold text-sm text-[#1a1315]">{cat.name}</div>
                    <div className="text-xs text-[#7c6a6d]">{cat.description || cat.slug}</div>
                  </div>
                  <span className="rounded-full bg-[#fbf3e6] px-3 py-1 text-xs font-semibold text-[#6b162b]">
                    {cat.saree_count} sarees
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* BOOKINGS */}
        {activeTab === "bookings" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#7c6a6d]" />
                <input
                  type="text"
                  placeholder="Search by Booking ID, customer name, or phone..."
                  value={bookingSearch}
                  onChange={(e) => setBookingSearch(e.target.value)}
                  className="w-full rounded-full border border-[#dfd5c7] bg-white pl-9 pr-4 py-2 text-xs outline-none focus:border-[#6b162b]"
                />
              </div>
              <select
                value={bookingStatusFilter}
                onChange={(e) => setBookingStatusFilter(e.target.value)}
                className="rounded-full border border-[#dfd5c7] bg-white px-4 py-2 text-xs outline-none focus:border-[#6b162b]"
              >
                <option value="">All Statuses</option>
                <option value="PENDING">Pending</option>
                <option value="CONFIRMED">Confirmed</option>
                <option value="PROCESSING">Processing</option>
                <option value="SHIPPED">Shipped</option>
                <option value="DELIVERED">Delivered</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>

            {filteredBookings.length === 0 ? (
              <div className="rounded-2xl border border-[#e7dfd4] bg-white p-10 text-center text-sm text-[#6f6164]">
                No bookings found yet. Customer bookings will appear here automatically.
              </div>
            ) : (
              <div className="space-y-3">
                {filteredBookings.map((b) => (
                  <div
                    key={b.booking_id}
                    className="rounded-2xl border border-[#e7dfd4] bg-white p-5 shadow-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <span className="font-bold text-sm text-[#6b162b]">{b.booking_id}</span>
                        <span className="ml-3 text-xs text-[#6f6164]">
                          {b.customer_name} · {b.customer_phone} · {b.customer_email}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-sm text-[#1a1315]">
                          {formatINR(b.total_amount)}
                        </span>
                        <select
                          value={b.booking_status}
                          onChange={(e) => handleBookingStatus(b.booking_id, e.target.value)}
                          className="rounded-full border border-[#c9973b] bg-[#fbf8f3] px-3 py-1 text-xs font-semibold text-[#6b162b]"
                        >
                          <option value="PENDING">Pending</option>
                          <option value="CONFIRMED">Confirmed</option>
                          <option value="PROCESSING">Processing</option>
                          <option value="SHIPPED">Shipped</option>
                          <option value="DELIVERED">Delivered</option>
                          <option value="CANCELLED">Cancelled</option>
                        </select>
                      </div>
                    </div>
                    <div className="mt-2 text-xs text-[#5f5356]">
                      Address: {b.delivery_address} {b.city} {b.state} {b.pincode}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* CUSTOMERS */}
        {activeTab === "customers" && (
          <div className="rounded-2xl border border-[#e7dfd4] bg-white p-6 shadow-sm">
            {customers.length === 0 ? (
              <p className="text-sm text-[#6f6164]">
                Registered customer accounts and booking histories appear here when connected to the live backend.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#efe8dd] text-[11px] uppercase text-[#6f6164]">
                    <tr>
                      <th className="p-3">Customer</th>
                      <th className="p-3">Email</th>
                      <th className="p-3">Phone</th>
                      <th className="p-3">City</th>
                      <th className="p-3">Bookings</th>
                      <th className="p-3">Completed Spend</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f1ece4]">
                    {customers.map((c) => (
                      <tr key={c.id}>
                        <td className="p-3 font-bold">{c.full_name}</td>
                        <td className="p-3">{c.email}</td>
                        <td className="p-3">{c.phone || "—"}</td>
                        <td className="p-3">{c.city || "—"}</td>
                        <td className="p-3">{c.total_bookings}</td>
                        <td className="p-3 font-semibold">{formatINR(c.total_spent || 0)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* STORE SETTINGS */}
        {activeTab === "settings" && (
          <form
            onSubmit={handleSaveStoreInfo}
            className="max-w-xl rounded-2xl border border-[#e7dfd4] bg-white p-6 shadow-sm space-y-4"
          >
            <h2 className="text-base font-bold text-[#6b162b]">Store Contact & Backend Connection</h2>
            <div>
              <label className="block text-[11px] font-semibold mb-1">Store Name</label>
              <input
                type="text"
                value={storeInfo.store_name}
                onChange={(e) => setStoreInfo({ ...storeInfo, store_name: e.target.value })}
                className="w-full rounded-xl border border-[#dfd5c7] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1">Store Address</label>
              <textarea
                rows={2}
                value={storeInfo.address}
                onChange={(e) => setStoreInfo({ ...storeInfo, address: e.target.value })}
                className="w-full rounded-xl border border-[#dfd5c7] px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold mb-1">Phone</label>
                <input
                  type="text"
                  value={storeInfo.phone}
                  onChange={(e) => setStoreInfo({ ...storeInfo, phone: e.target.value })}
                  className="w-full rounded-xl border border-[#dfd5c7] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1">Email</label>
                <input
                  type="email"
                  value={storeInfo.email}
                  onChange={(e) => setStoreInfo({ ...storeInfo, email: e.target.value })}
                  className="w-full rounded-xl border border-[#dfd5c7] px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1">Live Django Backend URL</label>
              <input
                type="url"
                value={backendUrlInput}
                onChange={(e) => setBackendUrlInput(e.target.value)}
                placeholder="https://your-backend.onrender.com"
                className="w-full rounded-xl border border-[#dfd5c7] px-3 py-2 text-xs"
              />
            </div>
            <button
              type="submit"
              className="rounded-full bg-[#6b162b] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#821b35] transition"
            >
              Save Store Settings
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
