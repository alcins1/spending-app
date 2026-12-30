import "server-only";
import { getAI } from "./ai";
import { startAI } from "./ai-log";

const SIZE = 768;

// Turns text into 768 numbers. Texts with a similar meaning get similar numbers.
async function embed(userId: string, text: string) {
  const finish = await startAI(userId, "embed");
  const response = await getAI().models.embedContent({
    model: "gemini-embedding-2",
    contents: text,
    config: { outputDimensionality: SIZE, httpOptions: { timeout: 20_000 } },
  });
  const values = response.embeddings?.[0]?.values;
  if (values?.length !== SIZE) throw new Error("The embedding is missing");
  await finish();
  return JSON.stringify(values);
}

export const embedNote = (userId: string, text: string) => embed(userId, `title: none | text: ${text}`);

export const embedQuestion = (userId: string, text: string) =>
  embed(userId, `task: search result | query: ${text}`);
