// AI judge: asks a vision LLM (Gemini) to label guesses, then scores IN CODE.
// judge(photo, guesses) -> JudgeResult. Never throws: falls back to a simple heuristic.
import "dotenv/config";
import { GoogleGenAI } from "@google/genai";
import { CONFIG } from "../shared/constants.js";

const TIMEOUT_MS = CONFIG.AI_TIMEOUT;
const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";
const KEY = process.env.GEMINI_API_KEY;
const MOCK = process.env.MOCK_AI === "true" || !KEY;
const ai = MOCK ? null : new GoogleGenAI({ apiKey: KEY });

const norm = (t) =>
  t
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
// emoji-only or symbol-only answers normalise to "", so compare their raw text instead
const key = (t) => norm(t) || t.trim().toLowerCase();
const titleCase = (t) =>
  t
    .trim()
    .replace(/\s+/g, " ")
    .slice(0, 60)
    .replace(/(^|[\s-])(\p{L})/gu, (_, sep, c) => sep + c.toUpperCase()); // not after apostrophes

// Rarity tiers: the AI rates how unexpected each guess is (weirdness 0-100); CODE turns that into points.
// If the AI sends no weirdness (or MOCK_AI), a scoring guess is worth the flat 100 like before.
export const TIERS = [
  { min: 0, name: "Plausible Hypothesis", points: 50, color: "#8b969d" },
  { min: 30, name: "Bold Theory", points: 75, color: "#5e9dd5" },
  { min: 55, name: "Scholarly Scandal", points: 100, color: "#a68bd5" },
  { min: 75, name: "Peer-Review Nightmare", points: 150, color: "#db9b42" },
  { min: 90, name: "Rewrites the Textbooks", points: 250, color: "#e5b958" },
];
const tierFor = (w) => {
  const t = [...TIERS].reverse().find((x) => w >= x.min);
  return { name: t.name, color: t.color, points: t.points };
};

// Pure scoring, following the game rules exactly.
// labels: [{playerId, interesting, duplicate}], weirdestPlayerId from the AI (may be invalid).
export function score(photo, guesses, labels, aiWeirdestId, placard, title) {
  const rows = guesses.map((g) => {
    const l = labels.find((x) => x.playerId === g.playerId) || {};
    // exact (normalized) matches are always duplicates, even if the AI missed them
    const exactDup =
      guesses.filter((x) => key(x.text) === key(g.text)).length > 1;
    const interesting = !!l.interesting;
    const w =
      typeof l.weirdness === "number" && Number.isFinite(l.weirdness)
        ? Math.max(0, Math.min(100, Math.round(l.weirdness)))
        : null;
    return {
      playerId: g.playerId,
      text: g.text,
      interesting,
      duplicate: !!l.duplicate || exactDup,
      points: 0,
      weirdness: w,
      tier: interesting && w !== null ? tierFor(w) : null,
    };
  });
  const eligible = rows.filter((r) => r.interesting && !r.duplicate);
  if (!eligible.length) {
    return {
      photoId: photo.id,
      guesses: rows,
      weirdestPlayerId: null,
      ownerPoints: 0,
      title: title && !rows.length ? title : "Unremarkable Relic",
      placard:
        placard && !rows.length
          ? placard
          : "Our curators found no unique interpretation worth recording.",
    };
  }

  for (const r of eligible) r.points = r.tier?.points ?? 100;
  const ownerPoints = rows.some((r) => r.duplicate)
    ? 0
    : Math.max(...eligible.map((r) => r.points));
  const highestRarity = Math.max(...eligible.map((r) => r.weirdness ?? -1));
  const rarest = eligible.filter((r) => (r.weirdness ?? -1) === highestRarity);
  const weird =
    rarest.find((r) => r.playerId === aiWeirdestId) ||
    rarest[Math.floor(Math.random() * rarest.length)];
  weird.points += 50;

  const matchesAI = weird.playerId === aiWeirdestId;
  return {
    photoId: photo.id,
    guesses: rows,
    weirdestPlayerId: weird.playerId,
    ownerPoints,
    title: (matchesAI && title) || titleCase(weird.text),
    placard:
      (matchesAI && placard) ||
      `Scholars of 2126 agree with total confidence: this artifact was a ${weird.text
        .trim()
        .replace(/[.!]+$/, "")}.`,
  };
}

