# Reservation Status

A Singapore labor-market mispricing register. Static data (MOE/MOM-grounded clearing
wages, modeled reservation wages) drives everything you see; the Personal Assessment
page additionally calls a free-tier Gemini model, server-side, to write a live-reasoned
paragraph about your specific inputs — with an automatic fallback to pre-written text
if that call is ever unavailable.

## 1. Get a free Gemini API key

1. Go to https://aistudio.google.com/apikey
2. Sign in with a Google account (no credit card required for the free tier)
3. Create an API key and copy it

Model naming in the Gemini API changes fairly often, and old model IDs get fully
shut down on a schedule (not just renamed or superseded) — see Google's deprecation
page: https://ai.google.dev/gemini-api/docs/deprecations. To stay resilient without
needing constant maintenance, `api/generate-analysis.js` tries a short chain of
candidates in order:

```js
const GEMINI_MODELS = [
  "gemini-flash-lite-latest", // Google's auto-updating alias for current Flash-Lite
  "gemini-flash-latest",      // Google's auto-updating alias for current Flash
  "gemini-2.5-flash-lite",    // one pinned, currently-alive GA model as last resort
];
```

Two of the three entries are Google's own **auto-updating aliases** — Google
explicitly repoints these whenever the underlying model changes, which is exactly
the mechanism meant to solve "the model name I hardcoded got retired." Only the
third entry is pinned to a specific version, as a last-resort fallback in case both
aliases somehow fail at once.

**Why not pin to older generations for extra fallbacks (e.g. one or two generations
back)?** We tried that in an earlier version of this project and it quietly broke:
old model generations get fully shut down on a schedule, not just superseded, so a
pinned "one generation back" fallback can silently become dead weight the moment
Google retires it — which is exactly what happened to a `gemini-2.0-flash-lite`
fallback here after it was shut down on June 1, 2026. Pinning to an old generation
feels safer than it is.

If you're coming back to this project after a long gap, check the deprecations
page above and confirm the pinned entry (`gemini-2.5-flash-lite`) is still alive —
if it's been shut down, replace it with whatever the current GA Flash-Lite model
is at that time.

## 2. Local development

```bash
npm install
cp .env.example .env
# edit .env and paste your key in place of "your_key_here"
vercel dev
```

(`vercel dev` — rather than `npm run dev` alone — is what lets the `/api` serverless
function run locally alongside the frontend. Install the CLI first if you don't have
it: `npm install -g vercel`.)

## 3. Deploy to Vercel

**Option A — via GitHub (recommended):**
1. Push this project to a GitHub repo
2. Go to https://vercel.com/new and import the repo
3. Before the first deploy, add an Environment Variable:
   `GEMINI_API_KEY` = your key from step 1
4. Deploy

**Option B — via CLI:**
```bash
npm install -g vercel
vercel
vercel env add GEMINI_API_KEY
vercel --prod
```

## What's free and what isn't

- Gemini's Flash-Lite free tier: no credit card, roughly 1,500 requests/day as of
  this writing — far more than a portfolio-scale project will use.
- Vercel's free (Hobby) tier covers hosting and serverless function calls at this
  scale with plenty of headroom.
- If you ever exceed Gemini's free daily limit, the tool doesn't break — it just
  falls back to the pre-written paragraph for that gap tier automatically.

## Project structure

```
api/generate-analysis.js   Serverless function — the only place the API key exists
src/App.jsx                 The entire application (data, components, pages)
src/main.jsx                React entry point
index.html                  HTML entry point
```

## Notes

- Never commit `.env` — it's already in `.gitignore`.
- The reservation-wage figures throughout this tool are modeled estimates
  calibrated from a theoretical framework, not directly observed government data.
  See the in-app Methodology page for the full disclosure.
