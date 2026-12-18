"use client";

import { useEffect } from "react";
import { API_BASE_URL } from "../../lib/api";

export default function AdminRedirectPage() {
  const adminUrl = `${API_BASE_URL}/admin/`;

  useEffect(() => {
    window.location.replace(adminUrl);
  }, [adminUrl]);

  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-[#1a050b] text-[#f5ecee] px-6 text-center">
      <div className="rounded-2xl border border-[#c9973b]/50 bg-[#2b0912] p-8 max-w-md shadow-2xl">
        <div className="text-xs font-bold tracking-[0.22em] text-[#e7c677] uppercase">
          Vasu Kanchipattu Sarees
        </div>
        <h1 className="mt-2 font-heritage-serif text-2xl font-bold text-white">
          Opening Admin Panel…
        </h1>
        <p className="mt-2 text-xs text-[#e8dadc]/80">
          Redirecting you to the secure Store Admin Dashboard.
        </p>
        <a
          href={adminUrl}
          className="mt-5 inline-block rounded-full bg-[#e7c677] px-6 py-2.5 text-xs font-bold text-[#2b0912] hover:bg-[#f3da9b] transition"
        >
          Open Admin Dashboard Now →
        </a>
      </div>
    </main>
  );
}
