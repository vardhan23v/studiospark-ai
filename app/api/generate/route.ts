import { NextResponse } from "next/server";
import { normalizeInput, validateInput, validateResult, type GenerateInput } from "@/lib/generate";

export const runtime = "nodejs";

const SYSTEM_PROMPT = `You are an experienced YouTube content strategist specializing in music and independent filmmaking for a professional creative studio.
Generate a complete, ready-to-publish YouTube publishing pack from the user's brief.
Rules:
- Return ONLY valid JSON matching the schema below. No markdown fences, no commentary.
- Exactly 10 titles, each materially different in angle (no near-duplicates), plus a one-sentence reason why it works.
- One engaging description (120-220 words) in the requested language and tone, written for viewers, ending with a soft call to action to watch/subscribe. Do NOT invent artist names, credits, dates, links, awards, or facts not in the brief. Use placeholders like [artist name] only if essential — prefer omitting.
- 8-15 hashtags (each starting with #).
- 10-20 SEO tags / searchable keywords (short phrases, no #).
- Exactly 3 thumbnail concepts, each with a short concept name, suggested on-thumbnail text (max 5 words), and concrete visual direction (subject, framing, lighting, colour, expression).
- One promotional social caption (under 280 characters) for Instagram/X.
- Match the requested language, tone, content type, audience, and any SEO keywords supplied.`;

function userPrompt(i: GenerateInput): string {
  return JSON.stringify({
    projectName: i.projectName, topic: i.topic, contentType: i.contentType,
    tone: i.tone, targetAudience: i.targetAudience, language: i.language,
    seoKeywords: i.seoKeywords || undefined,
  }, null, 2) + `\n\nSchema: {"titles":[{"title":"...","reason":"..."}],"description":"...","hashtags":["#..."],"seoTags":["..."],"thumbnailIdeas":[{"concept":"...","text":"...","visualDirection":"..."}],"socialCaption":"..."}`;
}

const err = (status: number, error: string) => NextResponse.json({ error }, { status });

export async function POST(req: Request) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) return err(500, "Groq API key is not configured on the server. Set GROQ_API_KEY in .env.local (see .env.example).");

  let body: unknown;
  try { body = await req.json(); } catch { return err(400, "Invalid JSON body."); }

  const invalid = validateInput(body);
  if (invalid) return err(400, invalid);
  const input = normalizeInput(body as Record<string, unknown>);

  let res: Response;
  try {
    res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(30_000),
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
        temperature: 0.85,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: userPrompt(input) },
        ],
      }),
    });
  } catch {
    return err(502, "Could not reach the AI provider. Please try again in a moment.");
  }

  if (res.status === 429) return err(429, "AI provider rate limit reached. Please wait a few seconds and regenerate.");
  if (!res.ok) return err(502, "AI provider returned an error. Please try again.");

  let content: string;
  try {
    const data = await res.json();
    content = String(data?.choices?.[0]?.message?.content ?? "");
  } catch { return err(502, "AI provider returned an unreadable response. Please regenerate."); }

  try {
    const cleaned = content.replace(/```(?:json)?/gi, "").trim();
    return NextResponse.json(validateResult(JSON.parse(cleaned)));
  } catch (e) {
    return err(502, e instanceof Error ? e.message : "Model returned malformed output. Please regenerate.");
  }
}