function fallback(photo, guesses) {
  const labels = guesses.map((g) => ({
    playerId: g.playerId,
    interesting: g.text.trim().split(/\s+/).length > 3,
    duplicate: false,
  }));
  return { ...score(photo, guesses, labels, null), mock: true };
}

const PROMPT = (
  guesses
) => `You are the judge of a party game. Players are "future historians" in the year 2126 guessing what an everyday object from 2026 (shown in the photo) was used for. Wrong and wacky is the goal.

For each guess decide:
- weirdness: an integer 0-100 for how unexpected and imaginative the guess is compared with what most people would say. 0-10 = literally correct or obvious, 30-50 = mildly creative, 60-80 = genuinely funny or wacky, 90+ = unforgettable.
- interesting: true if it is creative, funny or wacky. false if it is generic, boring or literally correct (e.g. "a cup", "for drinking", "headphones").
- duplicate: true if it is basically the same idea as another guess in this list (all guesses sharing that idea are duplicates).
Then pick weirdestPlayerId: the playerId of the interesting, nonduplicate guess with the highest weirdness (null if none qualify).
Write title: a 2-6 word museum exhibit name based on the weirdest guess.
Write placard: 1-2 sentences in the voice of a pompous 2126 museum curator, confidently explaining the object based on the weirdest guess. Do not mention the game or players.

Guesses (JSON): ${JSON.stringify(
  guesses.map((g) => ({ playerId: g.playerId, text: g.text }))
)}

Reply with only JSON: {"guesses":[{"playerId":string,"weirdness":number,"interesting":boolean,"duplicate":boolean}],"weirdestPlayerId":string|null,"title":string,"placard":string}`;

async function askAI(photo, guesses) {
  const m = /^data:(image\/[\w+.-]+);base64,(.+)$/.exec(
    photo.imageDataUrl || ""
  );
  const parts = [];
  if (m) parts.push({ inlineData: { mimeType: m[1], data: m[2] } });
  parts.push({ text: PROMPT(guesses) });
  const res = await ai.models.generateContent({
    model: MODEL,
    contents: [{ role: "user", parts }],
    config: { responseMimeType: "application/json", temperature: 0.7 },
  });
  const data = JSON.parse(res.text);
  if (!Array.isArray(data.guesses))
    throw new Error("bad AI JSON: no guesses array");
  return data;
}

export async function judge(photo, guesses) {
  const valid = (guesses || []).filter((g) => g?.text?.trim());
  if (!valid.length)
    return score(
      photo,
      [],
      [],
      null,
      "No historian dared to interpret this artifact. It remains a mystery.",
      "Unclaimed Mystery"
    );
  if (MOCK) return fallback(photo, valid);
  let timer;
  try {
    const data = await Promise.race([
      askAI(photo, valid),
      new Promise((_, rej) => {
        timer = setTimeout(() => rej(new Error(`AI timeout (${TIMEOUT_MS / 1000}s)`)), TIMEOUT_MS);
      }),
    ]);
    const placard =
      typeof data.placard === "string" ? data.placard.slice(0, 300) : undefined;
    const title =
      typeof data.title === "string" ? data.title.slice(0, 60) : undefined;
    return score(
      photo,
      valid,
      data.guesses,
      data.weirdestPlayerId,
      placard,
      title
    );
  } catch (e) {
    console.error("judge fell back:", e.message);
    return fallback(photo, valid);
  } finally {
    clearTimeout(timer);
  }
}
