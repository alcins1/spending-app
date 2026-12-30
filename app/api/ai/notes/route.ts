import { z } from "zod";
import { aiProblem } from "@/lib/ai-log";
import { answerFromNotes } from "@/lib/answer-from-notes";
import { getUser, pleaseLogIn } from "@/lib/auth";

const question = z.object({ text: z.string().trim().min(1).max(300) });

export async function POST(request: Request) {
  const user = await getUser();
  if (!user) return pleaseLogIn();

  const body = question.safeParse(await request.json().catch(() => null));
  if (!body.success) return Response.json({ error: "Please write a question." }, { status: 400 });

  try {
    return Response.json(await answerFromNotes(user, body.data.text));
  } catch (error) {
    return aiProblem(error);
  }
}
