"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createUserClient } from "@/lib/supabase-server";

export async function sendLink(form: FormData) {
  const email = z.email().safeParse(form.get("email"));
  if (email.success) {
    const supabase = await createUserClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email.data, {
      redirectTo: `${process.env.SITE_URL}/auth/reset`,
    });
    if (error) console.error(error);
  }
  // The same answer every time, so nobody can find out who has an account.
  redirect("/forgot?message=sent");
}

export async function savePassword(form: FormData) {
  const password = z.string().min(10).max(72).safeParse(form.get("password"));
  if (!password.success) redirect("/new-password?message=weak");

  const supabase = await createUserClient();
  const { error } = await supabase.auth.updateUser({ password: password.data });
  if (error) console.error(error);
  redirect(error ? "/new-password?message=weak" : "/");
}
