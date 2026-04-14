import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

export type Store = {
  id: string;
  owner_id: string;
  name: string;
  publishable_key: string;
  secret_key: string;
  created_at: string;
};

export type Product = {
  id: string;
  store_id: string;
  title: string;
  description: string | null;
  price: number;
  images: string[] | null;
  stock: number;
  created_at: string;
};

export type Order = {
  id: string;
  store_id: string;
  customer_name: string | null;
  customer_email: string | null;
  total: number;
  status: "pending" | "paid" | "shipped" | "delivered" | "cancelled";
  created_at: string;
};
