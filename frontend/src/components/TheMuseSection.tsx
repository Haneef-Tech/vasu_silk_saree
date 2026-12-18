"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Pause,
  Play,
  X,
} from "lucide-react";

const LIFESTYLE_LEFT = [
  "/images/kanchi-rani.jpg",
  "/images/ivory-elephant.jpg",
  "/images/bridal-muhurtham.jpg",
  "/images/palace-check.jpg",
];

const LIFESTYLE_RIGHT = [
  "/images/bridal-muhurtham.jpg",
  "/images/palace-check.jpg",
  "/images/kanchi-rani.jpg",
  "/images/ivory-elephant.jpg",
];

const REELS = [
  {
    num: "REEL 01",
    duration: "0:16",
    fabric: "TISSUE KANJIVARAM",
    title: "Ponni Kanjivaram",
    location: "Lamp room, Kanchipuram",
    img: "/images/kanchi-rani.jpg",
  },
  {
    num: "REEL 02",
    duration: "0:31",
    fabric: "HAND-BLOCK SILK",
    title: "Marina Morning",
    location: "Mylapore to the sea",
    img: "/images/ivory-elephant.jpg",
  },
  {
    num: "REEL 03",
    duration: "0:17",
    fabric: "BANARASI KATAN",
    title: "Kaali Banarasi",
    location: "Studio, Varanasi red",
    img: "/images/palace-check.jpg",
  },
  {
    num: "REEL 04",
    duration: "0:15",
    fabric: "KANJIVARAM SILK",
    title: "Pachai Pattu",
    location: "The bride's chamber",
    img: "/images/bridal-muhurtham.jpg",
  },
  {
    num: "REEL 05",
    duration: "0:38",
    fabric: "GEORGETTE SILK",
    title: "Galli Sindoor",
    location: "Old-city lanes",
    img: "/images/muse-film.jpg",
  },
];

