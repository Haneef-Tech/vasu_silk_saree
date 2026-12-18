"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Heart, Plus } from "lucide-react";
import { formatINR, resolveMediaUrl, Saree } from "../lib/api";
import { useStore } from "../context/StoreContext";

const CARD_PALETTES = [
  { bg: "#6c24a8", text: "#ffffff", fallbackTitle: "MAGENTA SHOT SILK", img: "/images/kanchi-rani.jpg", arcRotate: -6, arcY: 20 },
  { bg: "#9e1c2b", text: "#ffffff", fallbackTitle: "PALACE CHECK", img: "/images/palace-check.jpg", arcRotate: -3, arcY: 6 },
  { bg: "#ebb244", text: "#1a1315", fallbackTitle: "BENGAL GARDEN", img: "/images/ivory-elephant.jpg", arcRotate: 0, arcY: 0 },
  { bg: "#cb1842", text: "#ffffff", fallbackTitle: "KANCHI RANI", img: "/images/kanchi-rani.jpg", arcRotate: 3, arcY: 6 },
  { bg: "#eeb819", text: "#1a1315", fallbackTitle: "BENARES GOLD", img: "/images/bridal-muhurtham.jpg", arcRotate: 6, arcY: 20 },
];

interface TiltCardProps {
  saree?: Saree;
  palette: (typeof CARD_PALETTES)[number];
  wished: boolean;
  onWish: () => void;
  onAdd: () => void;
}

function SilkTiltCard({ saree, palette, wished, onWish, onAdd }: TiltCardProps) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const title = (saree?.name || palette.fallbackTitle).toUpperCase();
  const price = saree ? formatINR(saree.effective_price) : "₹24,600";
  const imgSrc = resolveMediaUrl(saree?.image_url, palette.img);

  return (
    <motion.div
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        setTilt({ rx: -y * 18, ry: x * 18 });
      }}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
      animate={{
        rotateX: tilt.rx,
        rotateY: tilt.ry,
        rotateZ: palette.arcRotate,
        y: palette.arcY,
      }}
      whileTap={{ scale: 0.96 }}
      transition={{ type: "spring", stiffness: 260, damping: 20 }}
      style={{ backgroundColor: palette.bg, transformStyle: "preserve-3d" }}
      className="relative h-[370px] w-[235px] sm:w-[250px] shrink-0 rounded-[22px] p-4 shadow-[0_22px_50px_rgba(26,19,21,0.22)] overflow-hidden cursor-pointer select-none border border-white/25"
    >
      {/* Inner stitched border */}
      <div className="pointer-events-none absolute inset-2 rounded-[16px] border border-dashed border-white/30" />

      {/* Huge condensed title behind the saree */}
      <div
        className="font-display-condensed pointer-events-none absolute inset-x-3 top-4 text-center text-[52px] leading-[0.88] tracking-tight opacity-95 select-none"
        style={{ color: palette.text, transform: "translateZ(10px)" }}
      >
        {title}
      </div>

      {/* Heart button */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onWish();
        }}
        className="absolute right-4 top-4 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#1a1315] shadow-md hover:scale-110 transition"
        aria-label="Wishlist saree"
      >
        <Heart className={`h-4 w-4 ${wished ? "fill-[#6b162b] text-[#6b162b]" : ""}`} />
      </button>

      {/* Foreground 3D Saree Visual */}
      <div
        className="relative z-10 mx-auto mt-14 h-[255px] w-[86%] overflow-hidden rounded-t-2xl shadow-[0_18px_35px_rgba(0,0,0,0.35)]"
        style={{ transform: "translateZ(35px)" }}
      >
        <img
          src={imgSrc}
          alt={title}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
          draggable={false}
        />
      </div>

      {/* Price bottom-left */}
      <div
        className="absolute bottom-4 left-5 z-20 text-sm font-bold drop-shadow"
        style={{ color: palette.text, transform: "translateZ(40px)" }}
      >
        {price}
      </div>

      {/* Round black + button bottom-right */}
      <motion.button
        type="button"
        whileHover={{ scale: 1.12 }}
        whileTap={{ scale: 0.9 }}
        onClick={(e) => {
          e.stopPropagation();
          onAdd();
        }}
        className="absolute bottom-3.5 right-4 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-[#121212] text-white border border-white/30 shadow-xl"
        style={{ transform: "translateZ(45px)" }}
        aria-label={`Add ${title} to bag`}
      >
        <Plus className="h-5 w-5" />
      </motion.button>
    </motion.div>
  );
}

export default function PickASilkSection() {
  const { sarees, wishlist, toggleWishlist, addToBag, notify } = useStore();

  const cards = useMemo(() => {
    const featuredFirst = [
      ...sarees.filter((s) => s.is_featured),
      ...sarees.filter((s) => !s.is_featured),
    ];
    return CARD_PALETTES.map((palette, i) => ({
      palette,
      saree: featuredFirst[i],
    }));
  }, [sarees]);

  return (
    <section id="pick-a-silk" className="w-full bg-white py-20 px-6 overflow-hidden">
      <div className="mx-auto max-w-[1340px]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight text-[#1a1315]">
            Pick a <span className="text-[#6b162b]">Silk</span>
          </h2>
          <p className="text-xs sm:text-sm text-[#5f5356] md:text-right">
            Tilt a card, press it, poke the silk. Hit{" "}
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#121212] text-white text-xs align-middle">
              +
            </span>{" "}
            to drop a saree into your bag.
          </p>
        </div>

        <div className="perspective-1200 flex items-center justify-start lg:justify-center gap-5 overflow-x-auto pb-12 pt-4 px-2">
          {cards.map(({ palette, saree }, idx) => (
            <SilkTiltCard
              key={saree?.id ?? idx}
              palette={palette}
              saree={saree}
              wished={saree ? wishlist.includes(saree.id) : false}
              onWish={() =>
                saree ? toggleWishlist(saree.id) : notify("Catalog loading", "info")
              }
              onAdd={() =>
                saree
                  ? addToBag(saree.id, 1, saree.sizes?.[0] || "Free Size")
                  : notify("Catalog loading", "info")
              }
            />
          ))}
        </div>
      </div>
    </section>
  );
}
