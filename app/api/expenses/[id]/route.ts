import { getUser, pleaseLogIn } from "@/lib/auth";

type Context = { params: Promise<{ id: string }> };

export async function DELETE(_request: Request, { params }: Context) {
  const user = await getUser();
  if (!user) return pleaseLogIn();

  const id = Number((await params).id);
  if (!Number.isInteger(id) || id < 1) {
    return Response.json({ error: "That expense does not exist." }, { status: 400 });
  }

  const { data, error } = await user.supabase
    .from("expenses")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id)
    .select("id");
  if (error) {
    console.error(error);
    return Response.json({ error: "Could not delete. Please try again." }, { status: 500 });
  }
  if (data.length === 0) {
    return Response.json({ error: "That expense does not exist." }, { status: 404 });
  }
  return Response.json({ deleted: id });
}
