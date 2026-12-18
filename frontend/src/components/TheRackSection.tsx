"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Heart, ShoppingBag, X } from "lucide-react";
import { formatINR, resolveMediaUrl, Saree } from "../lib/api";
import { useStore } from "../context/StoreContext";

const RAIL_FILTERS = [
  "All pieces",
  "Silk Sarees",
  "Half Sarees",
  "Blouses",
  "Checked Sarees",
  "Zari & Brocade",
];

function matchesFilter(saree: Saree, filter: string): boolean {
  if (filter === "All pieces") return true;
  if (filter === "Silk Sarees") {
    return (
      saree.category_slug === "kanchipuram-icons" ||
      saree.category_slug === "bridal-collection" ||
      saree.section_tag === "Pick a Silk"
    );
  }
  if (filter === "Half Sarees") {
    return saree.category_slug === "half-sarees" || saree.section_tag === "Half Sarees";
  }
  if (filter === "Blouses") {
    return saree.category_slug === "blouses" || saree.section_tag === "Blouses";
  }
  if (filter === "Checked Sarees") {
    return (
      saree.category_slug === "checked-sarees" ||
      saree.name.toLowerCase().includes("check")
    );
  }
  if (filter === "Zari & Brocade") {
    return (
      saree.category_slug === "banarasi-heirlooms" ||
      saree.section_tag === "Zari & Brocade" ||
      saree.pallu_note.toLowerCase().includes("zari")
    );
  }
  return true;
}

