import OpenAI from "openai";

let _openai: OpenAI | null = null;

function getClient(): OpenAI {
  if (!_openai) {
    _openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }
  return _openai;
}

export async function getEmbedding(text: string): Promise<number[]> {
  const response = await getClient().embeddings.create({
    model: "text-embedding-3-small",
    input: text,
    dimensions: 1536,
  });
  return response.data[0].embedding;
}

export async function getEmbeddings(texts: string[]): Promise<number[][]> {
  const response = await getClient().embeddings.create({
    model: "text-embedding-3-small",
    input: texts,
    dimensions: 1536,
  });
  return response.data.map((d) => d.embedding);
}

export async function generateCompletion(
  systemPrompt: string,
  userPrompt: string,
  options?: {
    model?: string;
    temperature?: number;
    maxTokens?: number;
    jsonMode?: boolean;
  }
): Promise<string> {
  const response = await getClient().chat.completions.create({
    model: options?.model ?? "gpt-4o-mini",
    temperature: options?.temperature ?? 0.7,
    max_tokens: options?.maxTokens ?? 2000,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    response_format: options?.jsonMode ? { type: "json_object" } : undefined,
  });

  return response.choices[0]?.message?.content ?? "";
}

export async function generateStructuredCompletion<T>(
  systemPrompt: string,
  userPrompt: string,
  options?: {
    model?: string;
    temperature?: number;
  }
): Promise<T> {
  const content = await generateCompletion(systemPrompt, userPrompt, {
    ...options,
    jsonMode: true,
  });

  try {
    return JSON.parse(content) as T;
  } catch {
    throw new Error(`Failed to parse structured output: ${content.slice(0, 100)}`);
  }
}

export type AIModel = "gpt-4o" | "gpt-4o-mini" | "gpt-4.1" | "gpt-4.1-mini" | "gpt-4.1-nano";

export const MODEL_TIERS = {
  cheap: "gpt-4o-mini" as AIModel,
  standard: "gpt-4o" as AIModel,
  premium: "gpt-4.1" as AIModel,
};
