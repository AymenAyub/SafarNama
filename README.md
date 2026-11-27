# Safarnama — Interactive Travel Guide to Pakistan

**Safarnama** (*سفرنامہ*) is a single-page interactive travel guide to 10 iconic destinations across Pakistan, featuring **Din** (warm sand light mode) and **Raat** (midnight navy dark mode) themes, an interactive SVG map of Pakistan, a trip planner, and **Musafir**, a streaming AI travel chatbot powered by **Groq**.

---

## Tech Stack

- **Framework:** Next.js (App Router) + TypeScript
- **Styling & Theming:** Tailwind CSS + `next-themes` + CSS custom properties (`Din` & `Raat`)
- **Animations:** Framer Motion + native CSS Scroll-Driven Animations (respects `prefers-reduced-motion`)
- **Typography:** `next/font/google` (`Playfair Display` + `Plus Jakarta Sans`)
- **AI Chatbot:** Next.js Route Handler (`src/app/api/chat/route.ts`) streaming SSE from Groq (`react-markdown` + `remark-gfm`)
- **Database / Python:** None — 100% static frontend + 1 lightweight serverless API route, ready for Vercel's free tier.

---

## Setup Steps

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Get a free Groq API key:**
   - Sign in at [console.groq.com](https://console.groq.com/keys)
   - Click **Create API Key** and copy the key (`gsk_...`).

3. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and paste your key:
   ```bash
   cp .env.example .env.local
   ```
   ```env
   GROQ_API_KEY=gsk_your_actual_groq_api_key
   ```
   > `.env.local` is ignored by Git (`.gitignore` excludes `.env*` while keeping `.env.example`).

4. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

---

## Environment Variables

| Variable | Required | Scope | Purpose |
| --- | --- | --- | --- |
| `GROQ_API_KEY` | Yes (default mode) | Server-only | Used by `src/app/api/chat/route.ts` to call Groq securely without exposing the key to browsers. |
| `NEXT_PUBLIC_GROQ_CLIENT_MODE` | No (`false`) | Client | Set to `"true"` only if zero server code is required and you want direct browser calls to Groq. |
| `NEXT_PUBLIC_GROQ_API_KEY` | No | Client | Required only when `NEXT_PUBLIC_GROQ_CLIENT_MODE=true`. |

### Server Route Handler vs. Client-Only Mode Trade-off
By default, all Groq API calls run inside `src/app/api/chat/route.ts` via `src/lib/groqClient.ts`. Your `GROQ_API_KEY` never reaches the browser, and requests are protected by input validation, history capping (last 10 messages), and per-IP rate limiting.

If you switch `NEXT_PUBLIC_GROQ_CLIENT_MODE=true` with `NEXT_PUBLIC_GROQ_API_KEY`, `src/lib/groqClient.ts` calls Groq directly from the browser. **Trade-off:** Any `NEXT_PUBLIC_*` variable is embedded in the client bundle and visible in browser DevTools, so anyone visiting the deployed site could extract and abuse that key. Only use client-only mode for local demos or throwaway keys.

---

## How Model Fallback Works

The ordered model list lives in `src/config/models.ts`:

1. **Primary:** `llama-3.3-70b-versatile`
2. **Backup:** `llama-3.1-8b-instant`

Inside `src/lib/groqClient.ts` (`fetchGroqStreamWithFallback`), if a request fails with `429` (rate limit), `5xx` (server error), a network error, or a `400`/`404` model-not-found/decommissioned error, it automatically retries with the next model in `GROQ_MODELS`.

The Route Handler sends:
- `x-model-used`: the Groq model ID that answered
- `x-model-fallback`: `"true"` if a backup model was used

When fallback occurs, Musafir displays a subtle **"Switched to backup model (...)"** banner at the top of the chat panel. If every model fails, an error card with a **Retry** button appears.

---

## Editing Musafir's Knowledge Base (`content.md`)

All destination facts (routes, seasons, PKR budgets, history, food, safety notes, and sample plans) are stored in:

```text
src/content/content.md
```

`src/app/api/chat/route.ts` reads `src/content/content.md` using Node's `fs` module and injects it into Musafir's system prompt, instructing the assistant to:
- Answer factual destination details **only** from `content.md`
- Say `"I don't have that info"` when a detail is not covered
- Never invent prices, hotel fares, or live road/weather conditions

To update Musafir's knowledge, edit `src/content/content.md` and save (or redeploy).

---

## Deploy to Vercel (Free Tier)

1. Push this repository to GitHub, GitLab, or Bitbucket.
2. Import the repository in [vercel.com/new](https://vercel.com/new).
3. Under **Environment Variables**, add `GROQ_API_KEY` with your Groq API key.
4. Click **Deploy** — Next.js App Router and `/api/chat` deploy automatically with zero extra configuration.
