"use client";

import { useRef, useState } from "react";
import {
  AlertCircle, Check, Copy, Film, Hash, Image as ImageIcon, Lightbulb, Loader2,
  MessageSquareText, RefreshCw, Sparkles, Tag, AlignLeft, X,
} from "lucide-react";
import { CONTENT_TYPES, TONES, type GenerateInput, type GenerateResult } from "@/lib/generate";

const DEFAULTS: GenerateInput = {
  projectName: "", topic: "", contentType: CONTENT_TYPES[0], tone: TONES[0],
  targetAudience: "Music and film lovers aged 18–34", language: "English", seoKeywords: "",
};
const LANGUAGES = ["English", "Hindi", "Hinglish", "Spanish", "French", "Portuguese", "Japanese", "Korean"];
const TABS = [
  { id: "titles", label: "Titles", icon: Lightbulb },
  { id: "description", label: "Description", icon: AlignLeft },
  { id: "hashtags", label: "Hashtags", icon: Hash },
  { id: "seo", label: "SEO Tags", icon: Tag },
  { id: "thumbnails", label: "Thumbnails", icon: ImageIcon },
  { id: "social", label: "Social Caption", icon: MessageSquareText },
] as const;
type TabId = (typeof TABS)[number]["id"];
type Status = "idle" | "loading" | "success" | "error";

async function copyText(text: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(text); return true; }
  catch {
    const ta = document.createElement("textarea");
    ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch { /* noop */ }
    ta.remove(); return ok;
  }
}

function fullPack(r: GenerateResult, f: GenerateInput): string {
  return [
    `${f.projectName} — ${f.contentType}`, "",
    "TITLES", ...r.titles.map((t, i) => `${i + 1}. ${t.title}\n   ${t.reason}`), "",
    "DESCRIPTION", r.description, "",
    "HASHTAGS", r.hashtags.join(" "), "",
    "SEO TAGS", r.seoTags.join(", "), "",
    "THUMBNAIL CONCEPTS",
    ...r.thumbnailIdeas.map((t, i) => `${i + 1}. ${t.concept}\n   Text: ${t.text}\n   ${t.visualDirection}`), "",
    "SOCIAL CAPTION", r.socialCaption,
  ].join("\n");
}

