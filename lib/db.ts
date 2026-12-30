import "server-only";
import { createClient } from "@supabase/supabase-js";

// This key opens every row, so this file may only be used on the server.
export function getDb() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("Supabase settings are missing");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
