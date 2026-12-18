"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Heart } from "lucide-react";
import { formatINR, resolveMediaUrl, Saree } from "../lib/api";
import { useStore } from "../context/StoreContext";

const BRIDAL_FALLBACKS = [
  { name: "Manjal Kalyanam Pattu", note: "Pattu · Red-gold pallu", img: "/images/bridal-muhurtham.jpg", discount: 10 },
  { name: "Ivory Elephant Muhurtham", note: "Pure Zari · Temple elephant border", img: "/images/ivory-elephant.jpg", discount: 10 },
  { name: "Sindooram Temple Bridal", note: "3-Ply Kanchipuram · Gopuram pallu", img: "/images/kanchi-rani.jpg", discount: 0 },
  { name: "Kashi Zari Brocade", note: "Pure Katan · Antique kadhua pallu", img: "/images/palace-check.jpg", discount: 10 },
  { name: "Kanchi Rani Bridal", note: "Mulberry Silk · Peacock zari pallu", img: "/images/muse-film.jpg", discount: 12 },
];

export default function BridalCollectionSection() {
  const { sarees, wishlist, toggleWishlist, addToBag, notify } = useStore();
  const [centerIdx, setCenterIdx] = useState(0);

  const bridalCards = useMemo(() => {
    const bridalFirst = [
      ...sarees.filter(
        (s) => s.category_slug === "bridal-collection" || s.section_tag === "Bridal"
      ),
      ...sarees.filter(
        (s) => s.category_slug !== "bridal-collection" && s.section_tag !== "Bridal"
      ),
    ];
    return BRIDAL_FALLBACKS.map((fb, idx) => {
      const saree: Saree | undefined = bridalFirst[idx];
      return {
        saree,
        name: saree?.name || fb.name,
        note: saree ? `${saree.fabric_type} · ${saree.pallu_note}` : fb.note,
        price: saree ? saree.effective_price : "27300",
        discount: saree ? saree.discount_percentage : fb.discount,
        img: resolveMediaUrl(saree?.image_url, fb.img),
      };
    });
  }, [sarees]);

  const active = bridalCards[centerIdx] || bridalCards[0];

  const step = (dir: number) => {
    setCenterIdx((prev) => (prev + dir + bridalCards.length) % bridalCards.length);
  };

  return (
    <section id="bridal" className="w-full bg-white py-20 px-6 overflow-hidden border-t border-[#f1ece4]">
      <div className="mx-auto max-w-[1340px] text-center">
        <div className="inline-flex items-center gap-3 text-[11px] font-semibold tracking-[0.22em] text-[#7c6a6d] uppercase mb-3">
          <span className="h-[1px] w-6 bg-[#c9973b]" />
          FOR THE MUHURTHAM AND EVERY VOW AFTER
        </div>
        <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight text-[#1a1315]">
          The Bridal <span className="text-[#6b162b]">Collection</span>
        </h2>

        {/* 3D Radial Arch Carousel */}
        <div className="perspective-1200 relative mt-12 h-[420px] w-full flex items-center justify-center overflow-hidden">
          {bridalCards.map((card, idx) => {
            let offset = idx - centerIdx;
            if (offset > bridalCards.length / 2) offset -= bridalCards.length;
            if (offset < -bridalCards.length / 2) offset += bridalCards.length;
            const abs = Math.abs(offset);
            const isCenter = offset === 0;

            return (
              <motion.div
                key={card.name + idx}
                onClick={() => setCenterIdx(idx)}
                animate={{
                  x: offset * 245,
                  y: abs * abs * 16,
                  rotateZ: offset * 10,
                  rotateY: offset * -14,
                  scale: isCenter ? 1 : 0.85 - abs * 0.05,
                  opacity: isCenter ? 1 : Math.max(0.32, 0.72 - abs * 0.18),
                  zIndex: 30 - abs * 5,
                }}
                transition={{ type: "spring", stiffness: 250, damping: 24 }}
                className={`absolute w-[235px] sm:w-[270px] h-[360px] rounded-t-[135px] rounded-b-xl overflow-hidden cursor-pointer shadow-[0_24px_55px_rgba(0,0,0,0.18)] preserve-3d ${
                  isCenter
                    ? "border-2 border-[#d4a14a]"
                    : "border border-[#e6dccd]"
                }`}
              >
                <img
                  src={card.img}
                  alt={card.name}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
                {card.discount > 0 && (
                  <span className="absolute right-4 top-16 rounded-full bg-[#6b162b] px-2.5 py-0.5 text-[10px] font-bold text-white shadow">
                    -{card.discount}%
                  </span>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Selected Bridal Saree Details */}
        <div className="mt-4">
          <h3 className="text-2xl font-bold text-[#1a1315]">{active.name}</h3>
          <p className="mt-1 text-xs text-[#6f6164] max-w-md mx-auto truncate">
            {active.note}
          </p>
          <div className="mt-2 text-lg font-bold text-[#c9973b]">
            {formatINR(active.price)}
          </div>

          <div className="mt-5 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => step(-1)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#dfd5c7] hover:border-[#6b162b] transition"
              aria-label="Previous bridal saree"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() =>
                active.saree
                  ? addToBag(active.saree.id, 1, "Free Size")
                  : notify("Catalog still loading", "info")
              }
              className="rounded-full bg-[#6b162b] px-10 py-3 text-xs font-semibold text-white shadow-lg hover:bg-[#821b35] transition"
            >
              Add to cart
            </button>

            <button
              type="button"
              onClick={() => active.saree && toggleWishlist(active.saree.id)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#dfd5c7] hover:border-[#6b162b] transition"
              aria-label="Wishlist bridal saree"
            >
              <Heart
                className={`h-4 w-4 ${
                  active.saree && wishlist.includes(active.saree.id)
                    ? "fill-[#6b162b] text-[#6b162b]"
                    : "text-[#3d3133]"
                }`}
              />
            </button>

            <button
              type="button"
              onClick={() => step(1)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#dfd5c7] hover:border-[#6b162b] transition"
              aria-label="Next bridal saree"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
