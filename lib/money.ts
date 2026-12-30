export function showMoney(amount: number) {
  return `$${amount.toLocaleString("en-US")}`;
}

export function addUp(expenses: { amount: number }[]) {
  let total = 0;
  for (const expense of expenses) {
    total = total + expense.amount;
  }
  return total;
}
