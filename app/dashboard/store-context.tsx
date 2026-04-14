"use client";

import { createContext, useContext } from "react";
import type { Store } from "@/lib/supabase";

type StoreContextValue = {
  store: Store;
  refresh: () => Promise<void>;
};

export const StoreContext = createContext<StoreContextValue | null>(null);

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside <DashboardShell>");
  }
  return ctx;
}
