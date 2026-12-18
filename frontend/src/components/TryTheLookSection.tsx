"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Heart, Plus, ShoppingBag } from "lucide-react";
import { formatINR, resolveMediaUrl, Saree } from "../lib/api";
import { useStore } from "../context/StoreContext";

const LOOK_FALLBACKS = [
  { title: "Kanchi Crimson", image: "/images/kanchi-rani.jpg", blouse: "Emerald Silk Blouse" },
  { title: "Palace Check", image: "/images/palace-check.jpg", blouse: "Royal Indigo Silk Blouse" },
  { title: "Bengal Garden", image: "/images/muse-film.jpg", blouse: "Bottle Green Zari Blouse" },
  { title: "Sindooram Gold", image: "/images/bridal-muhurtham.jpg", blouse: "Antique Zari Bridal Blouse" },
  { title: "Temple Emerald", image: "/images/kanchi-rani.jpg", blouse: "Mustard Kanchipuram Blouse" },
  { title: "Banarasi Violet", image: "/images/palace-check.jpg", blouse: "Antique Gold Brocade Blouse" },
  { title: "Ivory Elephant", image: "/images/ivory-elephant.jpg", blouse: "Dusty Rose Silk Blouse" },
  { title: "Muhurtham Red", image: "/images/bridal-muhurtham.jpg", blouse: "Crimson Temple Blouse" },
];

