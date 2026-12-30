"use client";

import { useState } from "react";
import { ConfirmExpense } from "./ConfirmExpense";
import type { NewExpense } from "./ExpenseForm";

export function ReceiptPhoto({ onAdd }: { onAdd: (expense: NewExpense) => void }) {
  const [found, setFound] = useState<NewExpense | null>(null);
  const [message, setMessage] = useState("");

  async function read(event: React.ChangeEvent<HTMLInputElement>) {
    const photo = event.target.files?.[0];
    event.target.value = "";
    if (!photo) return;

    setFound(null);
    setMessage("Reading your receipt...");
    const form = new FormData();
    form.append("photo", photo);
    try {
      const response = await fetch("/api/ai/receipt", { method: "POST", body: form });
      const data = await response.json();
      if (response.ok) setFound(data.expense);
      setMessage(response.ok ? "" : data.error);
    } catch {
      setMessage("The photo could not be read. Please use the form.");
    }
  }

  return (
    <section className="mb-6">
      <label className="block">
        Or add a photo of a receipt
        <input type="file" accept="image/jpeg,image/png,image/webp" onChange={read} className="mt-1 block w-full" />
      </label>
      {message && <p role="status" className="mt-2">{message}</p>}
      {found && (
        <ConfirmExpense
          expense={found}
          onYes={() => {
            onAdd(found);
            setFound(null);
          }}
          onNo={() => setFound(null)}
        />
      )}
    </section>
  );
}
