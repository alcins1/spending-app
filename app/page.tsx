import { ExpenseBook } from "@/components/ExpenseBook";
import { Header } from "@/components/Header";

export default function Home() {
  return (
    <main className="mx-auto max-w-xl p-4">
      <Header />
      <ExpenseBook />
    </main>
  );
}
