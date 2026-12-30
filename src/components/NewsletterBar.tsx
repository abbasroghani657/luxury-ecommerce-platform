"use client";

import React, { useEffect, useState } from "react";
import { Sparkles, Check, Copy, ArrowRight, ShieldAlert } from "lucide-react";

const DEVICE_ID_KEY = "anon_device_id";
const LEGACY_CLAIMED_KEY = "anon_nl_claimed_code";

export default function NewsletterBar() {
  const [email, setEmail] = useState("");
  const [issuedCode, setIssuedCode] = useState("");
  const [blockedMsg, setBlockedMsg] = useState("");
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deviceId, setDeviceId] = useState("");

  useEffect(() => {
    try {
      let id = localStorage.getItem(DEVICE_ID_KEY) || "";
      if (!id) {
        id =
          typeof crypto !== "undefined" && crypto.randomUUID
            ? crypto.randomUUID()
            : `dev-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        localStorage.setItem(DEVICE_ID_KEY, id);
      }
      setDeviceId(id);
      localStorage.removeItem(LEGACY_CLAIMED_KEY);
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@")) return;
    setSubmitting(true);
    setBlockedMsg("");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, deviceId }),
      });
      const data = await res.json();
      if (res.ok && data.ok && data.code) {
        setIssuedCode(data.code);
      } else {
        setBlockedMsg(
          data.message ||
            data.error ||
            "Unable to issue welcome code. Limit 1 per customer."
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const copyCode = () => {
    if (!issuedCode) return;
    navigator.clipboard?.writeText(issuedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14">
      <div className="bg-stone-100/80 border border-gray-200 rounded-3xl py-10 sm:py-12 px-6 text-center space-y-4">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.22em] text-amber-700">
          <Sparkles className="w-3.5 h-3.5" />
          Private Client List
        </span>
        <h2 className="text-2xl sm:text-3xl font-black text-gray-950 tracking-tight">
          15% Off Your First Order &amp; Early Access
        </h2>
        <p className="text-xs sm:text-sm text-gray-600 max-w-lg mx-auto leading-relaxed">
          Receive seasonal release previews and a personal single-use 15% privilege code across the US, UK, Australia &amp; Canada.
        </p>

        {issuedCode ? (
          <div className="max-w-md mx-auto p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2">
            <p className="text-xs font-bold text-emerald-800">
              ✓ Your personal single-use 15% code (1 use per customer):
            </p>
            <button
              type="button"
              onClick={copyCode}
              className="w-full py-2.5 px-4 rounded-xl bg-white border border-emerald-200 text-gray-950 font-black text-sm flex items-center justify-center gap-2 hover:bg-gray-50 transition cursor-pointer"
            >
              <span className="tracking-wider">{issuedCode}</span>
              {copied ? (
                <Check className="w-4 h-4 text-emerald-600" />
              ) : (
                <Copy className="w-4 h-4 text-rose-500" />
              )}
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="max-w-md mx-auto flex flex-col sm:flex-row gap-2.5 pt-2"
          >
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address..."
              className="flex-1 px-4 py-3 text-sm rounded-full bg-white border border-gray-300 text-gray-950 placeholder:text-gray-400 focus:outline-none focus:border-gray-950 transition"
            />
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-3 rounded-full bg-gray-950 hover:bg-gray-800 text-white text-sm font-bold inline-flex items-center justify-center gap-1.5 transition shrink-0 cursor-pointer"
            >
              <span>{submitting ? "Joining..." : "Join the List"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        {blockedMsg && (
          <div className="max-w-md mx-auto flex items-center justify-center gap-2 text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5">
            <ShieldAlert className="w-4 h-4 shrink-0 text-amber-600" />
            <span>{blockedMsg}</span>
          </div>
        )}
      </div>
    </section>
  );
}
