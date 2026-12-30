import { z } from "zod";
import { CATEGORIES } from "./types";

export const newExpense = z.object({
  title: z.string().trim().min(1).max(60),
  amount: z.number().int().min(1).max(10_000_000),
  category: z.enum(CATEGORIES),
});
