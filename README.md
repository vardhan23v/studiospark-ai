# StudioSpark AI — AI-Powered YouTube Idea Machine

**Live:** https://studiospark-ai.vercel.app · **Repo:** https://github.com/vardhan23v/studiospark-ai

## About

StudioSpark AI is an AI-powered YouTube content idea generator built for **The Moon Devs**
music & film studio — and for the independent musicians, filmmakers, producers, and creators
who work the same way. Turn a simple creative idea into a complete, ready-to-publish YouTube
pack in seconds: 10 title suggestions with reasons, an engaging description, hashtags, SEO
tags, three thumbnail concepts, and a promotional social caption — generated live by Groq,
never from hardcoded templates.

Built with Next.js (App Router), TypeScript, Tailwind CSS, and Lucide React. The Groq API key
stays server-side (`POST /api/generate`); deploy your own copy on Vercel in minutes (below).

**Output per generation:** 10 title suggestions (with reasons) · engaging description ·
hashtags · SEO tags · 3 thumbnail concepts · 1 promotional social caption.

## Features

- Form: project name, topic/concept, content type (Music Video, Official Audio, Lyric
  Video, Short Film, Film Trailer, Behind the Scenes), tone (Cinematic, Emotional,
  Professional, Engaging, Mysterious, Viral), target audience, language, optional SEO keywords
- Real Groq generation server-side via `POST /api/generate` with structured-JSON validation
  (exactly 10 deduplicated titles, exactly 3 thumbnail concepts, graceful malformed-output errors)
- Tabbed results: Titles (select/highlight + copy each), Description (copy + character count),
  Hashtags (chips, copy-all), SEO Tags (copy-all), Thumbnail Concepts (visual cards), Social Caption
- Copy individual items, copy hashtags/SEO sets, **Copy all**, **Regenerate** (input preserved),
  loading skeletons, toast notifications, inline validation + error retry, empty state
- Dark charcoal studio UI, amber accent, responsive (mobile → desktop), accessible (labels,
  linked errors, keyboard tabs, `prefers-reduced-motion`, 44px targets)

## Technology stack

Next.js (App Router) · TypeScript · Tailwind CSS v4 · Lucide React · Groq API (OpenAI-compatible,
called with `fetch` — no SDK dependency) · Vercel-ready

Design guidance: `docs/design.md` (derived from the `create-frontend` skill linked in the
STARR list — see that file for provenance).

## Screenshots

Real renders of the running app (empty/results state), captured at 1440×900 and 390×844:

| Desktop | Mobile |
|---|---|
| ![StudioSpark AI desktop](docs/screenshots/desktop.png) | ![StudioSpark AI mobile](docs/screenshots/mobile.png) |

## Setup

```bash
npm install
cp .env.example .env.local   # then fill in GROQ_API_KEY
npm run dev                  # http://localhost:3000
```

### Environment variables

| Variable | Required | Notes |
|---|---|---|
| `GROQ_API_KEY` | Yes | Server-side only. Never prefix with `NEXT_PUBLIC_`. Get one at https://console.groq.com |
| `GROQ_MODEL` | No | Defaults to `openai/gpt-oss-120b` (verified live). Use any supported Groq chat model — check `GET https://api.groq.com/openai/v1/models` for current IDs. |

### Commands

```bash
npm run dev       # local development
npm run build     # production build
npm run start     # run the production build
npm run typecheck # tsc --noEmit
npm test          # offline self-check of validation + result shaping (scripts/self-check.mjs)
```

## API

### `POST /api/generate`

Request (JSON):

```json
{
  "projectName": "Midnight Monsoon",
  "topic": "Rain-soaked night drive indie song",
  "contentType": "Music Video",
  "tone": "Cinematic",
  "targetAudience": "Music and film lovers aged 18–34",
  "language": "English",
  "seoKeywords": "indie pop, monsoon"
}
```

Success `200` — exactly the schema `{ titles: [{title, reason}] ×10, description,
hashtags[], seoTags[], thumbnailIdeas: [{concept, text, visualDirection}] ×3, socialCaption }`.

Errors are always `{ "error": "..." }`: `400` invalid input (missing/too-long/bad enum),
`429` provider rate-limited, `500` missing `GROQ_API_KEY`, `502` provider unreachable or
malformed/incomplete model output. Input length limits are enforced server-side.

## Vercel deployment

1. Push this repo to GitHub and import it in Vercel (framework auto-detected as Next.js).
2. Set `GROQ_API_KEY` (and optionally `GROQ_MODEL`) in **Settings → Environment Variables**.
3. Deploy. No database, auth, or build-time env vars are needed; the key is read at runtime
   by the serverless `POST /api/generate` function.

## Future improvements

- Save/share packs (localStorage history), thumbnail image generation, title A/B scoring,
  per-platform caption variants, streaming links template, team presets for recurring campaigns.

## Limitations

- Requires a valid `GROQ_API_KEY` for live generation; without it the API returns a clear 500.
- AI copy must be reviewed before publishing — generation is creative drafting, not fact-checking.
- No persistence, accounts, or analytics (by design for this MVP).
