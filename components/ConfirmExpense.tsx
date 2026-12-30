import { showMoney } from "@/lib/money";
import type { NewExpense } from "./ExpenseForm";

type Props = {
  expense: NewExpense;
  onYes: () => void;
  onNo: () => void;
};

export function ConfirmExpense({ expense, onYes, onNo }: Props) {
  return (
    <div className="my-3 rounded-lg border-2 border-amber-400 bg-white p-3">
      <p>
        Save <strong>{expense.title}</strong> for <strong>{showMoney(expense.amount)}</strong> ({expense.category})?
      </p>
      <div className="mt-2 flex gap-2">
        <button type="button" onClick={onYes} className="rounded-lg bg-emerald-800 px-4 py-2 text-white">Yes, save</button>
        <button type="button" onClick={onNo} className="rounded-lg border px-4 py-2">No</button>
      </div>
    </div>
  );
}
