import { ExpenseItem } from "@/components/ExpenseItem";
import { Header } from "@/components/Header";

export default function Home() {
  return (
    <main>
      <Header />
      <ul>
        <ExpenseItem title="Taxi" amount={25} />
        <ExpenseItem title="Lunch" amount={15} />
      </ul>
    </main>
  );
}