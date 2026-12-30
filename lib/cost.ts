// US dollars for 1 million tokens. Check Google's price page before you rely on these numbers.
const PRICE = { input: 0.3, output: 2.5 };

export type Usage = {
  total_input_tokens?: number;
  total_output_tokens?: number;
  total_thought_tokens?: number;
};

export function costInDollars(usage: Usage) {
  const input = usage.total_input_tokens ?? 0;
  const output = (usage.total_output_tokens ?? 0) + (usage.total_thought_tokens ?? 0);
  return (input * PRICE.input + output * PRICE.output) / 1_000_000;
}
