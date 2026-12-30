import { z } from "zod";
import { aiProblem } from "@/lib/ai-log";
import { getUser, pleaseLogIn } from "@/lib/auth";
import { newExpense } from "@/lib/expense-schema";
import { readExpense } from "@/lib/read-expense";

const sentence = z.object({ text: z.string().trim().min(1).max(300) });

export async function POST(request: Request) {
  const user = await getUser();
  if (!user) return pleaseLogIn();

  const body = sentence.safeParse(await request.json().catch(() => null));
  if (!body.success) return Response.json({ error: "Please write one sentence." }, { status: 400 });

  try {
    const expense = newExpense.safeParse(await readExpense(user.id, body.data.text));
    if (!expense.success) {
      return Response.json({ error: "I could not find an item and an amount. Try: 25 taxi" }, { status: 422 });
    }
    return Response.json({ expense: expense.data });
  } catch (error) {
    return aiProblem(error);
  }
}
