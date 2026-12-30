import { z } from "zod";
import { getUser, pleaseLogIn } from "@/lib/auth";
import { getDb } from "@/lib/db";

const confirmation = z.object({ confirm: z.literal("DELETE") });

export async function DELETE(request: Request) {
  const user = await getUser();
  if (!user) return pleaseLogIn();

  const body = confirmation.safeParse(await request.json().catch(() => null));
  if (!body.success) return Response.json({ error: "Please type DELETE." }, { status: 400 });

  // The id comes from the login, so a person can only delete their own account.
  // Expenses, notes and AI records go too, because their tables say: on delete cascade.
  const { error } = await getDb().auth.admin.deleteUser(user.id);
  if (error) {
    console.error(error);
    return Response.json({ error: "Could not delete the account. Please try again." }, { status: 500 });
  }
  await user.supabase.auth.signOut({ scope: "local" });
  return Response.json({ deleted: true });
}
