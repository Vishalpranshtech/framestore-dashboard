import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { createAdminClient } from "@/lib/supabase-admin";

const KEY_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

function generateKey(prefix: "pk_live" | "sk_live") {
  const bytes = randomBytes(16);
  let suffix = "";
  for (let i = 0; i < 16; i++) {
    suffix += KEY_ALPHABET[bytes[i] % KEY_ALPHABET.length];
  }
  return `${prefix}_${suffix}`;
}

export async function POST(request: Request) {
  let body: { name?: string; email?: string; password?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const name = body.name?.trim();
  const email = body.email?.trim().toLowerCase();
  const password = body.password;

  if (!name || !email || !password) {
    return NextResponse.json(
      { error: "Name, email, and password are required." },
      { status: 400 }
    );
  }
  if (password.length < 8) {
    return NextResponse.json(
      { error: "Password must be at least 8 characters." },
      { status: 400 }
    );
  }

  const admin = createAdminClient();

  const { data: userData, error: userError } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { name },
  });

  if (userError || !userData.user) {
    return NextResponse.json(
      { error: userError?.message ?? "Failed to create user." },
      { status: 400 }
    );
  }

  const userId = userData.user.id;

  const { data: store, error: storeError } = await admin
    .from("stores")
    .insert({
      owner_id: userId,
      name,
      publishable_key: generateKey("pk_live"),
      secret_key: generateKey("sk_live"),
    })
    .select("id, name, publishable_key, created_at")
    .single();

  if (storeError) {
    await admin.auth.admin.deleteUser(userId);
    return NextResponse.json(
      { error: `Failed to create store: ${storeError.message}` },
      { status: 500 }
    );
  }

  return NextResponse.json({ store }, { status: 201 });
}
