"use client";

import { useState } from "react";
import { CATEGORIES, type Category } from "@/lib/types";

export type NewExpense = { title: string; amount: number; category: Category };

const box = "w-full rounded-lg border border-gray-300 bg-white p-2";

export function ExpenseForm({ onAdd }: { onAdd: (expense: NewExpense) => void }) {
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<Category>("food");
  const [problem, setProblem] = useState("");

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const dollars = Number(amount);

    if (title.trim() === "") return setProblem("Please write what you bought.");
    if (!Number.isInteger(dollars) || dollars < 1) return setProblem("Please write a whole amount, like 25.");

    onAdd({ title: title.trim(), amount: dollars, category });
    setTitle("");
    setAmount("");
    setProblem("");
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <label className="block">
        What did you buy?
        <input className={box} value={title} maxLength={60} onChange={(e) => setTitle(e.target.value)} />
      </label>
      <label className="block">
        How much? ($)
        <input className={box} value={amount} inputMode="numeric" onChange={(e) => setAmount(e.target.value)} />
      </label>
      <label className="block">
        Type
        <select className={box} value={category} onChange={(e) => setCategory(e.target.value as Category)}>
          {CATEGORIES.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </label>
      {problem && <p role="alert" className="text-red-700">{problem}</p>}
      <button className="rounded-lg bg-emerald-800 px-4 py-2 text-white">Add</button>
    </form>
  );
}
