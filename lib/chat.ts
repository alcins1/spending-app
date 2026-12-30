import "server-only";
import { getAI, MODEL } from "./ai";
import { startAI } from "./ai-log";
import { helperPrompt } from "./prompts";
import { readSuggestion, runTool, tools, type User } from "./tools";

export type ChatMessage = { role: "user" | "helper"; text: string };

const MAX_ROUNDS = 4;

// The model forgets everything, so we send the old messages again each time.
export function toSteps(messages: ChatMessage[]) {
  return messages.map((message) => ({
    type: message.role === "user" ? ("user_input" as const) : ("model_output" as const),
    content: [{ type: "text" as const, text: message.text }],
  }));
}

function readArguments(json: string): unknown {
  try {
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export async function* answerChat(user: User, messages: ChatMessage[]) {
  // First we send the chat. In later rounds we send the answers of the tools.
  let input: any = toSteps(messages);
  let previous: string | undefined;

  for (let round = 0; round < MAX_ROUNDS; round++) {
    const finish = await startAI(user.id, "chat");
    const stream = await getAI().interactions.create(
      {
        model: MODEL,
        system_instruction: helperPrompt(),
        tools,
        input,
        previous_interaction_id: previous,
        stream: true,
        generation_config: { max_output_tokens: 1000 },
      },
      { timeout: 30_000, maxRetries: 1 },
    );

    const calls = new Map<number, { id: string; name: string; args: unknown; json: string }>();
    for await (const event of stream) {
      if (event.event_type === "error") throw new Error(event.error?.message ?? "The AI stopped");
      if (event.event_type === "step.start" && event.step.type === "function_call") {
        calls.set(event.index, { id: event.step.id, name: event.step.name, args: event.step.arguments, json: "" });
      }
      if (event.event_type === "step.delta" && event.delta.type === "text") {
        yield { type: "text" as const, text: event.delta.text };
      }
      if (event.event_type === "step.delta" && event.delta.type === "arguments_delta") {
        const call = calls.get(event.index);
        if (call) call.json += event.delta.arguments ?? "";
      }
      if (event.event_type === "interaction.completed") {
        previous = event.interaction.id;
        await finish(event.interaction.usage);
      }
    }
    if (calls.size === 0) return;

    input = [];
    for (const call of calls.values()) {
      const args = call.json ? readArguments(call.json) : call.args;
      const suggestion = readSuggestion(call.name, args);
      if (suggestion) yield { type: "suggestion" as const, expense: suggestion };
      const result = suggestion
        ? { status: "Shown to the user with Yes and No buttons. Nothing is saved yet." }
        : await runTool(user, call.name, args);
      input.push({ type: "function_result", name: call.name, call_id: call.id, result: JSON.stringify(result) });
    }
  }
  throw new Error("The helper used too many rounds");
}
