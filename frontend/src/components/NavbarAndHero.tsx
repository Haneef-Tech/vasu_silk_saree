"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Heart,
  MapPin,
  Package,
  ShoppingBag,
  Sparkles,
  User,
} from "lucide-react";
import { useStore } from "../context/StoreContext";

const TICKER_ITEMS = [
  { tag: "VASU KANCHIPATTU", text: "Handwoven in Kanchipuram, one saree at a time" },
  { tag: "TRY THE LOOK", text: "Eight Kanjivaram looks, styled head to toe" },
  { tag: "PURE ZARI", text: "Silver-core zari woven into every temple border" },
  { tag: "THE RACK", text: "Browse the full rail of silks" },
  { tag: "BRIDAL", text: "Heirloom bridal silks for the day that matters" },
];

const HERO_SLIDES = [
  {
    src: "/images/hero-two-ladies.jpg",
    alt: "Two ladies entering Vasu Kanchipattu Sarees heritage showroom showcasing silk sarees",
    caption: "Showroom Arrival · Royal Kanchipuram Silks",
  },
  {
    src: "/images/hero-showroom.jpg",
    alt: "Vasu Kanchipattu Sarees grand silk showroom interior with stacked zari sarees",
    caption: "Heritage Atelier · Handwoven Zari Looms",
  },
  {
    src: "/images/muse-film.jpg",
    alt: "Graceful drape in crimson and pure gold Kanchipuram silk saree",
    caption: "Temple Courtyard · Pure Gold Zari Drapes",
  },
];

const ZARI_PARTICLES = [
  { left: "14%", top: "22%", size: 6, delay: 0 },
  { left: "30%", top: "68%", size: 8, delay: 0.6 },
  { left: "50%", top: "18%", size: 5, delay: 1.2 },
  { left: "68%", top: "74%", size: 8, delay: 0.3 },
  { left: "82%", top: "24%", size: 7, delay: 1.0 },
  { left: "91%", top: "58%", size: 9, delay: 1.6 },
];

