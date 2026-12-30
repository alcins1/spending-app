"use client";

import { useState } from "react";
import { ConfirmExpense } from "@/components/ConfirmExpense";
import type { NewExpense } from "@/components/ExpenseForm";
import { readLines } from "@/lib/read-lines";

type Message = { role: "user" | "helper"; text: string };

export default function AskPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const [suggestion, setSuggestion] = useState<NewExpense | null>(null);

  async function save(expense: NewExpense) {
    setSuggestion(null);
    try {
      const response = await fetch("/api/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(expense),
      });
      setProblem(response.ok ? `Saved: ${expense.title}` : "Could not save. Please try again.");
    } catch {
      setProblem("Could not save. Please try again.");
    }
  }

  async function send(event: React.FormEvent) {
    event.preventDefault();
    const question = text.trim();
    if (!question || busy) return;

    const next: Message[] = [...messages, { role: "user", text: question }];
    setMessages(next);
    setText("");
    setProblem("");
    setBusy(true);
    setSuggestion(null);
    try {
      const response = await fetch("/api/ai/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next.slice(-11) }),
      });
      if (!response.ok) {
        setProblem((await response.json()).error);
        return;
      }
      let reply = "";
      for await (const part of readLines(response)) {
        if (part.type === "text") {
          reply += part.text;
          setMessages([...next, { role: "helper", text: reply }]);
        }
        if (part.type === "error") setProblem(part.text);
        if (part.type === "suggestion") setSuggestion(part.expense);
      }
    } catch {
      setProblem("The helper is not working right now. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto max-w-xl p-4">
      <h1 className="text-2xl font-bold">Ask the helper</h1>
      <div className="my-4 space-y-3" aria-live="polite">
        {messages.map((message, i) => (
          <p key={i} className={`whitespace-pre-wrap rounded-lg p-3 ${message.role === "user" ? "bg-emerald-100" : "bg-white"}`}>
            <strong>{message.role === "user" ? "You" : "Helper"}:</strong> {message.text}
          </p>
        ))}
      </div>
      {problem && <p role="alert" className="mb-3">{problem}</p>}
      {suggestion && (
        <ConfirmExpense expense={suggestion} onYes={() => save(suggestion)} onNo={() => setSuggestion(null)} />
      )}
      <form onSubmit={send} className="flex gap-2">
        <input
          className="flex-1 rounded-lg border border-gray-300 bg-white p-2"
          value={text}
          maxLength={1000}
          onChange={(e) => setText(e.target.value)}
          aria-label="Your question"
        />
        <button disabled={busy} className="rounded-lg bg-emerald-800 px-4 py-2 text-white">
          {busy ? "Thinking..." : "Ask"}
        </button>
      </form>
    </main>
  );
}
