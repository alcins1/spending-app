"use client";

import { useEffect, useState } from "react";
import { AskNotes } from "@/components/AskNotes";

type Note = { id: number; content: string };

export default function NotesPage() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [text, setText] = useState("");
  const [message, setMessage] = useState("Loading your notes...");

  useEffect(() => {
    async function load() {
      try {
        const response = await fetch("/api/notes");
        const data = await response.json();
        if (response.ok) setNotes(data.notes);
        setMessage(response.ok ? "" : data.error);
      } catch {
        setMessage("Could not load your notes. Please refresh the page.");
      }
    }
    load();
  }, []);

  async function add(event: React.FormEvent) {
    event.preventDefault();
    if (!text.trim()) return;
    setMessage("Saving...");
    try {
      const response = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: text }),
      });
      const data = await response.json();
      if (response.ok) {
        setNotes((old) => [data.note, ...old]);
        setText("");
      }
      setMessage(response.ok ? "" : data.error);
    } catch {
      setMessage("Could not save. Please try again.");
    }
  }

  async function remove(id: number) {
    try {
      const response = await fetch(`/api/notes/${id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Delete failed");
      setNotes((old) => old.filter((note) => note.id !== id));
    } catch {
      setMessage("Could not delete. Please try again.");
    }
  }

  return (
    <main className="mx-auto max-w-xl p-4">
      <h1 className="text-2xl font-bold">My money notes</h1>
      <form onSubmit={add} className="mt-4 space-y-2">
        <textarea
          className="w-full rounded-lg border border-gray-300 bg-white p-2"
          value={text}
          maxLength={1000}
          onChange={(e) => setText(e.target.value)}
          placeholder="The electricity bill is due before the 10th of every month"
          aria-label="New note"
        />
        <button className="rounded-lg bg-emerald-800 px-4 py-2 text-white">Save note</button>
      </form>
      <p role="status" className="my-3">{message}</p>
      <ul className="space-y-2">
        {notes.map((note) => (
          <li key={note.id} className="flex justify-between gap-3 rounded-lg bg-white p-3">
            <span>{note.content}</span>
            <button className="text-red-700 underline" onClick={() => remove(note.id)}>Delete</button>
          </li>
        ))}
      </ul>
      <AskNotes />
    </main>
  );
}
