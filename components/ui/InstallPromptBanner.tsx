"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";

const STORAGE_KEY = "pwa-install-dismissed";

export default function InstallPromptBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const isStandalone = window.matchMedia(
      "(display-mode: standalone)"
    ).matches;
    const dismissed = localStorage.getItem(STORAGE_KEY) === "true";

    if (!isStandalone && !dismissed) {
      setVisible(true);
    }
  }, []);

  function dismiss() {
    localStorage.setItem(STORAGE_KEY, "true");
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div
      className="fixed left-0 right-0 bg-bg-elevated border-t border-[#1e293b] px-4 py-3 flex items-center gap-3 z-40"
      style={{
        bottom: "calc(4rem + env(safe-area-inset-bottom))",
      }}
    >
      <p className="flex-1 text-sm text-text-secondary">
        Add Pace2Race to your home screen for the full experience +
        notifications
      </p>
      <button
        onClick={dismiss}
        className="text-text-muted p-1 min-w-[44px] min-h-[44px] flex items-center justify-center"
        aria-label="Dismiss"
      >
        <X size={18} />
      </button>
    </div>
  );
}
