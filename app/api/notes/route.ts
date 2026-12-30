import { z } from "zod";
import { aiProblem } from "@/lib/ai-log";
import { getUser, pleaseLogIn } from "@/lib/auth";
import { embedNote } from "@/lib/embeddings";

const note = z.object({ content: z.string().trim().min(1).max(1000) });

export async function GET() {
  const user = await getUser();
  if (!user) return pleaseLogIn();

  const { data, error } = await user.supabase
    .from("notes")
    .select("id, content")
    .eq("user_id", user.id)
    .order("id", { ascending: false })
    .limit(100);
  if (error) {
    console.error(error);
    return Response.json({ error: "Could not load your notes." }, { status: 500 });
  }
  return Response.json({ notes: data });
}

export async function POST(request: Request) {
  const user = await getUser();
  if (!user) return pleaseLogIn();

  const body = note.safeParse(await request.json().catch(() => null));
  if (!body.success) return Response.json({ error: "Please write a note." }, { status: 400 });

  try {
    const embedding = await embedNote(user.id, body.data.content);
    const { data, error } = await user.supabase
      .from("notes")
      .insert({ content: body.data.content, embedding, user_id: user.id })
      .select("id, content")
      .single();
    if (error) throw error;
    return Response.json({ note: data }, { status: 201 });
  } catch (error) {
    return aiProblem(error);
  }
}
