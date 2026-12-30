import "server-only";
import { costInDollars, type Usage } from "./cost";
import { getDb } from "./db";

const CALLS_PER_MINUTE = 10; // for each user
const CALLS_PER_DAY = 50; // for each user
const DOLLARS_PER_DAY = 1; // for the whole app

class LimitError extends Error {}

// Every AI call in this app starts here. It is written down before it runs, so failed calls count too.
export async function startAI(userId: string, task: string) {
  const db = getDb();

  const turn = await db.rpc("take_ai_turn", { p_user: userId, p_limit: CALLS_PER_MINUTE });
  if (turn.error) throw turn.error;
  if (!turn.data) throw new LimitError();

  const today = await db.rpc("ai_today", { p_user: userId }).single<{ my_calls: number; all_dollars: number }>();
  if (today.error) throw today.error;
  if (today.data.my_calls >= CALLS_PER_DAY || Number(today.data.all_dollars) >= DOLLARS_PER_DAY) {
    throw new LimitError();
  }

  const { data, error } = await db.from("ai_calls").insert({ user_id: userId, task }).select("id").single();
  if (error) throw error;

  return async function finish(usage: Usage = {}) {
    const tokens =
      (usage.total_input_tokens ?? 0) + (usage.total_output_tokens ?? 0) + (usage.total_thought_tokens ?? 0);
    const saved = await db
      .from("ai_calls")
      .update({ ok: true, tokens, cost_dollars: costInDollars(usage) })
      .eq("id", data.id);
    if (saved.error) console.error(saved.error);
  };
}

export function aiMessage(error: unknown) {
  if (error instanceof LimitError) return "You have used the AI a lot. Please try again later.";
  console.error(error);
  return "The AI is not working right now. Please try again in a minute.";
}

export function aiProblem(error: unknown) {
  return Response.json({ error: aiMessage(error) }, { status: error instanceof LimitError ? 429 : 503 });
}
