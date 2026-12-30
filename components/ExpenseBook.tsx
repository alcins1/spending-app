"use client";

import { useEffect, useState } from "react";
import { addUp } from "@/lib/money";
import type { Expense } from "@/lib/types";
import { ExpenseForm, type NewExpense } from "./ExpenseForm";
import { ExpenseItem } from "./ExpenseItem";
import { ListStatus } from "./ListStatus";
import { QuickAdd } from "./QuickAdd";
import { ReceiptPhoto } from "./ReceiptPhoto";
import { TotalBox } from "./TotalBox";

export function ExpenseBook() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [problem, setProblem] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const response = await fetch("/api/expenses");
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        setExpenses(data.expenses);
      } catch {
        setProblem("Could not load your expenses. Please refresh the page.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function add(expense: NewExpense) {
    setProblem("");
    try {
      const response = await fetch("/api/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(expense),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setExpenses((old) => [data.expense, ...old]);
    } catch {
      setProblem("Could not save. Please try again.");
    }
  }

  async function remove(id: number) {
    setProblem("");
    try {
      const response = await fetch(`/api/expenses/${id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Delete failed");
      setExpenses((old) => old.filter((expense) => expense.id !== id));
    } catch {
      setProblem("Could not delete. Please try again.");
    }
  }

  return (
    <>
      <QuickAdd onAdd={add} />
      <ReceiptPhoto onAdd={add} />
      <ExpenseForm onAdd={add} />
      <TotalBox total={addUp(expenses)} />
      <ListStatus loading={loading} problem={problem} count={expenses.length} />
      <ul className="space-y-2">
        {expenses.map((expense) => (
          <ExpenseItem
            key={expense.id}
            title={expense.title}
            amount={expense.amount}
            onDelete={() => remove(expense.id)}
          />
        ))}
      </ul>
    </>
  );
}
