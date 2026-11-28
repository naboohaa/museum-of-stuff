// Run: npm run test:judge   (or node server/testJudge.js)
// 1) checks the scoring rules in code  2) calls the real judge on server/sample.png
import assert from "node:assert/strict";
import fs from "node:fs";
import { score, judge } from "./judge.js";

const photo = { id: "p", ownerId: "o", imageDataUrl: "" };
const G = (playerId, text) => ({ photoId: "p", playerId, text });
const pts = (r) =>
  Object.fromEntries(r.guesses.map((g) => [g.playerId, g.points]));

// All generic: nobody scores, owner included
let r = score(
  photo,
  [G("a", "a cup"), G("b", "for drinking")],
  [{ playerId: "a" }, { playerId: "b" }],
  "a"
);
assert.deepEqual(pts(r), { a: 0, b: 0 });
assert.equal(r.ownerPoints, 0);
assert.equal(r.weirdestPlayerId, null);

// Mixed: interesting +100, weirdest +50, generic 0, owner +100
r = score(
  photo,
  [G("a", "tiny king helmet"), G("b", "a cup"), G("c", "ear shrine")],
  [
    { playerId: "a", interesting: true },
    { playerId: "b" },
    { playerId: "c", interesting: true },
  ],
  "c"
);
assert.deepEqual(pts(r), { a: 100, b: 0, c: 150 });
assert.equal(r.ownerPoints, 100);
assert.equal(r.weirdestPlayerId, "c");

// Duplicates get 0, disqualify the owner for this photo, and cannot label the exhibit.
r = score(
  photo,
  [
    G("a", "Sacred rain summoner"),
    G("b", "sacred rain summoner!"),
    G("c", "moon phone"),
  ],
  [
    { playerId: "a", interesting: true },
    { playerId: "b", interesting: true },
    { playerId: "c", interesting: true },
  ],
  "a",
  "Duplicate placard",
  "Duplicate title"
);
assert.deepEqual(pts(r), { a: 0, b: 0, c: 150 });
assert.equal(r.weirdestPlayerId, "c");
assert.equal(r.ownerPoints, 0);
assert.equal(r.title, "Moon Phone");
assert.match(r.placard, /moon phone/i);

r = score(
  photo,
  [G("a", "moon phone"), G("b", "receiver for lunar calls")],
  [
    { playerId: "a", interesting: true, duplicate: true },
    { playerId: "b", interesting: true, duplicate: true },
  ],
  "a"
);
assert.equal(r.weirdestPlayerId, null);
assert.equal(r.ownerPoints, 0);
assert.deepEqual(pts(r), { a: 0, b: 0 });
// Rarity tiers: weirdness -> base points (50/75/100/150/250), weirdest +50, owner = best base
r = score(
  photo,
  [G("a", "x"), G("b", "y"), G("c", "z"), G("d", "w")],
  [
    { playerId: "a", interesting: true, weirdness: 95 },
    { playerId: "b", interesting: true, weirdness: 40 },
    { playerId: "c", weirdness: 5 },
    { playerId: "d", interesting: true, weirdness: 500 },
  ],
  "a"
);
assert.deepEqual(pts(r), { a: 250, b: 75, c: 0, d: 300 });
assert.equal(r.ownerPoints, 250);
assert.equal(r.weirdestPlayerId, "d");
assert.equal(r.guesses[0].tier.name, "Rewrites the Textbooks");
assert.equal(r.guesses[1].tier.name, "Bold Theory");
assert.equal(r.guesses[2].tier, null);
assert.equal(r.guesses[3].weirdness, 100);
console.log("scoring rules: OK");

// Real call on the sample image (falls back to the heuristic if MOCK_AI=true or no key)
const img =
  "data:image/png;base64," +
  fs.readFileSync(new URL("./sample.png", import.meta.url)).toString("base64");
const t = Date.now();
const res = await judge({ id: "sample", ownerId: "o", imageDataUrl: img }, [
  G("a", "a red ball"),
  G("b", "ceremonial lollipop used to hypnotize tax collectors"),
  G("c", "portable sun for very small planets"),
]);
console.log(
  `judge returned in ${Date.now() - t} ms${
    res.mock ? " (FALLBACK, not the AI)" : " (AI)"
  }:`
);
console.log(JSON.stringify(res, null, 2));
