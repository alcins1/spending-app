import { aiProblem } from "@/lib/ai-log";
import { getUser, pleaseLogIn } from "@/lib/auth";
import { newExpense } from "@/lib/expense-schema";
import { readExpense } from "@/lib/read-expense";

const KINDS = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 3 * 1024 * 1024;

export async function POST(request: Request) {
  const user = await getUser();
  if (!user) return pleaseLogIn();

  const form = await request.formData().catch(() => null);
  const photo = form?.get("photo");
  if (!(photo instanceof File) || !KINDS.includes(photo.type) || photo.size > MAX_BYTES) {
    return Response.json({ error: "Please choose a JPG, PNG or WebP photo under 3 MB." }, { status: 400 });
  }

  try {
    const data = Buffer.from(await photo.arrayBuffer()).toString("base64");
    const expense = newExpense.safeParse(
      await readExpense(user.id, [{ type: "image", data, mime_type: photo.type }]),
    );
    if (!expense.success) {
      return Response.json({ error: "I could not read a total in this photo." }, { status: 422 });
    }
    return Response.json({ expense: expense.data });
  } catch (error) {
    return aiProblem(error);
  }
}
