export const CATEGORIES = ["food", "travel", "bills", "other"] as const;

export type Category = (typeof CATEGORIES)[number];

export type Expense = {
  id: number;
  title: string;
  amount: number;
  category: Category;
};
