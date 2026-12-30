import { getUser, pleaseLogIn } from "@/lib/auth";
import { newExpense } from "@/lib/expense-schema";

const COLUMNS = "id, title, amount, category, spent_on";

export async function GET() {
  const user = await getUser();
  if (!user) return pleaseLogIn();

  const { data, error } = await user.supabase
    .from("expenses")
    .select(COLUMNS)
    .eq("user_id", user.id)
    .order("id", { ascending: false })
    .limit(100);

  if (error) {
    console.error(error);
    return Response.json({ error: "Could not load your expenses." }, { status: 500 });
  }
  return Response.json({ expenses: data });
}

export async function POST(request: Request) {
  const user = await getUser();
  if (!user) return pleaseLogIn();

  const body = newExpense.safeParse(await request.json().catch(() => null));
  if (!body.success) {
    return Response.json({ error: "Please check the title and the amount." }, { status: 400 });
  }

  const { data, error } = await user.supabase
    .from("expenses")
    .insert({ ...body.data, user_id: user.id })
    .select(COLUMNS)
    .single();
  if (error) {
    console.error(error);
    return Response.json({ error: "Could not save. Please try again." }, { status: 500 });
  }
  return Response.json({ expense: data }, { status: 201 });
}
