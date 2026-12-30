"use client";

import { useState } from "react";
import { showMoney } from "@/lib/money";

export function TotalBox({ total }: { total: number }) {
  const [hidden, setHidden] = useState(false);

  return (
    <div className="my-4 flex items-center justify-between rounded-lg bg-emerald-800 p-4 text-white">
      <span>Total: {hidden ? "$****" : showMoney(total)}</span>
      <button className="rounded border border-white px-3 py-1" onClick={() => setHidden(!hidden)}>
        {hidden ? "Show" : "Hide"}
      </button>
    </div>
  );
}