export default function TryTheLookSection() {
  const { sarees, wishlist, toggleWishlist, addToBag, notify } = useStore();
  const [activeIdx, setActiveIdx] = useState(6);

  const looks = useMemo(() => {
    return LOOK_FALLBACKS.map((fb, idx) => {
      const saree: Saree | undefined = sarees[idx % Math.max(sarees.length, 1)];
      const sareePrice = saree ? parseFloat(saree.effective_price) : 32000;
      const pieces = [
        {
          cat: "VASU KANCHIPATTU · SAREE",
          name: saree?.name || `${fb.title} Kanjivaram`,
          price: sareePrice,
          img: resolveMediaUrl(saree?.image_url, fb.image),
          sareeId: saree?.id,
        },
        {
          cat: "VASU KANCHIPATTU · BLOUSE",
          name: fb.blouse,
          price: 4200,
          img: "/images/palace-check.jpg",
        },
        {
          cat: "VASU KANCHIPATTU · CHOKER",
          name: "Pink Stone Temple Choker",
          price: 9400,
          img: "/images/bridal-muhurtham.jpg",
        },
        {
          cat: "VASU KANCHIPATTU · JHUMKAS",
          name: "Jhumkas with Pearl Drops",
          price: 4600,
          img: "/images/ivory-elephant.jpg",
        },
        {
          cat: "VASU KANCHIPATTU · OTTIYANAM",
          name: "Elephant Motif Ottiyanam",
          price: 15000,
          img: "/images/kanchi-rani.jpg",
        },
        {
          cat: "VASU KANCHIPATTU · BANGLES",
          name: "Gold & Rose Bangle Stack",
          price: 3800,
          img: "/images/muse-film.jpg",
        },
      ];
      const rawTotal = pieces.reduce((sum, p) => sum + p.price, 0);
      const bundleTotal = Math.round(rawTotal * 0.9);
      return {
        ...fb,
        saree,
        img: resolveMediaUrl(saree?.image_url, fb.image),
        pieces,
        rawTotal,
        bundleTotal,
      };
    });
  }, [sarees]);

  const currentLook = looks[activeIdx] || looks[0];

  const step = (dir: number) => {
    setActiveIdx((prev) => (prev + dir + looks.length) % looks.length);
  };

  return (
    <section id="try-the-look" className="w-full bg-white py-20 px-6 border-t border-[#f1ece4]">
      <div className="mx-auto max-w-[1340px] grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        {/* Left 8 cols: 3D Depth & Blur Drag Carousel */}
        <div className="lg:col-span-8">
          <div className="flex items-center gap-3 text-[11px] font-semibold tracking-[0.22em] text-[#7c6a6d] uppercase mb-3">
            <span className="h-[1px] w-6 bg-[#c9973b]" />
            STYLED HEAD TO TOE
          </div>
          <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight text-[#1a1315]">
            Try the <span className="text-[#6b162b]">Look.</span>
          </h2>
          <p className="mt-2 text-sm text-[#5f5356]">
            Eight looks, styled head to toe. Tap a look to see the pieces.
          </p>

          {/* 3D Stage */}
          <div className="relative mt-8 h-[460px] w-full overflow-hidden flex items-center justify-center perspective-1200 select-none">
            {looks.map((look, idx) => {
              let offset = idx - activeIdx;
              if (offset > looks.length / 2) offset -= looks.length;
              if (offset < -looks.length / 2) offset += looks.length;
              const abs = Math.abs(offset);
              const isVisible = abs <= 2;
              if (!isVisible) return null;

              const isCenter = offset === 0;
              return (
                <motion.div
                  key={look.title}
                  onClick={() => setActiveIdx(idx)}
                  drag={isCenter ? "x" : false}
                  dragConstraints={{ left: 0, right: 0 }}
                  onDragEnd={(_, info) => {
                    if (info.offset.x < -50) step(1);
                    if (info.offset.x > 50) step(-1);
                  }}
                  animate={{
                    x: offset * 210,
                    scale: isCenter ? 1.04 : abs === 1 ? 0.84 : 0.68,
                    rotateY: offset * -14,
                    opacity: isCenter ? 1 : abs === 1 ? 0.78 : 0.38,
                    zIndex: isCenter ? 30 : 20 - abs * 5,
                  }}
                  transition={{ type: "spring", stiffness: 260, damping: 26 }}
                  className="absolute w-[235px] sm:w-[265px] aspect-[3/4.2] rounded-2xl overflow-hidden shadow-[0_24px_60px_rgba(26,19,21,0.18)] border border-[#e7dfd4] bg-[#fbf8f3] cursor-pointer preserve-3d will-change-transform"
                >
                  <img
                    src={look.img}
                    alt={look.title}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                    draggable={false}
                  />
                  {isCenter && (
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent p-4 text-white">
                      <div className="text-[10px] tracking-[0.2em] text-[#e7c677] uppercase">
                        {look.saree?.fabric_type || "Pure Kanjivaram"}
                      </div>
                      <div className="text-lg font-bold">{look.title}</div>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>

          {/* Controls */}
          <div className="mt-4 flex items-center justify-between border-t border-[#eee7dc] pt-4 text-xs text-[#5f5356]">
            <button
              type="button"
              onClick={() => step(-1)}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#ddd3c4] hover:border-[#6b162b] hover:text-[#6b162b] transition"
              aria-label="Previous look"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-3">
              <div className="hidden sm:flex gap-1">
                {looks.map((l, i) => (
                  <button
                    key={l.title}
                    type="button"
                    onClick={() => setActiveIdx(i)}
                    className={`h-1 rounded-full transition-all ${
                      i === activeIdx ? "w-6 bg-[#6b162b]" : "w-3 bg-[#ddd3c4]"
                    }`}
                    aria-label={`Select look ${i + 1}`}
                  />
                ))}
              </div>
              <span className="font-medium text-[#2a1e20]">
                {activeIdx + 1} of {looks.length} · {currentLook.title}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="hidden sm:inline text-[11px] text-[#8a7a7d]">
                • Scroll or drag
              </span>
              <button
                type="button"
                onClick={() => step(1)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#ddd3c4] hover:border-[#6b162b] hover:text-[#6b162b] transition"
                aria-label="Next look"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Right 4 cols: In this look panel */}
        <div className="lg:col-span-4 rounded-2xl border border-[#ece3d6] bg-[#fffdfb] p-5 shadow-sm">
          <div className="flex items-center justify-between border-b border-[#efe8dd] pb-3 mb-3">
            <h3 className="text-sm font-semibold text-[#1a1315]">In this look</h3>
            <span className="text-[11px] text-[#8a7a7d]">6 pieces</span>
          </div>

          <div className="divide-y divide-[#f2ece3] max-h-[380px] overflow-y-auto pr-1">
            {currentLook.pieces.map((piece, i) => {
              const wished = piece.sareeId ? wishlist.includes(piece.sareeId) : false;
              return (
                <div key={i} className="flex items-center gap-3 py-2.5">
                  <div className="h-14 w-12 shrink-0 overflow-hidden rounded-lg border border-[#e8dfd2] bg-[#f8f4ec]">
                    <img
                      src={piece.img}
                      alt={piece.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[9px] font-semibold tracking-[0.16em] text-[#8d7d80]">
                      {piece.cat}
                    </div>
                    <div className="truncate text-xs font-semibold text-[#1a1315]">
                      {piece.name}
                    </div>
                    <div className="text-xs font-medium text-[#6b162b]">
                      {formatINR(piece.price)}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        piece.sareeId
                          ? toggleWishlist(piece.sareeId)
                          : notify("Saved accessory to look wishlist", "info")
                      }
                      className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-[#f6efe4] text-[#5f5356]"
                      aria-label="Save piece"
                    >
                      <Heart
                        className={`h-3.5 w-3.5 ${
                          wished ? "fill-[#6b162b] text-[#6b162b]" : ""
                        }`}
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        piece.sareeId
                          ? addToBag(piece.sareeId, 1, "Free Size")
                          : currentLook.saree
                          ? addToBag(currentLook.saree.id, 1, "Free Size")
                          : notify("Added look piece to bag", "success")
                      }
                      className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-[#f6efe4] text-[#1a1315]"
                      aria-label="Add piece to bag"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bundle footer */}
          <div className="mt-4 border-t border-[#efe8dd] pt-4">
            <div className="flex items-end justify-between mb-3">
              <div>
                <div className="text-xs font-semibold text-[#1a1315]">
                  Complete the look
                </div>
                <div className="text-[11px] text-[#7c6a6d]">
                  Bundle all 6 pieces · save 10%
                </div>
              </div>
              <div className="text-right">
                <span className="mr-2 text-xs line-through text-[#9d8e91]">
                  {formatINR(currentLook.rawTotal)}
                </span>
                <span className="text-lg font-bold text-[#1a1315]">
                  {formatINR(currentLook.bundleTotal)}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  currentLook.saree
                    ? addToBag(currentLook.saree.id, 1, "Free Size")
                    : notify("Catalog still loading", "info")
                }
                className="flex-1 flex items-center justify-center gap-2.5 rounded-full bg-[#6b162b] py-3 px-5 text-xs font-semibold text-white hover:bg-[#821b35] transition shadow-md"
              >
                <span>Add full look to bag</span>
                <ShoppingBag className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  currentLook.saree && toggleWishlist(currentLook.saree.id)
                }
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#dfd5c7] hover:border-[#6b162b] transition"
                aria-label="Wishlist look"
              >
                <Heart
                  className={`h-4 w-4 ${
                    currentLook.saree && wishlist.includes(currentLook.saree.id)
                      ? "fill-[#6b162b] text-[#6b162b]"
                      : "text-[#3d3133]"
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
