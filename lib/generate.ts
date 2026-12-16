// Shared types + validation for the generate endpoint. Pure & erasable-types only
// (no enums / parameter properties) so scripts/self-check.mjs can import it via
// Node type-stripping without a build step.
export const CONTENT_TYPES = [
  "Music Video",
  "Official Audio",
  "Lyric Video",
  "Short Film",
  "Film Trailer",
  "Behind the Scenes",
] as const;
export const TONES = ["Cinematic", "Emotional", "Professional", "Engaging", "Mysterious", "Viral"] as const;

export interface GenerateInput {
  projectName: string;
  topic: string;
  contentType: string;
  tone: string;
  targetAudience: string;
  language: string;
  seoKeywords: string;
}

export interface TitleIdea { title: string; reason: string }
export interface ThumbnailIdea { concept: string; text: string; visualDirection: string }
export interface GenerateResult {
  titles: TitleIdea[];
  description: string;
  hashtags: string[];
  seoTags: string[];
  thumbnailIdeas: ThumbnailIdea[];
  socialCaption: string;
}

const LIMITS: Record<keyof GenerateInput, number> = {
  projectName: 120, topic: 600, contentType: 40, tone: 40,
  targetAudience: 120, language: 60, seoKeywords: 300,
};

/** Returns an error message, or null when the request is usable. */
export function validateInput(raw: unknown): string | null {
  if (!raw || typeof raw !== "object") return "Request body must be a JSON object.";
  const v = raw as Record<string, unknown>;
  for (const key of Object.keys(LIMITS) as (keyof GenerateInput)[]) {
    const val = v[key];
    if (val !== undefined && typeof val !== "string") return `\`${key}\` must be a string.`;
    if (typeof val === "string" && val.length > LIMITS[key])
      return `\`${key}\` is too long (max ${LIMITS[key]} characters).`;
  }
  if (!String(v.projectName ?? "").trim()) return "Project name is required.";
  if (String(v.topic ?? "").trim().length < 3) return "Topic / creative concept needs at least 3 characters.";
  const ct = String(v.contentType ?? CONTENT_TYPES[0]);
  if (!(CONTENT_TYPES as readonly string[]).includes(ct)) return "Invalid content type.";
  const tone = String(v.tone ?? TONES[0]);
  if (!(TONES as readonly string[]).includes(tone)) return "Invalid tone.";
  return null;
}

export function normalizeInput(raw: Record<string, unknown>): GenerateInput {
  const s = (k: keyof GenerateInput, d = "") =>
    typeof raw[k] === "string" && (raw[k] as string).trim() ? (raw[k] as string).trim() : d;
  return {
    projectName: s("projectName"),
    topic: s("topic"),
    contentType: s("contentType", CONTENT_TYPES[0]),
    tone: s("tone", TONES[0]),
    targetAudience: s("targetAudience", "General viewers"),
    language: s("language", "English"),
    seoKeywords: s("seoKeywords"),
  };
}

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

/** Validate/coerce model JSON. Throws Error with a user-safe message when incomplete. */
export function validateResult(raw: unknown): GenerateResult {
  if (!raw || typeof raw !== "object") throw new Error("Model returned malformed output. Please try again.");
  const r = raw as Record<string, any>;

  const seen = new Set<string>();
  const titles: TitleIdea[] = [];
  for (const t of Array.isArray(r.titles) ? r.titles : []) {
    const title = str(t?.title), reason = str(t?.reason);
    const key = title.toLowerCase();
    if (title && reason && !seen.has(key)) { seen.add(key); titles.push({ title, reason }); }
  }
  const thumbnailIdeas: ThumbnailIdea[] = (Array.isArray(r.thumbnailIdeas) ? r.thumbnailIdeas : [])
    .map((t: any) => ({ concept: str(t?.concept), text: str(t?.text), visualDirection: str(t?.visualDirection) }))
    .filter((t: ThumbnailIdea) => t.concept && t.text && t.visualDirection)
    .slice(0, 3);

  const hashtags = (Array.isArray(r.hashtags) ? r.hashtags : [])
    .map((h: unknown) => { const s = str(h).replace(/\s+/g, ""); return s ? (s.startsWith("#") ? s : `#${s}`) : ""; })
    .filter(Boolean).slice(0, 20);
  const seoTags = (Array.isArray(r.seoTags) ? r.seoTags : []).map(str).filter(Boolean).slice(0, 30);

  if (titles.length < 10) throw new Error("Model returned fewer than 10 usable titles. Please regenerate.");
  if (thumbnailIdeas.length < 3) throw new Error("Model returned fewer than 3 thumbnail concepts. Please regenerate.");
  if (!str(r.description) || !str(r.socialCaption)) throw new Error("Model returned an incomplete result. Please regenerate.");

  return {
    titles: titles.slice(0, 10),
    description: str(r.description),
    hashtags: hashtags.length ? hashtags : ["#StudioSparkAI"],
    seoTags,
    thumbnailIdeas,
    socialCaption: str(r.socialCaption),
  };
}
