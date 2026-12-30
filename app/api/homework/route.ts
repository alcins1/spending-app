import { z } from "zod";
import { getUser, pleaseLogIn } from "@/lib/auth";

const newHomework = z.object({
  title: z.string().trim().min(1).max(100),
  due_on: z.iso.date(),
});

export async function GET() {
  const user = await getUser();
  if (!user) return pleaseLogIn();

  const { data, error } = await user.supabase
    .from("homework")
    .select("id, title, due_on")
    .eq("user_id", user.id)
    .order("due_on")
    .limit(100);
  if (error) {
    console.error(error);
    return Response.json({ error: "Could not load the list." }, { status: 500 });
  }
  return Response.json({ homework: data });
}

export async function POST(request: Request) {
  const user = await getUser();
  if (!user) return pleaseLogIn();

  const body = newHomework.safeParse(await request.json().catch(() => null));
  if (!body.success) return Response.json({ error: "Please check the title and the date." }, { status: 400 });

  const { data, error } = await user.supabase
    .from("homework")
    .insert({ ...body.data, user_id: user.id })
    .select("id, title, due_on")
    .single();
  if (error) {
    console.error(error);
    return Response.json({ error: "Could not save. Please try again." }, { status: 500 });
  }
  return Response.json({ homework: data }, { status: 201 });
}
