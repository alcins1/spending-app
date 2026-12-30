"use client";

import { useState } from "react";

type Answer = { answer: string; sources: { id: number; content: string }[] };

export function AskNotes() {
  const [text, setText] = useState("");
  const [result, setResult] = useState<Answer | null>(null);
  const [message, setMessage] = useState("");

  async function ask(event: React.FormEvent) {
    event.preventDefault();
    if (!text.trim()) return;
    setResult(null);
    setMessage("Looking in your notes...");
    try {
      const response = await fetch("/api/ai/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = await response.json();
      if (response.ok) setResult(data);
      setMessage(response.ok ? "" : data.error);
    } catch {
      setMessage("The helper is not working right now. Please try again.");
    }
  }

  return (
    <section className="mt-8">
      <h2 className="text-xl font-bold">Ask your notes</h2>
      <form onSubmit={ask} className="mt-2 flex gap-2">
        <input
          className="flex-1 rounded-lg border border-gray-300 bg-white p-2"
          value={text}
          maxLength={300}
          onChange={(e) => setText(e.target.value)}
          aria-label="Question about your notes"
        />
        <button className="rounded-lg bg-emerald-800 px-4 py-2 text-white">Ask</button>
      </form>
      {message && <p role="status" className="mt-2">{message}</p>}
      {result && (
        <div className="mt-3 rounded-lg bg-white p-3">
          <p>{result.answer}</p>
          {result.sources.map((source) => (
            <p key={source.id} className="mt-2 border-l-4 border-emerald-800 pl-2 text-sm">From your note: {source.content}</p>
          ))}
        </div>
      )}
    </section>
  );
}
