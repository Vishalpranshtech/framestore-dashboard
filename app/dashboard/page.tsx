"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useStore } from "./store-context";
import CopyField from "./CopyField";

type Stats = {
  products: number;
  orders: number;
  revenue: number;
};

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

const cards = [
  {
    key: "products" as const,
    label: "Total products",
    accent: "from-[#6c5ce7] to-[#8b7bff]",
    icon: (
      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
        <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
        <line x1="12" y1="22.08" x2="12" y2="12" />
      </svg>
    ),
  },
  {
    key: "orders" as const,
    label: "Total orders",
    accent: "from-[#0ea5e9] to-[#38bdf8]",
    icon: (
      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="9" cy="21" r="1" />
        <circle cx="20" cy="21" r="1" />
        <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
      </svg>
    ),
  },
  {
    key: "revenue" as const,
    label: "Revenue",
    accent: "from-[#10b981] to-[#34d399]",
    icon: (
      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="12" y1="1" x2="12" y2="23" />
        <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
      </svg>
    ),
  },
];

export default function DashboardHome() {
  const { store } = useStore();
  const [stats, setStats] = useState<Stats>({
    products: 0,
    orders: 0,
    revenue: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const [products, orders, totals] = await Promise.all([
          supabase
            .from("products")
            .select("id", { count: "exact", head: true })
            .eq("store_id", store.id),
          supabase
            .from("orders")
            .select("id", { count: "exact", head: true })
            .eq("store_id", store.id),
          supabase
            .from("orders")
            .select("total")
            .eq("store_id", store.id),
        ]);

        const revenue =
          (totals.data ?? []).reduce(
            (sum: number, row: { total: number | null }) =>
              sum + (Number(row.total) || 0),
            0
          ) || 0;

        setStats({
          products: products.count ?? 0,
          orders: orders.count ?? 0,
          revenue,
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load stats");
      } finally {
        setLoading(false);
      }
    })();
  }, [store.id]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Welcome back, {store.name}
        </h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Here&apos;s what&apos;s happening with your store today.
        </p>
      </div>

      <div className="rounded-2xl border border-[var(--border)] bg-white p-6 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center">
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </div>
          <div>
            <h2 className="text-base font-semibold">API credentials</h2>
            <p className="text-xs text-[var(--muted)]">
              Use these keys to connect your Framer storefront to this store.
            </p>
          </div>
        </div>
        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
          <CopyField label="Store ID" value={store.id} />
          <CopyField label="Publishable key" value={store.publishable_key} />
        </div>
        <p className="mt-3 text-xs text-[var(--muted)]">
          The publishable key is safe to embed in your storefront. Keep the
          secret key on your server only.
        </p>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {cards.map((card) => {
          const value = stats[card.key];
          return (
            <div
              key={card.key}
              className="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-white p-6 shadow-[0_1px_2px_rgba(16,24,40,0.04)]"
            >
              <div
                className={`absolute -right-8 -top-8 h-28 w-28 rounded-full bg-gradient-to-br ${card.accent} opacity-10`}
              />
              <div className="flex items-center gap-3">
                <div className={`h-10 w-10 rounded-xl bg-gradient-to-br ${card.accent} text-white flex items-center justify-center shadow-sm`}>
                  {card.icon}
                </div>
                <span className="text-sm font-medium text-[var(--muted)]">
                  {card.label}
                </span>
              </div>
              <div className="mt-5">
                {loading ? (
                  <div className="h-8 w-24 rounded bg-[var(--background)] animate-pulse" />
                ) : (
                  <div className="text-3xl font-semibold tracking-tight">
                    {card.key === "revenue"
                      ? formatCurrency(value)
                      : value.toLocaleString()}
                  </div>
                )}
                <div className="mt-1 text-xs text-[var(--muted)]">
                  Updated just now
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
