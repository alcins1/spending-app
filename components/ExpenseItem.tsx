import { showMoney } from "@/lib/money";

type Props = {
  title: string;
  amount: number;
  onDelete: () => void;
};

export function ExpenseItem({ title, amount, onDelete }: Props) {
  return (
    <li className="flex items-center justify-between gap-3 rounded-lg bg-white p-3">
      <span>{title}</span>
      <span className="flex items-center gap-3">
        <strong>{showMoney(amount)}</strong>
        <button className="text-red-700 underline" onClick={onDelete}>
          Delete
        </button>
      </span>
    </li>
  );
}
