type Props = {
  loading: boolean;
  problem: string;
  count: number;
};

export function ListStatus({ loading, problem, count }: Props) {
  if (loading) return <p role="status">Loading your expenses...</p>;
  if (problem) return <p role="alert" className="text-red-700">{problem}</p>;
  if (count === 0) return <p className="text-gray-600">No expenses yet. Add your first one above.</p>;
  return null;
}