export function TickerStrip() {
  return (
    <div className="w-full overflow-hidden bg-[#2b0912] border-y border-[#c9973b]/35 py-3">
      <div className="animate-noolam-ticker flex items-center gap-8 whitespace-nowrap text-xs tracking-wide">
        {[...TICKER_ITEMS, ...TICKER_ITEMS, ...TICKER_ITEMS].map((item, idx) => (
          <div key={idx} className="flex items-center gap-3">
            <span className="text-[#c9973b]">◆</span>
            <span className="font-bold tracking-[0.14em] text-[#e7c677] uppercase">
              {item.tag}
            </span>
            <span className="text-[#f3e6e8]/85">{item.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function NavbarAndHero() {
  const {
    storeInfo,
    user,
    cart,
    wishlist,
    setAuthModalOpen,
    setBagOpen,
    setOrdersModalOpen,
    setStoreModalOpen,
  } = useStore();
  const [activeNav, setActiveNav] = useState("Home");
  const [slideIdx, setSlideIdx] = useState(0);
  const [heroTilt, setHeroTilt] = useState({ rx: 0, ry: 0, px: 0, py: 0 });

  // Auto-advance the 3 hero slides smoothly every 4.5 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  const navLinks = [
    { label: "Home", href: "#home" },
    { label: "Try the Look", href: "#try-the-look" },
    { label: "Pick a Silk", href: "#pick-a-silk" },
    { label: "The Rack", href: "#the-rack" },
    { label: "The Muse", href: "#the-muse" },
    { label: "Bridal", href: "#bridal" },
    { label: "The Weave", href: "#the-weave" },
  ];

  const bagCount = cart?.total_items ?? 0;
  const activeSlide = HERO_SLIDES[slideIdx];

  return (
    <section
      id="home"
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        setHeroTilt({ rx: -y * 8, ry: x * 10, px: x * 18, py: y * 14 });
      }}
      onMouseLeave={() => setHeroTilt({ rx: 0, ry: 0, px: 0, py: 0 })}
      className="relative min-h-[95vh] w-full overflow-hidden flex flex-col justify-between bg-[#1a050b] perspective-1200"
    >
      {/* 3 Auto-Sliding Showroom & Saree Showcase Backdrop (Always pinned on scroll) */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <AnimatePresence mode="sync">
          <motion.div
            key={activeSlide.src}
            initial={{ opacity: 0, scale: 1.12 }}
            animate={{
              opacity: 1,
              scale: [1.04, 1.1, 1.04],
              x: [0, -10, 8, 0],
            }}
            exit={{ opacity: 0, transition: { duration: 1.1, ease: "easeInOut" } }}
            transition={{
              opacity: { duration: 1.1, ease: "easeInOut" },
              scale: { duration: 12, repeat: Infinity, ease: "easeInOut" },
              x: { duration: 12, repeat: Infinity, ease: "easeInOut" },
            }}
            className="absolute inset-0"
          >
            <img
              src={activeSlide.src}
              alt={activeSlide.alt}
              className="h-full w-full object-cover object-center"
            />
          </motion.div>
        </AnimatePresence>

        {/* Moving 3D Golden Zari Light Sweep */}
        <motion.div
          animate={{ x: ["-40%", "140%"] }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut", repeatDelay: 2 }}
          className="pointer-events-none absolute inset-y-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-[#f5da96]/14 to-transparent"
        />

        {/* Cinematic Gradient Scrim */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#170409]/92 via-[#170409]/50 to-transparent" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#170409]/90 via-transparent to-[#170409]/55" />
      </div>

      {/* Subtle 3D Temple Gold Framing Arc */}
      <motion.div
        animate={{
          rotateX: heroTilt.rx * 0.6,
          rotateY: heroTilt.ry * 0.6,
          x: heroTilt.px * 0.3,
          y: heroTilt.py * 0.3,
        }}
        transition={{ type: "spring", stiffness: 120, damping: 24 }}
        className="pointer-events-none absolute inset-6 z-10 hidden md:block rounded-3xl border border-[#e7c677]/18"
      />

      {/* Floating 3D Golden Zari Glow Embers */}
      <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
        {ZARI_PARTICLES.map((p, idx) => (
          <motion.span
            key={idx}
            initial={{ opacity: 0.25, y: 0 }}
            animate={{
              opacity: [0.25, 0.9, 0.25],
              y: [-16, 20, -16],
              x: [0, heroTilt.px * (idx % 2 === 0 ? 0.45 : -0.35), 0],
              scale: [0.85, 1.4, 0.85],
            }}
            transition={{
              duration: 5 + idx * 0.6,
              delay: p.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            style={{
              left: p.left,
              top: p.top,
              width: p.size,
              height: p.size,
            }}
            className="absolute rounded-full bg-[#f1d18a] shadow-[0_0_18px_rgba(241,209,138,0.9)]"
          />
        ))}
      </div>

      {/* Glass Pill Navbar */}
      <header className="relative z-30 mx-auto w-full max-w-[1360px] px-4 pt-5">
        <nav className="flex flex-wrap items-center justify-between gap-3 rounded-full border border-[#d4a14a]/50 bg-[#2a1016]/75 px-4 py-2.5 backdrop-blur-xl shadow-[0_14px_45px_rgba(0,0,0,0.45)]">
          {/* Logo */}
          <a href="#home" className="flex items-center gap-2.5 pl-1.5">
            <motion.div
              whileHover={{ rotateY: 180 }}
              transition={{ duration: 0.6 }}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#e7c677]/75 bg-gradient-to-br from-[#7a162f] to-[#3c0917] text-[#f5da96] font-heritage-serif text-lg font-bold shadow"
            >
              V
            </motion.div>
            <div className="leading-tight">
              <div className="font-heritage-serif text-sm sm:text-base font-bold tracking-[0.08em] text-[#fbf2df]">
                {storeInfo.store_name}
              </div>
              <div className="text-[9px] tracking-[0.22em] text-[#e7c677] uppercase">
                Pure Kanchipuram Zari
              </div>
            </div>
          </a>

          {/* Nav Links */}
          <div className="hidden xl:flex items-center gap-1">
            {navLinks.map((link) => {
              const active = activeNav === link.label;
              return (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={() => setActiveNav(link.label)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all duration-300 ${
                    active
                      ? "bg-gradient-to-r from-[#d4a14a] to-[#f1d18a] text-[#2b0912] font-semibold shadow-md"
                      : "text-[#f7ecee]/90 hover:text-white hover:bg-white/10"
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => (user ? setOrdersModalOpen(true) : setAuthModalOpen(true))}
              className="flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-3 py-1.5 text-xs text-[#f8eef0] hover:bg-white/15 transition"
              title={user ? "My Bookings & Account" : "Sign In / Register"}
            >
              {user ? (
                <Package className="h-3.5 w-3.5 text-[#e7c677]" />
              ) : (
                <User className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">
                {user ? user.first_name || user.username : "Sign In"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                const el = document.getElementById("pick-a-silk");
                el?.scrollIntoView({ behavior: "smooth" });
              }}
              aria-label="Wishlist"
              className="relative flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white hover:bg-white/15 transition"
            >
              <Heart className="h-4 w-4" />
              {wishlist.length > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#d4a14a] text-[10px] font-bold text-[#2b0912]">
                  {wishlist.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setBagOpen(true)}
              aria-label="Shopping Bag"
              className="relative flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white hover:bg-white/15 transition"
            >
              <ShoppingBag className="h-4 w-4" />
              {bagCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#d4a14a] text-[10px] font-bold text-[#2b0912]">
                  {bagCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setStoreModalOpen(true)}
              className="flex items-center gap-2 rounded-full border border-[#d4a14a]/50 bg-[#7a162f] pl-4 pr-1.5 py-1.5 text-xs font-semibold text-white hover:bg-[#8e1a37] transition shadow-lg"
            >
              <span>Visit the Store</span>
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#6b162b]">
                <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            </button>
          </div>
        </nav>
      </header>

      {/* Hero Headline, 3D Depth Content & Slide Controls */}
      <div className="relative z-20 mx-auto w-full max-w-[1360px] px-6 pb-10 pt-20 md:pt-28 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
        <motion.div
          style={{ transformStyle: "preserve-3d" }}
          initial={{ opacity: 0, y: 30, rotateX: 10 }}
          animate={{
            opacity: 1,
            y: 0,
            rotateX: heroTilt.rx * 0.55,
            rotateY: heroTilt.ry * 0.55,
            x: heroTilt.px * 0.35,
          }}
          transition={{ duration: 0.85, ease: "easeOut" }}
          className="max-w-2xl preserve-3d"
        >
          <div
            style={{ transform: "translateZ(20px)" }}
            className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#e7c677]/45 bg-[#2a1016]/80 px-4 py-1.5 text-[11px] font-semibold tracking-[0.22em] text-[#f4d78e] backdrop-blur-md shadow"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#e7c677]" />
            VASU KANCHIPATTU SAREES · PURE ZARI · HANDWOVEN
          </div>

          <h1
            style={{ transform: "translateZ(48px)" }}
            className="text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-white leading-[1.03] drop-shadow-[0_14px_38px_rgba(0,0,0,0.7)]"
          >
            Woven for the{" "}
            <span className="bg-gradient-to-r from-[#f7df9d] via-[#e2ae48] to-[#fff0c4] bg-clip-text text-transparent">
              Divine.
            </span>
          </h1>

          <p
            style={{ transform: "translateZ(32px)" }}
            className="mt-5 max-w-xl text-base md:text-lg text-[#f5ebed]/90 leading-relaxed"
          >
            {storeInfo.store_name} brings the temple looms of Kanchipuram home:
            Kanjivaram silk in heritage colours, bordered in real zari and
            finished by hand.
          </p>

          <div
            style={{ transform: "translateZ(56px)" }}
            className="mt-8 flex flex-wrap items-center gap-4"
          >
            <motion.a
              whileHover={{ scale: 1.05, y: -3, rotateX: -4 }}
              whileTap={{ scale: 0.97 }}
              href="#try-the-look"
              className="inline-flex items-center gap-3 rounded-full border border-[#d4a14a]/60 bg-[#7a162f] pl-6 pr-2 py-2 text-sm font-semibold text-white shadow-[0_15px_35px_rgba(122,22,47,0.55)] hover:bg-[#8e1a37] transition"
            >
              <span>Try the Look</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#6b162b]">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </motion.a>

            <motion.a
              whileHover={{ scale: 1.05, y: -3, rotateX: -4 }}
              whileTap={{ scale: 0.97 }}
              href="#the-rack"
              className="inline-flex items-center gap-3 rounded-full bg-white pl-6 pr-2 py-2 text-sm font-semibold text-[#1a1315] shadow-xl hover:bg-[#fbf8f3] transition"
            >
              <span>Browse the Rack</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#fbf3e6] text-[#6b162b]">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </motion.a>

            <button
              type="button"
              onClick={() => setStoreModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-full border border-[#e7c677]/35 bg-black/45 px-4 py-2.5 text-xs font-medium text-[#f5e7ca] backdrop-blur-md hover:bg-black/65 transition"
            >
              <MapPin className="h-3.5 w-3.5 text-[#e7c677]" />
              <span>{storeInfo.address}</span>
            </button>
          </div>
        </motion.div>

        {/* Auto-Slide Controls & Caption */}
        <div className="flex items-center gap-3 self-start lg:self-end rounded-full border border-[#e7c677]/35 bg-[#240a10]/70 px-3.5 py-2 backdrop-blur-md">
          <button
            type="button"
            onClick={() =>
              setSlideIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
            }
            className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition"
            aria-label="Previous slide"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-2 px-1">
            {HERO_SLIDES.map((s, idx) => (
              <button
                key={s.src}
                type="button"
                onClick={() => setSlideIdx(idx)}
                className={`h-1.5 rounded-full transition-all ${
                  idx === slideIdx ? "w-6 bg-[#e7c677]" : "w-2 bg-white/35 hover:bg-white/60"
                }`}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>

          <span className="hidden sm:inline text-[11px] font-medium text-[#f5e7ca] pr-1">
            {activeSlide.caption}
          </span>

          <button
            type="button"
            onClick={() => setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length)}
            className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition"
            aria-label="Next slide"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Bottom Ticker Strip */}
      <div className="relative z-20">
        <TickerStrip />
      </div>
    </section>
  );
}