export default function TheMuseSection() {
  const [centerReel, setCenterReel] = useState(3);
  const [playing, setPlaying] = useState(true);
  const [fullscreenReel, setFullscreenReel] = useState<(typeof REELS)[number] | null>(null);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      setCenterReel((prev) => (prev + 1) % REELS.length);
    }, 5500);
    return () => clearInterval(id);
  }, [playing]);

  return (
    <div id="the-muse" className="w-full bg-white">
      {/* Section 7: The Muse Film (08-muse-film.png) */}
      <section className="relative overflow-hidden py-24 px-6 border-t border-[#f1ece4]">
        <div className="mx-auto max-w-[1340px] relative">
          {/* Left opposite-scrolling vertical column */}
          <div className="pointer-events-none hidden xl:block absolute left-0 top-0 bottom-0 w-48 overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_18%,black_82%,transparent)]">
            <div className="animate-muse-up flex flex-col gap-5">
              {[...LIFESTYLE_LEFT, ...LIFESTYLE_LEFT].map((src, i) => (
                <div key={i} className="h-60 w-44 overflow-hidden rounded-2xl shadow-md">
                  <img src={src} alt="Muse look" loading="lazy" decoding="async" className="h-full w-full object-cover" />
                </div>
              ))}
            </div>
          </div>

          {/* Right opposite-scrolling vertical column */}
          <div className="pointer-events-none hidden xl:block absolute right-0 top-0 bottom-0 w-48 overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_18%,black_82%,transparent)]">
            <div className="animate-muse-down flex flex-col gap-5">
              {[...LIFESTYLE_RIGHT, ...LIFESTYLE_RIGHT].map((src, i) => (
                <div key={i} className="h-60 w-44 overflow-hidden rounded-2xl shadow-md">
                  <img src={src} alt="Muse drape" loading="lazy" decoding="async" className="h-full w-full object-cover" />
                </div>
              ))}
            </div>
          </div>

          {/* Center 16:9 Muse Film Frame */}
          <div className="mx-auto max-w-3xl text-center relative z-10">
            <div className="inline-flex items-center gap-3 text-[11px] font-semibold tracking-[0.22em] text-[#7c6a6d] uppercase mb-3">
              <span className="h-[1px] w-6 bg-[#c9973b]" />
              THE MUSE FILM
            </div>
            <h2 className="text-4xl md:text-6xl font-extrabold tracking-tight text-[#1a1315] mb-10">
              Feel the <span className="noolam-gradient-text">drape</span>
            </h2>

            {/* Gold corner bracket frame */}
            <div className="relative p-3 sm:p-4">
              <span className="pointer-events-none absolute left-0 top-0 h-6 w-6 border-l border-t border-[#c9973b]" />
              <span className="pointer-events-none absolute right-0 top-0 h-6 w-6 border-r border-t border-[#c9973b]" />
              <span className="pointer-events-none absolute left-0 bottom-0 h-6 w-6 border-l border-b border-[#c9973b]" />
              <span className="pointer-events-none absolute right-0 bottom-0 h-6 w-6 border-r border-b border-[#c9973b]" />

              <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-[#e7dfd4] shadow-[0_24px_60px_rgba(0,0,0,0.16)] bg-[#1f0a10]">
                <motion.img
                  animate={{ scale: [1, 1.07, 1], x: [0, -10, 0] }}
                  transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
                  src="/images/muse-film.jpg"
                  alt="Muse Brand Film"
                  className="h-full w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
              </div>
            </div>

            <div className="mt-8">
              <a
                href="#the-rack"
                className="inline-flex items-center gap-3 rounded-full bg-[#7a162f] pl-6 pr-2 py-2 text-xs font-semibold text-white shadow-lg hover:bg-[#8e1a37] transition"
              >
                <span>Purchase the Collection</span>
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#6b162b]">
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Section 8: The Muse Reels — 3D Curved Arc (09-muse-reels.png) */}
      <section className="w-full bg-white py-20 px-6 overflow-hidden border-t border-[#f1ece4]">
        <div className="mx-auto max-w-[1340px]">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <div className="flex items-center gap-3 text-[11px] font-semibold tracking-[0.22em] text-[#7c6a6d] uppercase mb-3">
                <span className="h-[1px] w-6 bg-[#c9973b]" />
                THE MUSE REELS
              </div>
              <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight text-[#1a1315]">
                Silk, <span className="noolam-gradient-text">in motion.</span>
              </h2>
            </div>

            <div className="flex flex-col items-start md:items-end gap-3">
              <p className="max-w-sm text-xs sm:text-sm text-[#5f5356] md:text-right">
                Five drapes filmed the way they are lived in — lamp rooms, temple
                lanes, a morning by the sea. Tap the centre reel to watch it full
                screen.
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setCenterReel((prev) => (prev - 1 + REELS.length) % REELS.length)
                  }
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#dfd5c7] hover:border-[#6b162b]"
                  aria-label="Previous reel"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1a1315] text-white"
                  aria-label="Pause or play reels"
                >
                  {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => setCenterReel((prev) => (prev + 1) % REELS.length)}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#dfd5c7] hover:border-[#6b162b]"
                  aria-label="Next reel"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* 3D Curved Reel Arc */}
          <div className="perspective-1200 relative h-[410px] w-full flex items-center justify-center overflow-hidden">
            {REELS.map((reel, idx) => {
              let offset = idx - centerReel;
              if (offset > REELS.length / 2) offset -= REELS.length;
              if (offset < -REELS.length / 2) offset += REELS.length;
              const abs = Math.abs(offset);
              const isCenter = offset === 0;

              return (
                <motion.div
                  key={reel.num}
                  onClick={() =>
                    isCenter ? setFullscreenReel(reel) : setCenterReel(idx)
                  }
                  animate={{
                    x: offset * 215,
                    y: abs * abs * 8,
                    scale: isCenter ? 1.05 : 1 - abs * 0.12,
                    rotateY: offset * -16,
                    opacity: abs > 2 ? 0.3 : 1 - abs * 0.14,
                    zIndex: 30 - abs * 5,
                  }}
                  transition={{ type: "spring", stiffness: 240, damping: 24 }}
                  className="absolute w-[200px] sm:w-[220px] h-[340px] rounded-2xl overflow-hidden shadow-[0_24px_55px_rgba(0,0,0,0.22)] cursor-pointer bg-[#1a0b0e] preserve-3d"
                >
                  <img
                    src={reel.img}
                    alt={reel.title}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-black/35 p-4 flex flex-col justify-between text-white">
                    <div className="flex items-center justify-between text-[10px] font-semibold tracking-[0.14em]">
                      <span className="flex items-center gap-1.5">
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            isCenter ? "bg-red-500" : "bg-[#e7c677]"
                          }`}
                        />
                        {reel.num}
                      </span>
                      <span className="opacity-80">{reel.duration}</span>
                    </div>

                    {isCenter && (
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white/90 text-[#1a1315] shadow-xl">
                        <Play className="h-5 w-5 fill-current ml-0.5" />
                      </div>
                    )}

                    <div>
                      <div className="text-[9px] tracking-[0.18em] text-[#e7c677] uppercase">
                        {reel.fabric}
                      </div>
                      <div className="text-lg font-bold leading-tight">
                        {reel.title}
                      </div>
                      <div className="text-[11px] text-white/75">{reel.location}</div>
                      {isCenter && (
                        <div className="mt-2.5 h-1 w-full rounded-full bg-white/25 overflow-hidden">
                          <motion.div
                            key={centerReel}
                            initial={{ width: "0%" }}
                            animate={{ width: "100%" }}
                            transition={{ duration: 5.5, ease: "linear" }}
                            className="h-full bg-[#e7c677]"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Fullscreen Reel Modal */}
        {fullscreenReel && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-6">
            <button
              type="button"
              onClick={() => setFullscreenReel(null)}
              className="absolute right-6 top-6 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
              aria-label="Close reel"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="relative max-w-sm w-full aspect-[9/15] rounded-2xl overflow-hidden border border-[#c9973b]/60 shadow-2xl">
              <motion.img
                animate={{ scale: [1, 1.07, 1] }}
                transition={{ duration: 10, repeat: Infinity }}
                src={fullscreenReel.img}
                alt={fullscreenReel.title}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/30 p-6 flex flex-col justify-between text-white">
                <div className="flex justify-between text-xs tracking-[0.16em]">
                  <span>{fullscreenReel.num}</span>
                  <span>{fullscreenReel.duration}</span>
                </div>
                <div>
                  <div className="text-xs tracking-[0.2em] text-[#e7c677]">
                    {fullscreenReel.fabric}
                  </div>
                  <h3 className="text-2xl font-bold mt-1">{fullscreenReel.title}</h3>
                  <p className="text-sm text-white/80">{fullscreenReel.location}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
