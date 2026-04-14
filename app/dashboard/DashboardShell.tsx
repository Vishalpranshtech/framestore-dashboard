"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "./Sidebar";
import { StoreContext } from "./store-context";
import { supabase, type Store } from "@/lib/supabase";

type Status = "loading" | "ready" | "error";

export default function DashboardShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [status, setStatus] = useState<Status>("loading");
  const [store, setStore] = useState<Store | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadStore = useCallback(async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      router.replace("/login");
      return;
    }

    setUserEmail(session.user.email ?? null);

    const { data, error } = await supabase
      .from("stores")
      .select("*")
      .eq("owner_id", session.user.id)
      .maybeSingle();

    if (error) {
      setErrorMessage(error.message);
      setStatus("error");
      return;
    }
    if (!data) {
      setErrorMessage(
        "No store is linked to this account. Please contact support."
      );
      setStatus("error");
      return;
    }
    setStore(data as Store);
    setStatus("ready");
  }, [router]);

  useEffect(() => {
    loadStore();
    const { data: subscription } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (!session) router.replace("/login");
      }
    );
    return () => {
      subscription.subscription.unsubscribe();
    };
  }, [loadStore, router]);

  if (status === "loading") {
    return (
      <div className="flex flex-1 min-h-screen items-center justify-center bg-[var(--background)]">
        <div className="flex items-center gap-3 text-sm text-[var(--muted)]">
          <div className="h-4 w-4 rounded-full border-2 border-[var(--primary)] border-t-transparent animate-spin" />
          Loading your dashboard…
        </div>
      </div>
    );
  }

  if (status === "error" || !store) {
    return (
      <div className="flex flex-1 min-h-screen items-center justify-center bg-[var(--background)] px-4">
        <div className="max-w-md w-full rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
          <div className="font-semibold">Something went wrong</div>
          <p className="mt-1">{errorMessage}</p>
          <button
            onClick={async () => {
              await supabase.auth.signOut();
              router.replace("/login");
            }}
            className="mt-4 rounded-lg bg-white border border-red-200 px-3 py-1.5 font-medium hover:bg-red-100 transition"
          >
            Sign out
          </button>
        </div>
      </div>
    );
  }

  return (
    <StoreContext.Provider value={{ store, refresh: loadStore }}>
      <div className="flex flex-1 min-h-screen bg-[var(--background)]">
        <Sidebar storeName={store.name} />
        <main className="flex-1 min-w-0 flex flex-col">
          <header className="h-16 border-b border-[var(--border)] bg-white flex items-center px-8">
            <h2 className="text-sm font-medium text-[var(--muted)]">
              Admin console
            </h2>
            <div className="ml-auto flex items-center gap-3">
              <span className="text-sm text-[var(--muted)] hidden sm:block">
                {userEmail}
              </span>
              <div className="h-8 w-8 rounded-full bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center text-sm font-semibold">
                {(userEmail ?? "A").charAt(0).toUpperCase()}
              </div>
            </div>
          </header>
          <div className="flex-1 px-8 py-8">{children}</div>
        </main>
      </div>
    </StoreContext.Provider>
  );
}
