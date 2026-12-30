"use client";

import { useState } from "react";
import { ConfirmExpense } from "./ConfirmExpense";
import type { NewExpense } from "./ExpenseForm";

export function QuickAdd({ onAdd }: { onAdd: (expense: NewExpense) => void }) {
  const [text, setText] = useState("");
  const [found, setFound] = useState<NewExpense | null>(null);
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);

  async function read(event: React.FormEvent) {
    event.preventDefault();
    if (!text.trim() || busy) return;
    setBusy(true);
    setProblem("");
    setFound(null);
    try {
      const response = await fetch("/api/ai/expense", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = await response.json();
      if (response.ok) setFound(data.expense);
      else setProblem(data.error);
    } catch {
      setProblem("The AI is not working right now. Please use the form below.");
    } finally {
      setBusy(false);
    }
  }

  function save() {
    if (found) onAdd(found);
    setFound(null);
    setText("");
  }

  return (
    <section className="mb-6">
      <form onSubmit={read} className="flex gap-2">
        <input
          className="flex-1 rounded-lg border border-gray-300 bg-white p-2"
          value={text}
          maxLength={300}
          onChange={(e) => setText(e.target.value)}
          placeholder="paid 25 for a taxi"
          aria-label="Write an expense in one sentence"
        />
        <button disabled={busy} className="rounded-lg bg-emerald-800 px-4 py-2 text-white">
          {busy ? "Reading..." : "Read"}
        </button>
      </form>
      {problem && <p role="alert" className="mt-2 text-red-700">{problem}</p>}
      {found && <ConfirmExpense expense={found} onYes={save} onNo={() => setFound(null)} />}
    </section>
  );
}
