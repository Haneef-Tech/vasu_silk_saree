"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  LogOut,
  Mail,
  MapPin,
  Minus,
  Package,
  Phone,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import {
  api,
  Booking,
  BookingTrackResponse,
  formatINR,
  resolveMediaUrl,
} from "../lib/api";
import { useStore } from "../context/StoreContext";

export default function FooterAndModals() {
  const {
    storeInfo,
    user,
    token,
    cart,
    bookings,
    authModalOpen,
    setAuthModalOpen,
    bagOpen,
    setBagOpen,
    ordersModalOpen,
    setOrdersModalOpen,
    storeModalOpen,
    setStoreModalOpen,
    loginUser,
    registerUser,
    logoutUser,
    updateBagQty,
    removeFromBag,
    refreshCartAndBookings,
    refreshCatalog,
    notify,
    toasts,
  } = useStore();

  // Auth form state
  const [authTab, setAuthTab] = useState<"login" | "register">("login");
  const [authBusy, setAuthBusy] = useState(false);
  const [authErr, setAuthErr] = useState("");
  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [regData, setRegData] = useState({
    username: "",
    email: "",
    password: "",
    first_name: "",
    last_name: "",
    phone: "",
    address_line: "",
    city: "",
    state: "",
    pincode: "",
  });

  // Checkout / Booking form state
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);
  const [deliveryForm, setDeliveryForm] = useState({
    customer_name: "",
    customer_email: "",
    customer_phone: "",
    delivery_address: "",
    city: "",
    state: "",
    pincode: "",
    notes: "",
  });

  // Track modal state
  const [tracking, setTracking] = useState<BookingTrackResponse | null>(null);

  useEffect(() => {
    if (user) {
      setDeliveryForm((prev) => ({
        ...prev,
        customer_name: prev.customer_name || user.full_name || user.username,
        customer_email: prev.customer_email || user.email,
        customer_phone: prev.customer_phone || user.phone || "",
        delivery_address: prev.delivery_address || user.address_line || "",
        city: prev.city || user.city || "",
        state: prev.state || user.state || "",
        pincode: prev.pincode || user.pincode || "",
      }));
    }
  }, [user]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthErr("");
    setAuthBusy(true);
    try {
      if (authTab === "login") {
        await loginUser(loginUsername, loginPassword);
      } else {
        await registerUser(regData);
      }
    } catch (err) {
      setAuthErr(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setAuthBusy(false);
    }
  };

  const handleBookNow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      setAuthModalOpen(true);
      return;
    }
    setCheckoutBusy(true);
    try {
      const res = await api.createBooking(token, {
        ...deliveryForm,
        payment_method: "COD",
      });
      setConfirmedBooking(res.booking);
      await Promise.all([refreshCartAndBookings(), refreshCatalog()]);
      notify(`Booking ${res.booking.booking_id} confirmed!`, "success");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Booking failed", "error");
    } finally {
      setCheckoutBusy(false);
    }
  };

  const handleTrack = async (bookingId: string) => {
    if (!token) return;
    try {
      const res = await api.trackBooking(token, bookingId);
      setTracking(res);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not load tracking", "error");
    }
  };

  const handleCancelBooking = async (bookingId: string) => {
    if (!token) return;
    try {
      await api.cancelBooking(token, bookingId);
      await Promise.all([refreshCartAndBookings(), refreshCatalog()]);
      if (tracking?.booking_id === bookingId) {
        await handleTrack(bookingId);
      }
      notify(`Booking ${bookingId} cancelled & stock restored`, "info");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Cancellation failed", "error");
    }
  };

  return (
    <>
      {/* Section 10: The Weave & Store Footer */}
      <footer
        id="the-weave"
        className="w-full bg-[#2b0912] text-[#f5ecee] pt-16 pb-10 px-6 border-t border-[#c9973b]/35"
      >
        <div className="mx-auto max-w-[1340px] grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-white/10">
          <div className="md:col-span-2">
            <div className="font-heritage-serif text-2xl font-bold tracking-[0.14em] text-[#e7c677]">
              {storeInfo.store_name}
            </div>
            <div className="text-[11px] tracking-[0.22em] text-[#d4a14a] uppercase mt-1">
              Pure Kanchipuram Silk · Real Gold Zari · Handwoven
            </div>
            <p className="mt-4 max-w-md text-sm text-[#e8dadc]/80 leading-relaxed">
              Woven by hand, worn for a lifetime. Explore pure Kanchipuram mulberry
              silks, bridal heirlooms, and timeless temple-border drapes crafted
              with authentic gold zari.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => (user ? setOrdersModalOpen(true) : setAuthModalOpen(true))}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#d4a14a]/50 bg-white/5 px-4 py-1.5 text-xs font-semibold text-[#e7c677] hover:bg-white/10 transition"
              >
                <Package className="h-3.5 w-3.5 text-[#e7c677]" />
                <span>{user ? "My Bookings & Track" : "Customer Sign In"}</span>
              </button>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold tracking-[0.2em] text-[#e7c677] uppercase mb-4">
              Visit Our Store
            </h4>
            <ul className="space-y-3 text-sm text-[#f3e6e8]/85">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-[#d4a14a] mt-0.5" />
                <span>{storeInfo.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#d4a14a]" />
                <a href={`tel:${storeInfo.phone}`} className="hover:text-[#e7c677]">
                  {storeInfo.phone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#d4a14a]" />
                <a href={`mailto:${storeInfo.email}`} className="hover:text-[#e7c677]">
                  {storeInfo.email}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold tracking-[0.2em] text-[#e7c677] uppercase mb-4">
              Collections
            </h4>
            <ul className="space-y-2 text-sm text-[#f3e6e8]/80">
              <li><a href="#try-the-look" className="hover:text-[#e7c677]">Try the Look</a></li>
              <li><a href="#pick-a-silk" className="hover:text-[#e7c677]">Pick a Silk</a></li>
              <li><a href="#the-rack" className="hover:text-[#e7c677]">The Rack</a></li>
              <li><a href="#the-muse" className="hover:text-[#e7c677]">The Muse Film & Reels</a></li>
              <li><a href="#bridal" className="hover:text-[#e7c677]">The Bridal Collection</a></li>
            </ul>
          </div>
        </div>

        <div className="mx-auto max-w-[1340px] pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#d6c5c8]">
          <span>© {new Date().getFullYear()} {storeInfo.store_name}. All rights reserved.</span>
          <span>Pure Kanchipuram Silk · Cash on Delivery Available</span>
        </div>
      </footer>

      {/* Toast Notifications */}
      <div className="fixed bottom-5 right-5 z-[80] flex flex-col gap-2 max-w-sm">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 16, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8 }}
              className={`rounded-xl px-4 py-3 text-xs font-semibold shadow-xl border ${
                t.tone === "error"
                  ? "bg-[#7f1d1d] text-white border-red-400/40"
                  : t.tone === "success"
                  ? "bg-[#2b0912] text-[#e7c677] border-[#c9973b]/60"
                  : "bg-[#1f191b] text-white border-white/15"
              }`}
            >
              {t.text}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Auth Modal */}
      <AnimatePresence>
        {authModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ scale: 0.94, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.94, y: 16 }}
              className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-[#e7dfd4] max-h-[90vh] overflow-y-auto"
            >
              <button
                type="button"
                onClick={() => setAuthModalOpen(false)}
                className="absolute right-4 top-4 text-[#5f5356] hover:text-[#1a1315]"
                aria-label="Close auth modal"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="text-[10px] font-bold tracking-[0.22em] text-[#c9973b] uppercase">
                VASU KANCHIPATTU SAREES ACCOUNT
              </div>
              <h3 className="mt-1 text-2xl font-bold text-[#1a1315]">
                {authTab === "login" ? "Welcome Back" : "Create Account"}
              </h3>

              <div className="mt-4 flex rounded-full bg-[#f5efe6] p-1">
                {(["login", "register"] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => {
                      setAuthTab(tab);
                      setAuthErr("");
                    }}
                    className={`flex-1 rounded-full py-1.5 text-xs font-semibold capitalize transition ${
                      authTab === tab
                        ? "bg-[#6b162b] text-white shadow"
                        : "text-[#5f5356]"
                    }`}
                  >
                    {tab === "login" ? "Sign In" : "Register"}
                  </button>
                ))}
              </div>

              {authErr && (
                <div className="mt-3 rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
                  {authErr}
                </div>
              )}

              <form onSubmit={handleAuthSubmit} className="mt-4 space-y-3">
                {authTab === "login" ? (
                  <>
                    <input
                      type="text"
                      required
                      placeholder="Username or Email (e.g. ananya)"
                      value={loginUsername}
                      onChange={(e) => setLoginUsername(e.target.value)}
                      className="w-full rounded-xl border border-[#dfd5c7] px-3.5 py-2.5 text-sm outline-none focus:border-[#6b162b]"
                    />
                    <input
                      type="password"
                      required
                      placeholder="Password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="w-full rounded-xl border border-[#dfd5c7] px-3.5 py-2.5 text-sm outline-none focus:border-[#6b162b]"
                    />
                    <div className="text-[11px] text-[#7c6a6d]">
                      Demo Customer: <code>ananya</code> / <code>Customer@12345</code>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="grid grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        required
                        placeholder="First Name"
                        value={regData.first_name}
                        onChange={(e) => setRegData({ ...regData, first_name: e.target.value })}
                        className="rounded-xl border border-[#dfd5c7] px-3 py-2 text-sm outline-none focus:border-[#6b162b]"
                      />
                      <input
                        type="text"
                        placeholder="Last Name"
                        value={regData.last_name}
                        onChange={(e) => setRegData({ ...regData, last_name: e.target.value })}
                        className="rounded-xl border border-[#dfd5c7] px-3 py-2 text-sm outline-none focus:border-[#6b162b]"
                      />
                    </div>
                    <input
                      type="text"
                      required
                      placeholder="Username"
                      value={regData.username}
                      onChange={(e) => setRegData({ ...regData, username: e.target.value })}
                      className="w-full rounded-xl border border-[#dfd5c7] px-3 py-2 text-sm outline-none focus:border-[#6b162b]"
                    />
                    <input
                      type="email"
                      required
                      placeholder="Email Address"
                      value={regData.email}
                      onChange={(e) => setRegData({ ...regData, email: e.target.value })}
                      className="w-full rounded-xl border border-[#dfd5c7] px-3 py-2 text-sm outline-none focus:border-[#6b162b]"
                    />
                    <input
                      type="tel"
                      required
                      placeholder="Phone Number"
                      value={regData.phone}
                      onChange={(e) => setRegData({ ...regData, phone: e.target.value })}
                      className="w-full rounded-xl border border-[#dfd5c7] px-3 py-2 text-sm outline-none focus:border-[#6b162b]"
                    />
                    <input
                      type="password"
                      required
                      placeholder="Password (min 8 chars)"
                      value={regData.password}
                      onChange={(e) => setRegData({ ...regData, password: e.target.value })}
                      className="w-full rounded-xl border border-[#dfd5c7] px-3 py-2 text-sm outline-none focus:border-[#6b162b]"
                    />
                    <input
                      type="text"
                      placeholder="Delivery Address"
                      value={regData.address_line}
                      onChange={(e) => setRegData({ ...regData, address_line: e.target.value })}
                      className="w-full rounded-xl border border-[#dfd5c7] px-3 py-2 text-sm outline-none focus:border-[#6b162b]"
                    />
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        type="text"
                        placeholder="City"
                        value={regData.city}
                        onChange={(e) => setRegData({ ...regData, city: e.target.value })}
                        className="rounded-xl border border-[#dfd5c7] px-3 py-2 text-sm outline-none focus:border-[#6b162b]"
                      />
                      <input
                        type="text"
                        placeholder="State"
                        value={regData.state}
                        onChange={(e) => setRegData({ ...regData, state: e.target.value })}
                        className="rounded-xl border border-[#dfd5c7] px-3 py-2 text-sm outline-none focus:border-[#6b162b]"
                      />
                      <input
                        type="text"
                        placeholder="Pincode"
                        value={regData.pincode}
                        onChange={(e) => setRegData({ ...regData, pincode: e.target.value })}
                        className="rounded-xl border border-[#dfd5c7] px-3 py-2 text-sm outline-none focus:border-[#6b162b]"
                      />
                    </div>
                  </>
                )}

                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full rounded-full bg-[#6b162b] py-3 text-xs font-bold tracking-wider uppercase text-white hover:bg-[#821b35] transition disabled:opacity-60"
                >
                  {authBusy
                    ? "Please wait..."
                    : authTab === "login"
                    ? "Sign In"
                    : "Create Account"}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Shopping Bag & Booking Checkout Drawer */}
      <AnimatePresence>
        {bagOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-sm"
          >
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 280, damping: 28 }}
              className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#efe8dd] px-6 py-4">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="h-5 w-5 text-[#6b162b]" />
                  <h3 className="text-base font-bold text-[#1a1315]">
                    Your Silk Bag ({cart?.total_items ?? 0})
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setBagOpen(false);
                    setConfirmedBooking(null);
                  }}
                  className="text-[#5f5356] hover:text-[#1a1315]"
                  aria-label="Close bag"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-6 py-4">
                {confirmedBooking ? (
                  <div className="rounded-2xl border border-[#c9973b]/50 bg-[#fbf8f3] p-5 text-center">
                    <CheckCircle2 className="mx-auto h-12 w-12 text-green-700" />
                    <h4 className="mt-3 text-lg font-bold text-[#1a1315]">
                      Booking Confirmed!
                    </h4>
                    <p className="mt-1 text-xs text-[#5f5356]">
                      Booking ID:{" "}
                      <strong className="text-[#6b162b]">
                        {confirmedBooking.booking_id}
                      </strong>
                    </p>
                    <p className="mt-2 text-sm font-semibold text-[#1a1315]">
                      Total: {formatINR(confirmedBooking.total_amount)} (Cash on Delivery)
                    </p>
                    <div className="mt-4 flex justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setBagOpen(false);
                          setConfirmedBooking(null);
                          setOrdersModalOpen(true);
                        }}
                        className="rounded-full bg-[#6b162b] px-5 py-2 text-xs font-semibold text-white"
                      >
                        Track Booking
                      </button>
                    </div>
                  </div>
                ) : !user ? (
                  <div className="py-16 text-center">
                    <p className="text-sm text-[#5f5356]">
                      Sign in to save drapes to your bag and place bookings.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setBagOpen(false);
                        setAuthModalOpen(true);
                      }}
                      className="mt-4 rounded-full bg-[#6b162b] px-6 py-2.5 text-xs font-semibold text-white"
                    >
                      Sign In / Register
                    </button>
                  </div>
                ) : !cart || cart.items.length === 0 ? (
                  <div className="py-16 text-center text-sm text-[#5f5356]">
                    Your silk bag is currently empty. Explore Pick a Silk or The Rack to add drapes.
                  </div>
                ) : (
                  <>
                    <div className="divide-y divide-[#f1ece4]">
                      {cart.items.map((item) => (
                        <div key={item.id} className="flex gap-3 py-3.5">
                          <img
                            src={resolveMediaUrl(
                              item.saree_details.image_url,
                              "/images/kanchi-rani.jpg"
                            )}
                            alt={item.saree_details.name}
                            className="h-20 w-16 rounded-lg object-cover border border-[#e7dfd4]"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="truncate text-sm font-semibold text-[#1a1315]">
                              {item.saree_details.name}
                            </div>
                            <div className="text-[11px] text-[#7c6a6d]">
                              Size: {item.selected_size} · {formatINR(item.unit_price)}
                            </div>
                            <div className="mt-2 flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => updateBagQty(item.id, item.quantity - 1)}
                                className="flex h-6 w-6 items-center justify-center rounded-full border border-[#dfd5c7]"
                                aria-label="Decrease quantity"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="text-xs font-semibold">{item.quantity}</span>
                              <button
                                type="button"
                                onClick={() => updateBagQty(item.id, item.quantity + 1)}
                                className="flex h-6 w-6 items-center justify-center rounded-full border border-[#dfd5c7]"
                                aria-label="Increase quantity"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => removeFromBag(item.id)}
                                className="ml-auto text-[#8b1e3f] hover:text-red-700"
                                aria-label="Remove item"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Booking Delivery Form */}
                    <form onSubmit={handleBookNow} className="mt-5 space-y-2.5 border-t border-[#efe8dd] pt-4">
                      <div className="text-xs font-bold tracking-[0.16em] text-[#6b162b] uppercase">
                        Delivery & Booking Details
                      </div>
                      <input
                        type="text"
                        required
                        placeholder="Full Name"
                        value={deliveryForm.customer_name}
                        onChange={(e) =>
                          setDeliveryForm({ ...deliveryForm, customer_name: e.target.value })
                        }
                        className="w-full rounded-xl border border-[#dfd5c7] px-3 py-2 text-xs outline-none focus:border-[#6b162b]"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="email"
                          required
                          placeholder="Email"
                          value={deliveryForm.customer_email}
                          onChange={(e) =>
                            setDeliveryForm({ ...deliveryForm, customer_email: e.target.value })
                          }
                          className="rounded-xl border border-[#dfd5c7] px-3 py-2 text-xs outline-none focus:border-[#6b162b]"
                        />
                        <input
                          type="tel"
                          required
                          placeholder="Phone"
                          value={deliveryForm.customer_phone}
                          onChange={(e) =>
                            setDeliveryForm({ ...deliveryForm, customer_phone: e.target.value })
                          }
                          className="rounded-xl border border-[#dfd5c7] px-3 py-2 text-xs outline-none focus:border-[#6b162b]"
                        />
                      </div>
                      <textarea
                        required
                        rows={2}
                        placeholder="Delivery Address"
                        value={deliveryForm.delivery_address}
                        onChange={(e) =>
                          setDeliveryForm({ ...deliveryForm, delivery_address: e.target.value })
                        }
                        className="w-full rounded-xl border border-[#dfd5c7] px-3 py-2 text-xs outline-none focus:border-[#6b162b]"
                      />
                      <div className="grid grid-cols-3 gap-2">
                        <input
                          type="text"
                          placeholder="City"
                          value={deliveryForm.city}
                          onChange={(e) =>
                            setDeliveryForm({ ...deliveryForm, city: e.target.value })
                          }
                          className="rounded-xl border border-[#dfd5c7] px-3 py-2 text-xs outline-none focus:border-[#6b162b]"
                        />
                        <input
                          type="text"
                          placeholder="State"
                          value={deliveryForm.state}
                          onChange={(e) =>
                            setDeliveryForm({ ...deliveryForm, state: e.target.value })
                          }
                          className="rounded-xl border border-[#dfd5c7] px-3 py-2 text-xs outline-none focus:border-[#6b162b]"
                        />
                        <input
                          type="text"
                          placeholder="Pincode"
                          value={deliveryForm.pincode}
                          onChange={(e) =>
                            setDeliveryForm({ ...deliveryForm, pincode: e.target.value })
                          }
                          className="rounded-xl border border-[#dfd5c7] px-3 py-2 text-xs outline-none focus:border-[#6b162b]"
                        />
                      </div>

                      <div className="flex items-center justify-between pt-2 text-sm font-bold text-[#1a1315]">
                        <span>Total (Cash on Delivery)</span>
                        <span className="text-[#6b162b]">{formatINR(cart.subtotal)}</span>
                      </div>

                      <button
                        type="submit"
                        disabled={checkoutBusy}
                        className="w-full rounded-full bg-[#6b162b] py-3 text-xs font-bold tracking-wider uppercase text-white hover:bg-[#821b35] transition shadow-lg disabled:opacity-60"
                      >
                        {checkoutBusy ? "Confirming Booking..." : "Book Now · Cash on Delivery"}
                      </button>
                    </form>
                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Customer Bookings & Tracking Modal */}
      <AnimatePresence>
        {ordersModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ scale: 0.95, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 12 }}
              className="relative w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl border border-[#e7dfd4] max-h-[88vh] overflow-y-auto"
            >
              <button
                type="button"
                onClick={() => {
                  setOrdersModalOpen(false);
                  setTracking(null);
                }}
                className="absolute right-4 top-4 text-[#5f5356]"
                aria-label="Close bookings modal"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#efe8dd] pb-4 pr-8">
                <div>
                  <div className="text-[10px] font-bold tracking-[0.22em] text-[#c9973b] uppercase">
                    CUSTOMER PORTAL
                  </div>
                  <h3 className="text-xl font-bold text-[#1a1315]">
                    {user?.full_name} · Bookings & Tracking
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    logoutUser();
                    setOrdersModalOpen(false);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#dfd5c7] px-3.5 py-1.5 text-xs font-semibold text-[#6b162b] hover:bg-[#fbf8f3]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>

              {tracking && (
                <div className="mt-4 rounded-xl border border-[#c9973b]/50 bg-[#fbf8f3] p-4">
                  <div className="flex items-center justify-between">
                    <div className="text-xs font-bold text-[#6b162b]">
                      Tracking {tracking.booking_id} · {tracking.booking_status_display}
                    </div>
                    <button
                      type="button"
                      onClick={() => setTracking(null)}
                      className="text-xs text-[#5f5356] underline"
                    >
                      Hide
                    </button>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {tracking.timeline.map((step) => (
                      <div
                        key={step.step}
                        className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                          step.completed
                            ? "bg-[#6b162b] text-white"
                            : "bg-white text-[#7c6a6d] border border-[#e3d7c3]"
                        }`}
                      >
                        {step.label}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-4 space-y-3">
                {bookings.length === 0 ? (
                  <p className="py-10 text-center text-sm text-[#5f5356]">
                    You have not placed any saree bookings yet.
                  </p>
                ) : (
                  bookings.map((b) => (
                    <div
                      key={b.booking_id}
                      className="rounded-xl border border-[#e8dfd2] p-4 text-sm"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="font-bold text-[#6b162b]">{b.booking_id}</span>
                          <span className="ml-2 text-xs text-[#7c6a6d]">
                            {new Date(b.booking_date).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="rounded-full bg-[#f6efe4] px-2.5 py-0.5 text-[11px] font-bold text-[#6b162b]">
                            {b.booking_status_display}
                          </span>
                          <span className="font-bold text-[#1a1315]">
                            {formatINR(b.total_amount)}
                          </span>
                        </div>
                      </div>

                      <div className="mt-2 text-xs text-[#5f5356]">
                        {b.items
                          .map((it) => `${it.saree_name} ×${it.quantity} (${formatINR(it.saree_price_at_booking)})`)
                          .join(" · ")}
                      </div>

                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => handleTrack(b.booking_id)}
                          className="rounded-full border border-[#dfd5c7] px-3.5 py-1 text-xs font-semibold hover:border-[#6b162b]"
                        >
                          Track Status
                        </button>
                        {b.can_cancel && (
                          <button
                            type="button"
                            onClick={() => handleCancelBooking(b.booking_id)}
                            className="rounded-full border border-red-200 px-3.5 py-1 text-xs font-semibold text-red-700 hover:bg-red-50"
                          >
                            Cancel Booking
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Visit the Store Modal */}
      <AnimatePresence>
        {storeModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ scale: 0.94, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.94, y: 12 }}
              className="relative w-full max-w-md rounded-2xl bg-[#2b0912] text-[#f7ecee] p-7 shadow-2xl border border-[#c9973b]/50"
            >
              <button
                type="button"
                onClick={() => setStoreModalOpen(false)}
                className="absolute right-4 top-4 text-[#e7c677]"
                aria-label="Close store modal"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="text-[10px] font-bold tracking-[0.24em] text-[#e7c677] uppercase">
                HERITAGE SHOWROOM
              </div>
              <h3 className="mt-1 font-heritage-serif text-2xl font-bold text-white">
                {storeInfo.store_name}
              </h3>

              <div className="mt-5 space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 text-[#d4a14a] shrink-0 mt-1" />
                  <div>
                    <div className="text-[11px] text-[#d4a14a] uppercase tracking-wider">
                      Store Address
                    </div>
                    <div className="mt-0.5 text-white">{storeInfo.address}</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="h-4 w-4 text-[#d4a14a] shrink-0 mt-1" />
                  <div>
                    <div className="text-[11px] text-[#d4a14a] uppercase tracking-wider">
                      Phone
                    </div>
                    <a href={`tel:${storeInfo.phone}`} className="mt-0.5 block text-white hover:text-[#e7c677]">
                      {storeInfo.phone}
                    </a>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="h-4 w-4 text-[#d4a14a] shrink-0 mt-1" />
                  <div>
                    <div className="text-[11px] text-[#d4a14a] uppercase tracking-wider">
                      Email
                    </div>
                    <a href={`mailto:${storeInfo.email}`} className="mt-0.5 block text-white hover:text-[#e7c677]">
                      {storeInfo.email}
                    </a>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
