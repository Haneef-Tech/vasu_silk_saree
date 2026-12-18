"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Send, Sparkles, X } from "lucide-react";
import { api } from "../lib/api";
import { useStore } from "../context/StoreContext";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const QUICK_PROMPTS = [
  "How do I book a saree?",
  "Show bridal silk sarees & prices",
  "Which saree is best for weddings?",
  "Store address & phone number",
];

function SilkSareeMedallion({ size = "md" }: { size?: "sm" | "md" }) {
  const dim = size === "sm" ? "h-10 w-10" : "h-16 w-16";
  return (
    <div
      className={`relative ${dim} rounded-full p-[2.5px] bg-gradient-to-br from-[#fff2c2] via-[#d4a14a] to-[#875b17] shadow-[0_12px_30px_rgba(43,9,18,0.45)]`}
    >
      <div className="relative h-full w-full overflow-hidden rounded-full border border-[#3c0917]/60 bg-[#3c0917]">
        <img
          src="/images/kanchi-rani.jpg"
          alt="Kanchipuram Silk Saree Assistant"
          className="h-full w-full object-cover object-top scale-110 transition-transform duration-500 group-hover:scale-125"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#2b0912]/65 via-transparent to-transparent" />
      </div>
      {/* Subtle Golden Zari Sparkle Dot */}
      <span className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full border border-[#fff2c2] bg-[#6b162b] text-[#f7df9d] shadow">
        <Sparkles className="h-2.5 w-2.5" />
      </span>
    </div>
  );
}

export default function SilkSareeAssistant() {
  const { storeInfo, sarees } = useStore();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content: `Namaskaram! Welcome to ${storeInfo.store_name}. Ask me about our pure Kanchipuram silk sarees, live prices, fabric & zari craft, or how to book a saree with Cash on Delivery.`,
    },
  ]);

  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, open]);

  const sendMessage = async (textToSend?: string) => {
    const query = (textToSend ?? input).trim();
    if (!query || loading) return;

    const nextHistory = [...messages, { role: "user" as const, content: query }];
    setMessages(nextHistory);
    if (!textToSend) setInput("");
    setLoading(true);

    try {
      const res = await api.askAssistant(query, messages.slice(-8));
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: res.reply },
      ]);
    } catch {
      const q = query.toLowerCase();
      let offlineReply = "";
      if (q.includes("address") || q.includes("phone") || q.includes("contact") || q.includes("store")) {
        offlineReply = `You can visit ${storeInfo.store_name} at ${storeInfo.address}. Call us at ${storeInfo.phone} or email ${storeInfo.email}.`;
      } else if (q.includes("book") || q.includes("order") || q.includes("buy")) {
        offlineReply =
          "To book a saree: 1) Browse Pick a Silk, The Rack, or The Bridal Collection. 2) Click '+' or 'Add to bag'. 3) Sign in at the top right, open your Bag, enter your delivery address, and click 'Book Now · Cash on Delivery'.";
      } else {
        const top = sarees.slice(0, 4).map((s) => `• ${s.name} — ₹${parseFloat(s.effective_price).toLocaleString("en-IN")} (${s.fabric_type})`).join("\n");
        offlineReply = `Here are our featured Kanchipattu silk sarees:\n${top}\n\nVisit ${storeInfo.address} or call ${storeInfo.phone} for custom bridal styling!`;
      }
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: offlineReply },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Luxury Silk Saree Medallion Trigger */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2">
        {!open && (
          <motion.button
            type="button"
            onClick={() => setOpen(true)}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="hidden sm:flex items-center gap-1.5 rounded-full border border-[#d4a14a]/65 bg-[#2b0912]/95 px-3.5 py-1 text-[11px] font-semibold text-[#f7df9d] shadow-lg backdrop-blur-md hover:bg-[#3e0d1a] transition"
          >
            <Sparkles className="h-3 w-3 text-[#e7c677]" />
            <span>Ask Silk Saree AI</span>
          </motion.button>
        )}

        <motion.button
          type="button"
          onClick={() => setOpen((o) => !o)}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.94 }}
          aria-label="Open Silk Saree AI Assistant"
          className="group relative cursor-pointer focus:outline-none"
        >
          {open ? (
            <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#e7c677] bg-gradient-to-br from-[#6b162b] to-[#26050e] text-[#f7df9d] shadow-[0_18px_45px_rgba(43,9,18,0.55)]">
              <X className="h-6 w-6" />
            </div>
          ) : (
            <SilkSareeMedallion size="md" />
          )}
        </motion.button>
      </div>

      {/* Chat Assistant Panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 280, damping: 24 }}
            className="fixed bottom-24 right-4 sm:right-6 z-50 flex h-[500px] max-h-[75vh] w-[calc(100vw-2rem)] sm:w-[390px] flex-col overflow-hidden rounded-3xl border border-[#d4a14a]/55 bg-white shadow-[0_28px_80px_rgba(26,19,21,0.38)]"
          >
            {/* Header */}
            <div className="flex items-center justify-between bg-gradient-to-r from-[#2b0912] via-[#5b1124] to-[#3f0b18] px-4 py-3 text-white border-b border-[#d4a14a]/40">
              <div className="flex items-center gap-3">
                <SilkSareeMedallion size="sm" />
                <div>
                  <div className="text-sm font-bold tracking-wide text-[#fbe8b2]">
                    Silk Saree Concierge
                  </div>
                  <div className="text-[10px] tracking-[0.14em] text-[#e7c677]/90 uppercase">
                    {storeInfo.store_name}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-full p-1.5 text-[#f3e6e8]/80 hover:bg-white/10 hover:text-white"
                aria-label="Close assistant"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Messages */}
            <div
              ref={scrollRef}
              className="flex-1 space-y-3 overflow-y-auto bg-[#fbf8f3] p-4 text-xs"
            >
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${
                    msg.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[84%] rounded-2xl px-3.5 py-2.5 leading-relaxed whitespace-pre-wrap shadow-sm ${
                      msg.role === "user"
                        ? "bg-[#6b162b] text-white rounded-br-sm"
                        : "bg-white text-[#1a1315] border border-[#e7dfd4] rounded-bl-sm"
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex justify-start">
                  <div className="rounded-2xl rounded-bl-sm border border-[#e7dfd4] bg-white px-4 py-2.5 text-[#7c6a6d] shadow-sm">
                    Weaving your answer…
                  </div>
                </div>
              )}
            </div>

            {/* Quick Prompt Chips */}
            <div className="flex gap-1.5 overflow-x-auto border-t border-[#efe8dd] bg-white px-3 py-2">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                  className="shrink-0 rounded-full border border-[#dfd5c7] bg-[#fbf8f3] px-3 py-1 text-[11px] font-medium text-[#5b1124] hover:border-[#6b162b] hover:bg-[#f5ebd9] transition"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="flex items-center gap-2 border-t border-[#efe8dd] bg-white px-3 py-2.5"
            >
              <input
                type="text"
                placeholder="Ask about sarees, prices, or booking…"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="flex-1 rounded-full border border-[#dfd5c7] bg-[#fbf8f3] px-3.5 py-2 text-xs text-[#1a1315] outline-none focus:border-[#6b162b]"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#6b162b] text-white hover:bg-[#821b35] disabled:opacity-50 transition"
                aria-label="Send message"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