export default function TheRackSection() {
  const { sarees, wishlist, toggleWishlist, addToBag } = useStore();
  const [activeFilter, setActiveFilter] = useState("All pieces");
  const [hoveredId, setHoveredId] = useState<number | null>(null);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [sideView, setSideView] = useState<"FRONT" | "BACK">("FRONT");
  const [selectedSize, setSelectedSize] = useState<string>("");

  const filtered = useMemo(
    () => sarees.filter((s) => matchesFilter(s, activeFilter)),
    [sarees, activeFilter]
  );

  const hoveredSaree =
    filtered.find((s) => s.id === hoveredId) || filtered[Math.floor(filtered.length / 2)];
  const activeSaree = selectedIdx !== null ? filtered[selectedIdx] : null;

  const openDetail = (idx: number) => {
    const target = filtered[idx];
    setSelectedIdx(idx);
    setSideView("FRONT");
    setSelectedSize(target?.sizes?.length === 1 ? target.sizes[0] : "");
  };

  const stepDetail = (dir: number) => {
    if (selectedIdx === null || filtered.length === 0) return;
    const nextIdx = (selectedIdx + dir + filtered.length) % filtered.length;
    openDetail(nextIdx);
  };

  return (
    <section id="the-rack" className="relative w-full bg-white py-20 px-6 border-t border-[#f1ece4]">
      <div className="mx-auto max-w-[1340px]">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-3 text-[11px] font-semibold tracking-[0.22em] text-[#7c6a6d] uppercase mb-3">
            <span className="h-[1px] w-6 bg-[#c9973b]" />
            THE COLLECTION
          </div>
          <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight text-[#1a1315]">
            Every silk, <span className="noolam-gradient-text">on the rail.</span>
          </h2>
        </div>

        {/* Filter Chips */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 mb-14">
          {RAIL_FILTERS.map((label) => {
            const count = sarees.filter((s) => matchesFilter(s, label)).length;
            const active = activeFilter === label;
            return (
              <button
                key={label}
                type="button"
                onClick={() => {
                  setActiveFilter(label);
                  setSelectedIdx(null);
                }}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium transition-all border ${
                  active
                    ? "bg-[#6b162b] text-white border-[#6b162b] shadow-md ring-2 ring-[#c9973b]/40"
                    : "bg-white text-[#2a1e20] border-[#e8dfd2] hover:border-[#c9973b]"
                }`}
              >
                <span>{label}</span>
                <span
                  className={`flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[10px] font-bold ${
                    active
                      ? "bg-white text-[#6b162b]"
                      : "bg-[#f6efe4] text-[#6b162b]"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Clothes Rail Stage */}
        <div className="relative mx-auto max-w-[1160px] pt-6 pb-8">
          {/* Chrome Rail */}
          <div className="relative mx-auto h-2 w-full rounded-full bg-gradient-to-b from-[#e5e7eb] via-[#b8bdc4] to-[#7d848d] shadow-md">
            <div className="absolute -left-1.5 -top-1 h-4 w-4 rounded-full bg-gradient-to-br from-[#f3f4f6] to-[#6b7280] shadow" />
            <div className="absolute -right-1.5 -top-1 h-4 w-4 rounded-full bg-gradient-to-br from-[#f3f4f6] to-[#6b7280] shadow" />
          </div>

          {/* Hangers on the Rail */}
          <div className="perspective-1200 -mt-2 flex items-start justify-center gap-3 sm:gap-5 overflow-x-auto pb-8 pt-1 px-4">
            <AnimatePresence mode="popLayout">
              {filtered.map((saree, idx) => {
                const isHovered = hoveredId === saree.id;
                const imgSrc = resolveMediaUrl(saree.image_url, "/images/palace-check.jpg");
                return (
                  <motion.div
                    layout
                    key={saree.id}
                    initial={{ opacity: 0, x: 30, scale: 0.9 }}
                    animate={{
                      opacity: 1,
                      x: 0,
                      scale: isHovered ? 1.12 : 1,
                      y: isHovered ? -8 : 0,
                      zIndex: isHovered ? 30 : 10,
                    }}
                    exit={{ opacity: 0, x: -30, scale: 0.85 }}
                    transition={{ type: "spring", stiffness: 280, damping: 24 }}
                    onMouseEnter={() => setHoveredId(saree.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onClick={() => openDetail(idx)}
                    className="group relative flex w-[135px] sm:w-[155px] shrink-0 flex-col items-center cursor-pointer preserve-3d"
                  >
                    {/* Metal Hook + Wooden Hanger */}
                    <svg
                      viewBox="0 0 120 44"
                      className="w-24 h-9 drop-shadow-sm transition-transform duration-300 group-hover:scale-105"
                    >
                      <path
                        d="M60 2 C64 2 66 7 62 11 C59 14 60 18 60 20"
                        fill="none"
                        stroke="#6f747c"
                        strokeWidth="2.8"
                        strokeLinecap="round"
                      />
                      <path
                        d="M60 19 L10 38 C7 39 8 43 13 43 L107 43 C112 43 113 39 110 38 Z"
                        fill="#7d4a2d"
                        stroke="#59321c"
                        strokeWidth="1.5"
                      />
                    </svg>

                    {/* Draped Saree Card */}
                    <div
                      className="relative -mt-1 h-[205px] w-[124px] sm:w-[140px] overflow-hidden rounded-b-xl border border-[#e3d7c3] shadow-[0_18px_32px_rgba(0,0,0,0.18)] transition-all"
                      style={{ backgroundColor: saree.color_hex || "#6b162b" }}
                    >
                      <img
                        src={imgSrc}
                        alt={saree.name}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                      {/* Gold zari hem highlight */}
                      <div className="absolute inset-x-0 bottom-0 h-5 bg-gradient-to-t from-[#c9973b]/65 to-transparent" />
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {/* Active Hanger Label */}
          <div className="mt-2 text-center text-xs tracking-[0.2em] text-[#5f5356] uppercase">
            {hoveredSaree ? (
              <span>
                <strong className="text-[#1a1315]">{hoveredSaree.name}</strong> ·{" "}
                <span className="text-[#6b162b] font-semibold">
                  {formatINR(hoveredSaree.effective_price)}
                </span>
              </span>
            ) : (
              <span>Click any hanger to lift off the rail</span>
            )}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-2 text-[10px] tracking-[0.18em] text-[#8a7a7d] uppercase">
            <span>
              EXPLORE THE COLLECTION · {filtered.length} PIECE
              {filtered.length === 1 ? "" : "S"}
            </span>
            <span>HANDWOVEN SILK HERITAGE COLLECTION</span>
          </div>
        </div>
      </div>

      {/* Rack Detail 3D Focus Modal (06 & 07 screenshots) */}
      <AnimatePresence>
        {activeSaree && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-white/85 backdrop-blur-xl p-6"
          >
            {/* Close top right */}
            <button
              type="button"
              onClick={() => setSelectedIdx(null)}
              className="absolute right-6 top-6 inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.2em] text-[#2a1e20] hover:text-[#6b162b]"
            >
              <span>CLOSE</span>
              <X className="h-4 w-4" />
            </button>

            {/* Left / Right arrows */}
            <button
              type="button"
              onClick={() => stepDetail(-1)}
              className="absolute left-4 md:left-10 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full border border-[#dfd5c7] bg-white shadow hover:border-[#6b162b]"
              aria-label="Previous piece"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => stepDetail(1)}
              className="absolute right-4 md:right-10 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full border border-[#dfd5c7] bg-white shadow hover:border-[#6b162b]"
              aria-label="Next piece"
            >
              <ArrowRight className="h-4 w-4" />
            </button>

            <motion.div
              key={activeSaree.id}
              initial={{ scale: 0.88, y: 24, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
              className="flex flex-col items-center max-w-md w-full text-center"
            >
              {/* Wooden Hanger */}
              <svg viewBox="0 0 120 44" className="w-32 h-11 -mb-1">
                <path
                  d="M60 2 C64 2 66 7 62 11 C59 14 60 18 60 20"
                  fill="none"
                  stroke="#6f747c"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
                <path
                  d="M60 19 L10 38 C7 39 8 43 13 43 L107 43 C112 43 113 39 110 38 Z"
                  fill="#7d4a2d"
                  stroke="#59321c"
                  strokeWidth="1.5"
                />
              </svg>

              {/* 3D Flip Card for Front / Back */}
              <div className="perspective-1200 w-56 sm:w-64 h-[310px] mb-5">
                <motion.div
                  animate={{ rotateY: sideView === "BACK" ? 180 : 0 }}
                  transition={{ duration: 0.55, ease: "easeInOut" }}
                  style={{ transformStyle: "preserve-3d" }}
                  className="relative h-full w-full"
                >
                  {/* Front */}
                  <div className="absolute inset-0 backface-hidden overflow-hidden rounded-b-2xl border border-[#e3d7c3] shadow-[0_28px_60px_rgba(0,0,0,0.22)] bg-[#fbf8f3]">
                    <img
                      src={resolveMediaUrl(activeSaree.image_url, "/images/palace-check.jpg")}
                      alt={activeSaree.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  {/* Back */}
                  <div
                    style={{ transform: "rotateY(180deg)" }}
                    className="absolute inset-0 backface-hidden overflow-hidden rounded-b-2xl border border-[#c9973b] shadow-[0_28px_60px_rgba(0,0,0,0.22)] bg-[#2b0912] text-white flex flex-col justify-between p-5"
                  >
                    <img
                      src={resolveMediaUrl(
                        activeSaree.secondary_image_url || activeSaree.image_url,
                        "/images/ivory-elephant.jpg"
                      )}
                      alt={`${activeSaree.name} back drape`}
                      className="h-44 w-full object-cover rounded-lg opacity-90"
                    />
                    <div className="text-left">
                      <div className="text-[10px] tracking-[0.2em] text-[#e7c677] uppercase">
                        Pallu & Weave Note
                      </div>
                      <p className="mt-1 text-xs text-[#f4eaec]/90 line-clamp-3">
                        {activeSaree.pallu_note || activeSaree.description}
                      </p>
                    </div>
                  </div>
                </motion.div>
              </div>

              <h3 className="text-sm font-bold tracking-[0.18em] text-[#1a1315] uppercase">
                {activeSaree.name}
              </h3>
              <div className="mt-1 text-sm font-semibold text-[#6b162b]">
                {formatINR(activeSaree.effective_price)}
                {activeSaree.discount_percentage > 0 && (
                  <span className="ml-2 text-xs line-through text-[#9d8e91]">
                    {formatINR(activeSaree.price)}
                  </span>
                )}
              </div>

              {/* Front / Back toggle */}
              <div className="mt-3 inline-flex rounded-full border border-[#dfd5c7] p-0.5 bg-white">
                {(["FRONT", "BACK"] as const).map((side) => (
                  <button
                    key={side}
                    type="button"
                    onClick={() => setSideView(side)}
                    className={`rounded-full px-4 py-1 text-[10px] font-bold tracking-[0.16em] transition ${
                      sideView === side
                        ? "bg-[#121212] text-white"
                        : "text-[#5f5356] hover:text-[#121212]"
                    }`}
                  >
                    {side}
                  </button>
                ))}
              </div>

              {/* Size chips */}
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                {(activeSaree.sizes?.length ? activeSaree.sizes : ["34", "36", "38", "40", "42"]).map(
                  (sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSelectedSize(sz)}
                      className={`h-8 min-w-[36px] px-2.5 rounded-full border text-[11px] font-semibold transition ${
                        selectedSize === sz
                          ? "border-[#6b162b] bg-[#6b162b] text-white"
                          : "border-[#dfd5c7] bg-white text-[#2a1e20] hover:border-[#6b162b]"
                      }`}
                    >
                      {sz}
                    </button>
                  )
                )}
              </div>

              {/* Action Buttons */}
              <div className="mt-5 flex items-center gap-2.5">
                <button
                  type="button"
                  disabled={!activeSaree.in_stock || !selectedSize}
                  onClick={() => {
                    addToBag(activeSaree.id, 1, selectedSize || "Free Size");
                    setSelectedIdx(null);
                  }}
                  className={`inline-flex items-center gap-2 rounded-full px-7 py-2.5 text-xs font-bold tracking-[0.14em] uppercase transition ${
                    activeSaree.in_stock && selectedSize
                      ? "bg-[#6b162b] text-white hover:bg-[#821b35] shadow-lg"
                      : "bg-[#dcd7d8] text-[#6d6668] cursor-not-allowed"
                  }`}
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  <span>
                    {!activeSaree.in_stock
                      ? "OUT OF STOCK"
                      : selectedSize
                      ? "ADD TO BAG"
                      : "SELECT A SIZE"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => toggleWishlist(activeSaree.id)}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[#dfd5c7] hover:border-[#6b162b]"
                  aria-label="Wishlist item"
                >
                  <Heart
                    className={`h-4 w-4 ${
                      wishlist.includes(activeSaree.id)
                        ? "fill-[#6b162b] text-[#6b162b]"
                        : "text-[#3d3133]"
                    }`}
                  />
                </button>
              </div>

              <div className="mt-3 text-[10px] font-semibold tracking-[0.18em] text-[#5f5356] underline underline-offset-4 uppercase">
                {activeSaree.in_stock
                  ? `AVAILABLE · ${activeSaree.stock_quantity} IN STOCK`
                  : "CURRENTLY SOLD OUT"}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
