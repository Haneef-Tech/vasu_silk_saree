"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export default function Landing3DIntro() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
    }, 2400);
    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.65, ease: "easeInOut" } }}
          className="fixed inset-0 z-[100] overflow-hidden bg-transparent perspective-1200"
        >
          {/* Left Realistic Silk Saree Drape */}
          <motion.div
            initial={{ x: "0%", rotateY: 0, scaleX: 1 }}
            animate={{ x: "-104%", rotateY: 22, scaleX: 0.88 }}
            transition={{ delay: 0.55, duration: 1.55, ease: [0.65, 0, 0.25, 1] }}
            style={{ transformOrigin: "left center", transformStyle: "preserve-3d" }}
            className="absolute inset-y-0 left-0 w-1/2 overflow-hidden shadow-[28px_0_70px_rgba(0,0,0,0.65)]"
          >
            <img
              src="/images/kanchi-rani.jpg"
              alt="Left Kanchipuram Silk Saree Drape"
              className="h-full w-full object-cover object-center scale-110"
            />
            {/* Realistic silk pleated fold highlights & shadows */}
            <div
              className="absolute inset-0"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(90deg, rgba(0,0,0,0.34) 0px, rgba(255,235,190,0.12) 26px, rgba(0,0,0,0.28) 54px, rgba(255,255,255,0.06) 80px)",
              }}
            />
            {/* Woven Gold Zari Pallu Border along the parting center edge */}
            <div className="absolute inset-y-0 right-0 w-7 sm:w-10 bg-gradient-to-l from-[#e7c677] via-[#b88628] to-[#5a1123] border-l-2 border-[#f8e4a8] shadow-inner" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/35" />
          </motion.div>

          {/* Right Realistic Silk Saree Drape */}
          <motion.div
            initial={{ x: "0%", rotateY: 0, scaleX: 1 }}
            animate={{ x: "104%", rotateY: -22, scaleX: 0.88 }}
            transition={{ delay: 0.55, duration: 1.55, ease: [0.65, 0, 0.25, 1] }}
            style={{ transformOrigin: "right center", transformStyle: "preserve-3d" }}
            className="absolute inset-y-0 right-0 w-1/2 overflow-hidden shadow-[-28px_0_70px_rgba(0,0,0,0.65)]"
          >
            <img
              src="/images/bridal-muhurtham.jpg"
              alt="Right Bridal Kanchipuram Silk Saree Drape"
              className="h-full w-full object-cover object-center scale-110"
            />
            {/* Realistic silk pleated fold highlights & shadows */}
            <div
              className="absolute inset-0"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(90deg, rgba(0,0,0,0.32) 0px, rgba(255,235,190,0.12) 28px, rgba(0,0,0,0.26) 56px, rgba(255,255,255,0.06) 82px)",
              }}
            />
            {/* Woven Gold Zari Pallu Border along the parting center edge */}
            <div className="absolute inset-y-0 left-0 w-7 sm:w-10 bg-gradient-to-r from-[#e7c677] via-[#b88628] to-[#5a1123] border-r-2 border-[#f8e4a8] shadow-inner" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/35" />
          </motion.div>

          {/* Subtle center brand reveal as the two sarees part */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: [0, 1, 1, 0], scale: [0.92, 1, 1, 1.05] }}
            transition={{ duration: 2.1, times: [0, 0.22, 0.72, 1] }}
            className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center px-6 text-center"
          >
            <div className="rounded-full border border-[#e7c677]/65 bg-[#23070e]/75 px-7 py-3 backdrop-blur-md shadow-2xl">
              <div className="font-heritage-serif text-2xl sm:text-4xl font-bold tracking-[0.08em] text-[#fae3a7]">
                Vasu Kanchipattu Sarees
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
