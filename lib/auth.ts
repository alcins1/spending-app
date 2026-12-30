import "server-only";
import { createUserClient } from "./supabase-server";

export async function getUser() {
  const supabase = await createUserClient();
  const { data } = await supabase.auth.getClaims();
  if (!data) return null;
  return { id: data.claims.sub, supabase };
}

export const pleaseLogIn = () => Response.json({ error: "Please log in." }, { status: 401 });
