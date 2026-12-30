import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { createUserClient } from "@/lib/supabase-server";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  if (!code) redirect("/login?message=link");

  const supabase = await createUserClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  redirect(error ? "/login?message=link" : "/new-password");
}
