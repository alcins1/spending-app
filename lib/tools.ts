import "server-only";
import { z } from "zod";
import type { getUser } from "./auth";
import { newExpense } from "./expense-schema";
import { CATEGORIES } from "./types";

export type User = NonNullable<Awaited<ReturnType<typeof getUser>>>;

const spendingInput = z.object({
  from: z.iso.date(),
  to: z.iso.date(),
  category: z.enum(CATEGORIES).optional(),
});

export const tools = [
  {
    type: "function" as const,
    name: "get_spending",
    description: "Get the user's real total spending between two dates. Use it for every question about how much was spent.",
    parameters: {
      type: "object",
      properties: {
        from: { type: "string", description: "First day, like 2026-12-01" },
        to: { type: "string", description: "Last day, like 2026-12-31" },
        category: { type: "string", enum: [...CATEGORIES] },
      },
      required: ["from", "to"],
    },
  },
  {
    type: "function" as const,
    name: "suggest_expense",
    description: "Show the user a new expense with a Yes button. This does not save anything.",
    parameters: {
      type: "object",
      properties: {
        title: { type: "string" },
        amount: { type: "integer", description: "Whole dollars" },
        category: { type: "string", enum: [...CATEGORIES] },
      },
      required: ["title", "amount", "category"],
    },
  },
];

// The user comes from the login. The AI can never choose whose data it reads.
export async function runTool(user: User, name: string, args: unknown) {
  if (name === "get_spending") {
    const input = spendingInput.safeParse(args);
    if (!input.success) return { error: "Use dates like 2026-12-01" };

    const { data, error } = await user.supabase
      .rpc("my_spending", {
        p_from: input.data.from,
        p_to: input.data.to,
        p_category: input.data.category ?? null,
      })
      .single<{ total: number; how_many: number }>();
    if (error) {
      console.error(error);
      return { error: "The spending could not be read" };
    }
    return { total_dollars: data.total, number_of_expenses: data.how_many };
  }
  return { error: "Unknown tool, or a wrong title, amount or category" };
}

// Gives back a checked suggestion, or null when this is another tool or the values are wrong.
export function readSuggestion(name: string, args: unknown) {
  if (name !== "suggest_expense") return null;
  const expense = newExpense.safeParse(args);
  return expense.success ? expense.data : null;
}
