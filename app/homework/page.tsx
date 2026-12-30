"use client";

import { useEffect, useState } from "react";

type Homework = { id: number; title: string; due_on: string };

export default function HomeworkPage() {
  const [list, setList] = useState<Homework[]>([]);
  const [title, setTitle] = useState("");
  const [dueOn, setDueOn] = useState("");
  const [message, setMessage] = useState("Loading...");

  useEffect(() => {
    async function load() {
      try {
        const response = await fetch("/api/homework");
        const data = await response.json();
        if (response.ok) setList(data.homework);
        setMessage(response.ok ? "" : data.error);
      } catch {
        setMessage("Could not load the list. Please refresh the page.");
      }
    }
    load();
  }, []);

  async function add(event: React.FormEvent) {
    event.preventDefault();
    setMessage("Saving...");
    try {
      const response = await fetch("/api/homework", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, due_on: dueOn }),
      });
      const data = await response.json();
      if (response.ok) {
        setList((old) => [...old, data.homework]);
        setTitle("");
      }
      setMessage(response.ok ? "" : data.error);
    } catch {
      setMessage("Could not save. Please try again.");
    }
  }

  return (
    <main className="mx-auto max-w-xl p-4">
      <h1 className="text-2xl font-bold">Homework</h1>
      <form onSubmit={add} className="mt-4 flex gap-2">
        <input className="flex-1 rounded-lg border bg-white p-2" value={title} onChange={(e) => setTitle(e.target.value)} aria-label="Title" />
        <input className="rounded-lg border bg-white p-2" type="date" value={dueOn} onChange={(e) => setDueOn(e.target.value)} aria-label="Due date" />
        <button className="rounded-lg bg-emerald-800 px-4 py-2 text-white">Save</button>
      </form>
      <p role="status" className="my-3">{message}</p>
      <ul className="space-y-2">
        {list.map((item) => (
          <li key={item.id} className="rounded-lg bg-white p-3">{item.title} - {item.due_on}</li>
        ))}
      </ul>
    </main>
  );
}
