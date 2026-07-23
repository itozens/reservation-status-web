// Vercel Serverless Function
// Runs server-side only — this is the one place the Gemini API key ever exists.
// Set GEMINI_API_KEY in your Vercel project's Environment Variables (never commit it).
//
// Model naming in the Gemini API changes fairly often, and old model IDs get
// fully shut down on a schedule (not just renamed) — Google's own deprecation
// page is the source of truth: https://ai.google.dev/gemini-api/docs/deprecations
//
// Rather than pinning to specific old generations (which can silently break —
// see note below), this chain relies mostly on Google's own auto-updating
// aliases, which exist specifically to solve this problem:
//   1. gemini-flash-lite-latest — always Google's current recommended Flash-Lite
//   2. gemini-flash-latest      — always Google's current recommended Flash (a
//                                  different alias entirely, so if flash-lite's
//                                  alias ever points somewhere temporarily broken,
//                                  this is a genuinely separate fallback path)
//   3. gemini-2.5-flash-lite    — one pinned, currently-alive GA model as a last
//                                  resort in case both aliases fail at once
//
// IMPORTANT — verified July 2026: the previous version of this file pinned
// "gemini-2.0-flash-lite" as a third fallback. That model was fully shut down
// on June 1, 2026 — meaning that fallback was silently dead the whole time.
// Lesson: pinning to "one generation back" is not actually safer, since old
// generations get shut down, not just superseded. Prefer aliases where possible.
// If you're revisiting this file after a long gap, check the deprecations page
// above and confirm entry #3 is still alive before trusting it.
const GEMINI_MODELS = [
  "gemini-flash-lite-latest",
  "gemini-flash-latest",
  "gemini-2.5-flash-lite",
];

function buildPrompt(facts) {
  const {
    sectorName, personalGap, gapSize, sectorGap, sectorTrend,
    degree, yearsExp, expected, adjustedClearing, narrowestTier, otherSectors,
  } = facts;

  const otherSectorsText = (otherSectors || [])
    .map((s) => `${s.name} (${s.gapPct}%)`)
    .join(", ");

  return `You are writing one short paragraph of analysis for a labor-market data tool called "Reservation Status" (Singapore). You must reason ONLY over the facts listed below — never invent a statistic, dollar figure, or percentage that isn't given here. Write 100-150 words, plain prose, no markdown, no headers, no lists. Treat the gap as a fact about market structure, not a judgement on the person — never suggest they should simply lower their expectations. Instead, explain what the gap size and sector trend imply about timing and realistic next steps, grounded strictly in the data below.

Facts:
- Sector: ${sectorName}
- This person's personal gap vs. market-clearing wage: ${personalGap}%
- Gap size tier: ${gapSize}
- Sector-wide average reservation gap: ${sectorGap}%
- Sector trend: ${sectorTrend} (closing = clearing wages catching up over time; widening = gap growing; stable = unchanged)
- Qualification entered: ${degree}
- Years of relevant experience entered: ${yearsExp}
- Expected monthly salary entered: $${expected} SGD
- Experience-adjusted market-clearing wage for this profile: $${adjustedClearing} SGD
- Qualification tier with the narrowest gap in this sector: ${narrowestTier?.degree} (${narrowestTier?.gap}% gap)
- Other sectors currently clearing closest to this person's expectation, for comparison only, not a suggestion to switch: ${otherSectorsText}

Write the paragraph now, with no preamble.`;
}

// Tries one model. Returns the generated text on success, or null on any failure
// (bad response, empty text, network error) so the caller can move on to the next
// candidate in the chain without the whole request failing.
async function tryModel(model, prompt, apiKey) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
  try {
    const upstream = await fetch(url, {
      method: "POST",
      headers: {
        "x-goog-api-key": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
      }),
    });

    if (!upstream.ok) {
      const errText = await upstream.text();
      console.error(`Gemini model "${model}" failed:`, upstream.status, errText);
      return null;
    }

    const data = await upstream.json();
    const text = (data?.candidates?.[0]?.content?.parts || [])
      .map((p) => p.text || "")
      .join("\n")
      .trim();

    return text || null;
  } catch (err) {
    console.error(`Gemini model "${model}" threw:`, err);
    return null;
  }
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    // Missing config on the server — fail cleanly so the frontend falls back
    // to its pre-written text instead of hanging or throwing an unclear error.
    res.status(500).json({ error: "Server not configured: GEMINI_API_KEY is missing" });
    return;
  }

  const facts = req.body || {};
  if (!facts.sectorName || facts.personalGap === undefined) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }

  const prompt = buildPrompt(facts);

  for (const model of GEMINI_MODELS) {
    const text = await tryModel(model, prompt, apiKey);
    if (text) {
      res.status(200).json({ text, model });
      return;
    }
    // else: fall through and try the next model in the chain
  }

  // Every model in the chain failed — let the frontend fall back to its
  // pre-written text rather than showing an error.
  res.status(502).json({ error: "All model candidates failed" });
}

