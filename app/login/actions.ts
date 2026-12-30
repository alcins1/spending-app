"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createUserClient } from "@/lib/supabase-server";

const newAccount = z.object({ email: z.email(), password: z.string().min(10).max(72) });
const oldAccount = z.object({ email: z.email(), password: z.string().min(1).max(72) });

export async function signUp(form: FormData) {
  const input = newAccount.safeParse(Object.fromEntries(form));
  if (!input.success) redirect("/signup?message=weak");

  const supabase = await createUserClient();
  const { error } = await supabase.auth.signUp({
    ...input.data,
    options: { emailRedirectTo: `${process.env.SITE_URL}/auth/callback` },
  });
  if (error) console.error(error);
  redirect(error ? "/signup?message=failed" : "/login?message=check-email");
}

export async function logIn(form: FormData) {
  const input = oldAccount.safeParse(Object.fromEntries(form));
  if (!input.success) redirect("/login?message=wrong");

  const supabase = await createUserClient();
  const { error } = await supabase.auth.signInWithPassword(input.data);
  redirect(error ? "/login?message=wrong" : "/");
}

export async function logOut() {
  const supabase = await createUserClient();
  await supabase.auth.signOut();
  redirect("/login");
}
