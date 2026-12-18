"use client";

import React from "react";
import { motion } from "framer-motion";
import { resolveMediaUrl } from "../lib/api";
import { useStore } from "../context/StoreContext";

const MOODS = [
  {
    label: "WEDDING EDIT",
    slug: "bridal-collection",
    fallbackImage: "/images/bridal-muhurtham.jpg",
    accent: "#7a162f",
  },
  {
    label: "KANCHIPURAM ICONS",
    slug: "kanchipuram-icons",
    fallbackImage: "/images/kanchi-rani.jpg",
    accent: "#8b1e3f",
  },
  {
    label: "BANARASI HEIRLOOMS",
    slug: "banarasi-heirlooms",
    fallbackImage: "/images/muse-film.jpg",
    accent: "#3d2252",
  },
  {
    label: "FESTIVE RADIANCE",
    slug: "checked-sarees",
    fallbackImage: "/images/palace-check.jpg",
    accent: "#b8860b",
  },
  {
    label: "ZARI SIGNATURES",
    slug: "kanchipuram-icons",
    fallbackImage: "/images/ivory-elephant.jpg",
    accent: "#1b4d3e",
  },
  {
    label: "BRIDAL ÉLAN",
    slug: "bridal-collection",
    fallbackImage: "/images/hero-showroom.jpg",
    accent: "#5b1124",
  },
];

export default function SixMoodsSection() {
  const { sarees } = useStore();

  return (
    <section className="w-full bg-white py-20 px-6">
      <div className="mx-auto max-w-[1340px]">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div>
            <div className="flex items-center gap-3 text-[11px] font-semibold tracking-[0.22em] text-[#7c6a6d] uppercase mb-3">
              <span className="h-[1px] w-6 bg-[#c9973b]" />
              VASU KANCHIPATTU ARCHIVE
            </div>
            <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight text-[#1a1315]">
              Six Moods.{" "}
              <span className="noolam-gradient-text">Timeless Drapes</span>
            </h2>
          </div>

          <p className="max-w-xs text-sm md:text-right text-[#5f5356] leading-relaxed">
            Woven by hand, worn for a lifetime. Six silk stories, from quiet
            mornings to festive evenings.
          </p>
        </div>

        {/* 6 Golden Gopuram Temple Arch Windows with 3D Lift */}
        <div className="perspective-1200 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6">
          {MOODS.map((mood, idx) => {
            const matchedSaree = sarees.find(
              (s) => s.category_slug === mood.slug
            );
            const imgSrc = resolveMediaUrl(
              matchedSaree?.image_url,
              mood.fallbackImage
            );

            return (
              <motion.a
                key={mood.label}
                href="#the-rack"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: idx * 0.06 }}
                whileHover={{
                  y: -12,
                  rotateX: 6,
                  rotateY: idx < 3 ? 4 : -4,
                  scale: 1.03,
                }}
                className="group flex flex-col items-center cursor-pointer preserve-3d"
              >
                {/* Kalasam / Gopuram Finial */}
                <div className="mb-1 flex flex-col items-center">
                  <div className="h-2 w-0.5 bg-[#c9973b]" />
                  <div className="h-2 w-2 rounded-full bg-[#c9973b] shadow-[0_0_12px_rgba(201,151,59,0.75)]" />
                  <div className="h-1 w-3.5 rounded-full bg-[#c9973b]/85" />
                </div>

                {/* Arch Frame */}
                <div
                  className="relative w-full aspect-[3/4.3] p-[2px] gopuram-arch-clip transition-all duration-300 group-hover:shadow-[0_20px_45px_rgba(201,151,59,0.38)]"
                  style={{
                    background:
                      "linear-gradient(180deg, #e7c677 0%, #c9973b 65%, #7a561a 100%)",
                  }}
                >
                  <div
                    className="relative h-full w-full overflow-hidden gopuram-arch-clip"
                    style={{ backgroundColor: mood.accent }}
                  >
                    <img
                      src={imgSrc}
                      alt={mood.label}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-60 group-hover:opacity-25 transition-opacity" />
                  </div>
                </div>

                <span className="mt-4 text-center text-[11px] font-bold tracking-[0.2em] text-[#2a1e20] group-hover:text-[#6b162b] transition-colors">
                  {mood.label}
                </span>
              </motion.a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