export default function Home() {
  const [form, setForm] = useState<GenerateInput>(DEFAULTS);
  const [errors, setErrors] = useState<Partial<Record<keyof GenerateInput, string>>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [result, setResult] = useState<GenerateResult | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [tab, setTab] = useState<TabId>("titles");
  const [selected, setSelected] = useState<number | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const set = (k: keyof GenerateInput) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((er) => ({ ...er, [k]: undefined }));
  };

  function showToast(msg: string) {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }

  async function doCopy(key: string, text: string, label = "Copied to clipboard") {
    if (await copyText(text)) { setCopied(key); showToast(label); setTimeout(() => setCopied(null), 1800); }
    else showToast("Copy failed — select the text and copy manually.");
  }

  function validateClient(): boolean {
    const er: typeof errors = {};
    if (!form.projectName.trim()) er.projectName = "Project name is required.";
    if (form.topic.trim().length < 3) er.topic = "Describe the concept in at least a few words (3+ characters).";
    setErrors(er);
    if (Object.keys(er).length) {
      const first = er.projectName ? "projectName" : "topic";
      document.getElementById(first)?.focus();
    }
    return !Object.keys(er).length;
  }

  async function generate(e?: React.FormEvent) {
    e?.preventDefault();
    if (status === "loading" || !validateClient()) return;
    setStatus("loading"); setErrorMsg(""); setSelected(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || "Generation failed. Please try again.");
      setResult(data as GenerateResult); setStatus("success"); setTab("titles"); showToast("Publishing pack generated");
    } catch (err) {
      setStatus("error");
      setErrorMsg(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    }
  }

  function onTabKey(e: React.KeyboardEvent, idx: number) {
    let next: number | null = null;
    if (e.key === "ArrowRight") next = (idx + 1) % TABS.length;
    if (e.key === "ArrowLeft") next = (idx - 1 + TABS.length) % TABS.length;
    if (next !== null) { e.preventDefault(); setTab(TABS[next].id); tabRefs.current[next]?.focus(); }
  }

  const loading = status === "loading";
  const errText = (k: keyof GenerateInput) =>
    errors[k] ? <p id={`${k}-err`} className="mt-1 text-sm text-danger" role="alert">{errors[k]}</p> : null;

  const CopyBtn = ({ k, text, label }: { k: string; text: string; label?: string }) => (
    <button type="button" onClick={() => doCopy(k, text)} aria-label={label ?? "Copy"}
      className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-[10px] border border-border bg-muted px-3 text-sm font-medium text-foreground transition hover:border-primary hover:text-primary">
      {copied === k ? <Check className="h-4 w-4 text-success" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
      <span className="hidden sm:inline">{copied === k ? "Copied" : "Copy"}</span>
    </button>
  );

  return (
    <div className="min-h-screen">
      <header className="border-b border-border">
        <div className="mx-auto flex w-full max-w-[1440px] items-center gap-3 px-4 py-4 sm:px-6 lg:px-10">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-primary text-primary-foreground" aria-hidden>
            <Sparkles className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="whitespace-nowrap font-heading text-lg leading-tight sm:text-xl">StudioSpark <span className="text-primary">AI</span></p>
            <p className="hidden text-xs uppercase tracking-[0.18em] text-muted-foreground sm:block">The Moon Devs · Content Studio</p>
          </div>
          <nav aria-label="Primary" className="ml-auto flex items-center gap-1 sm:gap-2">
            <a href="#workspace" className="inline-flex min-h-11 items-center rounded-[10px] px-2 text-sm font-medium text-muted-foreground transition hover:text-primary sm:px-3">Workspace</a>
            <a href="#results" className="inline-flex min-h-11 items-center rounded-[10px] px-2 text-sm font-medium text-muted-foreground transition hover:text-primary sm:px-3">Results</a>
            <span className="ml-1 hidden items-center gap-2 rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground lg:inline-flex">
              <Film className="h-3.5 w-3.5 text-primary" aria-hidden /> Music &amp; Film Publishing Pack
            </span>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
        {/* ---- Masthead ---- */}
        <section aria-labelledby="form-heading" className="border-b border-border pb-6">
          <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
            <h1 id="form-heading" className="text-balance font-heading text-4xl leading-[1.02] tracking-[-0.02em] sm:text-5xl lg:text-[3.4rem]">
              Turn creative ideas into <em className="text-primary">YouTube-ready</em> content.
            </h1>
            <div>
              <p className="leading-relaxed text-muted-foreground">
                For musicians, filmmakers, and independent studios. One brief in — a complete publishing
                pack out: titles, description, tags, thumbnail concepts, and a social caption.
              </p>
              <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-border pt-4">
                {[["Titles", "10"], ["Thumbnail concepts", "3"], ["Description", "1"], ["Social caption", "1"]].map(([k, v]) => (
                  <div key={k}>
                    <dt className="min-h-8 text-xs uppercase leading-4 tracking-[0.14em] text-muted-foreground">{k}</dt>
                    <dd className="font-heading text-2xl text-primary">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <div className="mt-6 grid gap-5 md:grid-cols-[320px_minmax(0,1fr)] lg:mt-8 lg:grid-cols-[380px_minmax(0,1fr)] lg:gap-8">
        {/* ---- Form ---- */}
        <section id="workspace" aria-labelledby="brief-heading" className="scroll-mt-6 md:sticky md:top-6 md:self-start">
          <form onSubmit={generate} noValidate className="space-y-5 rounded-[14px] border border-border bg-surface p-5 sm:p-6">
            <div>
              <h2 id="brief-heading" className="font-heading text-2xl">Production brief</h2>
              <p className="mt-1 text-sm text-muted-foreground">Everything your publishing pack is built from.</p>
            </div>
            <div>
              <label htmlFor="projectName" className="mb-1.5 block text-sm font-semibold">Project / song / film name <span className="text-primary">*</span></label>
              <input id="projectName" className="field" value={form.projectName} onChange={set("projectName")}
                placeholder="e.g. Midnight Monsoon" maxLength={120} aria-invalid={!!errors.projectName}
                aria-describedby={errors.projectName ? "projectName-err" : undefined} />
              {errText("projectName")}
            </div>
            <div>
              <label htmlFor="topic" className="mb-1.5 block text-sm font-semibold">Topic or creative concept <span className="text-primary">*</span></label>
              <textarea id="topic" className="field" value={form.topic} onChange={set("topic")}
                placeholder="A lo-fi indie track about driving home through rain after a long tour — nostalgic, one-take music video at dusk…"
                maxLength={600} aria-invalid={!!errors.topic} aria-describedby={errors.topic ? "topic-err" : "topic-hint"} />
              <p id="topic-hint" className="mt-1 text-xs text-muted-foreground">{form.topic.length}/600 — mood, story, and hook help most.</p>
              {errText("topic")}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="contentType" className="mb-1.5 block text-sm font-semibold">Content type</label>
                <select id="contentType" className="field" value={form.contentType} onChange={set("contentType")}>
                  {CONTENT_TYPES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="tone" className="mb-1.5 block text-sm font-semibold">Tone</label>
                <select id="tone" className="field" value={form.tone} onChange={set("tone")}>
                  {TONES.map((t) => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="targetAudience" className="mb-1.5 block text-sm font-semibold">Target audience</label>
                <input id="targetAudience" className="field" value={form.targetAudience} onChange={set("targetAudience")} maxLength={120} />
              </div>
              <div>
                <label htmlFor="language" className="mb-1.5 block text-sm font-semibold">Language</label>
                <select id="language" className="field" value={form.language} onChange={set("language")}>
                  {LANGUAGES.map((l) => <option key={l}>{l}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="seoKeywords" className="mb-1.5 block text-sm font-semibold">SEO keywords <span className="font-normal text-muted-foreground">(optional)</span></label>
              <input id="seoKeywords" className="field" value={form.seoKeywords} onChange={set("seoKeywords")}
                placeholder="indie pop, monsoon, night drive — comma separated" maxLength={300} />
            </div>
            <button type="submit" disabled={loading}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[14px] bg-primary px-6 text-base font-bold text-primary-foreground transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60">
              {loading ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> : <Sparkles className="h-5 w-5" aria-hidden />}
              {loading ? "Generating your pack…" : "Generate Ideas"}
            </button>
            <p className="text-center text-xs text-muted-foreground">Powered by Groq · Your key stays on the server</p>
          </form>
        </section>

        {/* ---- Results ---- */}
        <section id="results" aria-labelledby="results-heading" aria-busy={loading} className="min-w-0 scroll-mt-6">
          <div className="mb-4 flex flex-wrap items-center gap-3 lg:pt-6">
            <h2 id="results-heading" className="font-heading text-2xl">Publishing pack</h2>
            {result && !loading && (
              <>
                <span className="text-sm text-muted-foreground">{result.titles.length} titles · {result.thumbnailIdeas.length} thumbnails</span>
                <div className="ml-auto flex gap-2">
                  <button type="button" onClick={() => doCopy("all", fullPack(result, form), "Full pack copied")}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-[10px] border border-border bg-surface px-3 text-sm font-medium transition hover:border-primary hover:text-primary">
                    <Copy className="h-4 w-4" aria-hidden /> Copy all
                  </button>
                  <button type="button" onClick={() => generate()} disabled={loading}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-[10px] bg-primary px-3 text-sm font-bold text-primary-foreground transition hover:brightness-110 disabled:opacity-60">
                    <RefreshCw className="h-4 w-4" aria-hidden /> Regenerate
                  </button>
                </div>
              </>
            )}
          </div>

          {status === "error" && (
            <div role="alert" className="rise mb-4 flex items-start gap-3 rounded-[14px] border border-danger/50 bg-surface p-4">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-danger" aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="font-semibold">Generation failed</p>
                <p className="mt-0.5 text-sm text-muted-foreground">{errorMsg}</p>
              </div>
              <button type="button" onClick={() => generate()} className="inline-flex min-h-11 items-center gap-1.5 rounded-[10px] border border-border px-3 text-sm font-medium hover:border-primary hover:text-primary">
                <RefreshCw className="h-4 w-4" aria-hidden /> Retry
              </button>
            </div>
          )}

          {loading ? (
            <div className="space-y-3" aria-label="Generating ideas">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse rounded-[14px] border border-border bg-surface p-5">
                  <div className="h-4 w-2/3 rounded bg-muted" /><div className="mt-3 h-3 w-1/2 rounded bg-muted" />
                </div>
              ))}
              <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin text-primary" aria-hidden /> Writing 10 titles, description, tags and thumbnails…</p>
            </div>
          ) : !result ? (
            <div className="rise rounded-[14px] border border-border bg-surface px-6 py-10 sm:px-8 lg:min-h-[560px]">
              <div className="max-w-xl">
                <Sparkles className="h-8 w-8 text-primary" aria-hidden />
                <p className="mt-4 font-heading text-2xl">Your publishing pack will appear here</p>
                <p className="mt-2 leading-relaxed text-muted-foreground">
                  Complete the production brief and hit <strong className="text-foreground">Generate Ideas</strong>.
                  Every generation returns the full pack, ready to copy into YouTube Studio:
                </p>
              </div>
              <ul className="mt-8 grid max-w-2xl gap-3 sm:grid-cols-2">
                {[
                  [Lightbulb, "10 titles", "Each with a reason it works — select your favourite"],
                  [AlignLeft, "Description", "A complete, viewer-ready YouTube description"],
                  [Hash, "Hashtags & SEO tags", "Discoverable keywords for search and browse"],
                  [ImageIcon, "3 thumbnail concepts", "On-thumbnail text plus visual direction"],
                  [MessageSquareText, "Social caption", "One promo line for Instagram and X"],
                ].map(([Icon, title, body]: any) => (
                  <li key={title} className="flex items-start gap-3 rounded-[10px] border border-border bg-background/50 p-4">
                    <Icon className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden />
                    <span><strong className="block text-[15px]">{title}</strong>
                      <span className="mt-0.5 block text-sm leading-snug text-muted-foreground">{body}</span></span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="rise">
              <div role="tablist" aria-label="Publishing pack sections" className="flex gap-1 overflow-x-auto rounded-[14px] border border-border bg-surface p-1">
                {TABS.map((t, i) => {
                  const Icon = t.icon, active = tab === t.id;
                  return (
                    <button key={t.id} role="tab" id={`tab-${t.id}`} aria-selected={active} aria-controls={`panel-${t.id}`}
                      tabIndex={active ? 0 : -1} ref={(el) => { tabRefs.current[i] = el; }}
                      onClick={() => setTab(t.id)} onKeyDown={(e) => onTabKey(e, i)}
                      className={`inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-[10px] px-3 text-sm font-medium transition ${active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>
                      <Icon className="h-4 w-4" aria-hidden />{t.label}
                    </button>
                  );
                })}
              </div>

              <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} className="mt-4">
                {tab === "titles" && (
                  <ol className="space-y-3">
                    {result.titles.map((t, i) => (
                      <li key={i}>
                        <article className={`flex items-start gap-3 rounded-[14px] border bg-surface p-4 transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_28px_-12px_rgba(0,0,0,0.7)] ${selected === i ? "border-primary" : "border-border hover:border-primary/60"}`}>
                          <button type="button" onClick={() => setSelected(selected === i ? null : i)}
                            aria-pressed={selected === i} aria-label={`Select title ${i + 1}: ${t.title}`}
                            className="min-h-11 min-w-11 shrink-0 rounded-full border border-border font-heading text-sm transition hover:border-primary">
                            {selected === i ? <Check className="m-auto h-4 w-4 text-primary" aria-hidden /> : i + 1}
                          </button>
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold leading-snug">{t.title}</p>
                            <p className="mt-1 text-sm text-muted-foreground">{t.reason}</p>
                            {selected === i && <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-primary">Selected</p>}
                          </div>
                          <CopyBtn k={`title-${i}`} text={t.title} label={`Copy title ${i + 1}`} />
                        </article>
                      </li>
                    ))}
                  </ol>
                )}

                {tab === "description" && (
                  <article className="rounded-[14px] border border-border bg-surface p-5">
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <p className="text-sm text-muted-foreground">{result.description.length} characters</p>
                      <CopyBtn k="desc" text={result.description} label="Copy description" />
                    </div>
                    <p className="whitespace-pre-wrap rounded-[10px] border border-border bg-background/60 p-4 leading-relaxed">{result.description}</p>
                  </article>
                )}

                {tab === "hashtags" && (
                  <article className="rounded-[14px] border border-border bg-surface p-5">
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <p className="text-sm text-muted-foreground">{result.hashtags.length} hashtags</p>
                      <CopyBtn k="tags-all" text={result.hashtags.join(" ")} label="Copy all hashtags" />
                    </div>
                    <ul className="flex flex-wrap gap-2">
                      {result.hashtags.map((h) => (
                        <li key={h}><button type="button" onClick={() => doCopy(`h-${h}`, h, `${h} copied`)}
                          className="inline-flex min-h-11 items-center rounded-full border border-primary/50 bg-muted px-3.5 text-sm font-medium text-primary transition hover:bg-primary hover:text-primary-foreground">{h}</button></li>
                      ))}
                    </ul>
                  </article>
                )}

                {tab === "seo" && (
                  <article className="rounded-[14px] border border-border bg-surface p-5">
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <p className="text-sm text-muted-foreground">{result.seoTags.length} SEO tags</p>
                      <CopyBtn k="seo-all" text={result.seoTags.join(", ")} label="Copy all SEO tags" />
                    </div>
                    <ul className="flex flex-wrap gap-2">
                      {result.seoTags.map((s) => (
                        <li key={s}><button type="button" onClick={() => doCopy(`s-${s}`, s, "SEO tag copied")}
                          className="inline-flex min-h-11 items-center rounded-full border border-border bg-muted px-3.5 text-sm transition hover:border-primary hover:text-primary">{s}</button></li>
                      ))}
                    </ul>
                  </article>
                )}

                {tab === "thumbnails" && (
                  <div className="grid gap-4 md:grid-cols-3">
                    {result.thumbnailIdeas.map((t, i) => (
                      <article key={i} className="overflow-hidden rounded-[14px] border border-border bg-surface transition duration-200 hover:-translate-y-0.5 hover:border-primary/60">
                        <div className="grid aspect-video place-items-center bg-muted p-4 text-center" aria-hidden>
                          <p className="font-heading text-2xl font-semibold leading-tight text-primary">{t.text}</p>
                        </div>
                        <div className="p-4">
                          <p className="font-semibold">{t.concept}</p>
                          <p className="mt-1.5 text-sm text-muted-foreground">{t.visualDirection}</p>
                          <div className="mt-3"><CopyBtn k={`thumb-${i}`} text={`${t.concept} — "${t.text}"\n${t.visualDirection}`} label={`Copy thumbnail concept ${i + 1}`} /></div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}

                {tab === "social" && (
                  <article className="rounded-[14px] border border-border bg-surface p-5">
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <p className="text-sm text-muted-foreground">{result.socialCaption.length} characters</p>
                      <CopyBtn k="social" text={result.socialCaption} label="Copy social caption" />
                    </div>
                    <p className="whitespace-pre-wrap leading-relaxed">{result.socialCaption}</p>
                  </article>
                )}
              </div>
            </div>
          )}
        </section>
        </div>
      </main>

      <footer className="mx-auto w-full max-w-[1440px] border-t border-border px-4 py-6 text-sm text-muted-foreground sm:px-6 lg:px-10">
        StudioSpark AI · Built for The Moon Devs music &amp; film releases · Always review AI copy before publishing
      </footer>

      {toast && (
        <div role="status" aria-live="polite" className="toast-in fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full border border-border bg-surface px-4 py-2.5 text-sm font-medium shadow-2xl">
          <Check className="h-4 w-4 text-success" aria-hidden />{toast}
          <button type="button" aria-label="Dismiss notification" onClick={() => setToast(null)} className="ml-1 inline-flex min-h-8 min-w-8 items-center justify-center rounded-full hover:text-primary"><X className="h-4 w-4" aria-hidden /></button>
        </div>
      )}
    </div>
  );
}
