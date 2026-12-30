import { z } from "zod";
import { aiMessage } from "@/lib/ai-log";
import { getUser, pleaseLogIn } from "@/lib/auth";
import { answerChat } from "@/lib/chat";

const chat = z.object({
  messages: z
    .array(z.object({ role: z.enum(["user", "helper"]), text: z.string().min(1).max(20000) }))
    .min(1)
    .max(11)
    .refine((list) => list[list.length - 1].role === "user"),
});

export async function POST(request: Request) {
  const user = await getUser();
  if (!user) return pleaseLogIn();

  const body = chat.safeParse(await request.json().catch(() => null));
  if (!body.success) return Response.json({ error: "Please write a question." }, { status: 400 });

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      // One small JSON message on every line.
      const send = (part: unknown) => controller.enqueue(encoder.encode(JSON.stringify(part) + "\n"));
      try {
        for await (const part of answerChat(user, body.data.messages)) send(part);
      } catch (error) {
        send({ type: "error", text: aiMessage(error) });
      } finally {
        controller.close();
      }
    },
  });
  return new Response(stream, { headers: { "Content-Type": "application/x-ndjson; charset=utf-8" } });
}
