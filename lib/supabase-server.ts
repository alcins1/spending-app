import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// Works as the person who is logged in, so the database rules apply to them.
export async function createUserClient() {
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll(list) {
          try {
            list.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
          } catch {
            // A page cannot write cookies. proxy.ts does it from lesson 8.4.
          }
        },
      },
    },
  );
}
