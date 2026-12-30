"use client";

import { useEffect, useSyncExternalStore } from "react";
import {
  readAppearance,
  serverAppearance,
  subscribeAppearance,
  writeAppearance,
  type Appearance,
} from "@/lib/customize/appearance";

let accountSync = false;

export function useAppearance(): Appearance {
  return useSyncExternalStore(subscribeAppearance, readAppearance, serverAppearance);
}

export function AppearanceProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    let cancelled = false;
    async function sync() {
      try {
        const response = await fetch("/api/appearance", { cache: "no-store" });
        if (!response.ok) return;
        const data = (await response.json()) as { signedIn?: boolean; appearance?: Appearance | null };
        accountSync = Boolean(data.signedIn);
        if (cancelled || !accountSync) return;
        const local = readAppearance();
        if (data.appearance && new Date(data.appearance.updatedAt).getTime() > new Date(local.updatedAt).getTime()) {
          writeAppearance(data.appearance);
        } else if (!data.appearance || new Date(local.updatedAt).getTime() > new Date(data.appearance.updatedAt).getTime()) {
          await fetch("/api/appearance", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ appearance: local }),
          });
        }
      } catch {
        // Local appearance stays available when the account copy cannot be reached.
      }
    }
    void sync();
    return () => {
      cancelled = true;
    };
  }, []);

  const appearance = useAppearance();
  useEffect(() => {
    document.body.style.backgroundColor = appearance.colors.background;
    document.documentElement.style.setProperty("--pine", appearance.colors.accent);
    document.documentElement.style.setProperty("--pine-deep", appearance.colors.accent);
  }, [appearance.colors.accent, appearance.colors.background]);

  return children;
}

export async function persistAppearance(appearance: Appearance) {
  const saved = writeAppearance(appearance);
  if (accountSync) {
    try {
      await fetch("/api/appearance", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ appearance: saved }),
      });
    } catch {
      // The browser copy stays available when the account copy cannot be reached.
    }
  }
  return saved;
}
