"use client";

import { useState } from "react";

export default function AccountPage() {
  const [text, setText] = useState("");
  const [problem, setProblem] = useState("");

  async function remove(event: React.FormEvent) {
    event.preventDefault();
    try {
      const response = await fetch("/api/account", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirm: text }),
      });
      if (response.ok) window.location.href = "/login";
      else setProblem((await response.json()).error);
    } catch {
      setProblem("Could not delete the account. Please try again.");
    }
  }

  return (
    <main className="mx-auto max-w-xl p-4">
      <h1 className="text-2xl font-bold">Your account</h1>
      <h2 className="mt-4 font-bold">What we keep</h2>
      <p>Your email, your expenses, your notes, and a list of when you used the AI. What you ask the AI is sent to Google, and Google may keep it for a while.</p>
      <h2 className="mt-4 font-bold">Delete everything</h2>
      <form onSubmit={remove} className="mt-2 space-y-2">
        <label className="block">
          Type DELETE to remove your account and all your data. This cannot be undone.
          <input className="mt-1 w-full rounded-lg border bg-white p-2" value={text} onChange={(e) => setText(e.target.value)} />
        </label>
        {problem && <p role="alert" className="text-red-700">{problem}</p>}
        <button disabled={text !== "DELETE"} className="rounded-lg bg-red-700 px-4 py-2 text-white disabled:opacity-50">
          Delete my account
        </button>
      </form>
    </main>
  );
}
