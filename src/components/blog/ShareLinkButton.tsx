"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";

export function ShareLinkButton() {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-emerald-600" />
          <span className="text-emerald-700">링크 복사됨</span>
        </>
      ) : (
        <>
          <Share2 className="h-3.5 w-3.5" />
          <span>링크 복사</span>
        </>
      )}
    </button>
  );
}
