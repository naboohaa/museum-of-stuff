// Fake room data so every screen can be built without the backend.
// Open /neon.html?fake=home|lobby|photos|guessing|owner|judging|results|museum
const svg = (emoji, bg) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><rect width="800" height="600" fill="${bg}"/><text x="400" y="380" font-size="260" text-anchor="middle">${emoji}</text></svg>`
  )}`;
const players = [
  { id: "p1", name: "Caitlin", score: 250 },
  { id: "p2", name: "Sam", score: 150 },
  { id: "p3", name: "Riley", score: 100 },
  { id: "p4", name: "Jordan", score: 0 },
];
const photos = [
  { id: "ph1", ownerId: "p2", imageDataUrl: svg("🎧", "#2a1257") },
  { id: "ph2", ownerId: "p1", imageDataUrl: svg("🧦", "#123a57") },
  { id: "ph3", ownerId: "p3", imageDataUrl: svg("🔌", "#3f1240") },
  { id: "ph4", ownerId: "p1", imageDataUrl: svg("🥫", "#3a4a12") },
  { id: "ph5", ownerId: "p1", imageDataUrl: svg("🦆", "#57401a") },
];
const result = {
  photoId: "ph1",
  weirdestPlayerId: "p3",
  ownerPoints: 100,
  placard:
    "Exhibit 2026-A: Twin ear-shrines worn by ancient commuters to hear the voices of distant ancestors.",
  guesses: [
    {
      playerId: "p1",
      text: "Ceremonial helmet for tiny kings",
      interesting: true,
      duplicate: false,
      points: 100,
      weirdness: 62,
      tier: { name: "Scholarly Scandal", color: "#a68bd5" },
    },
    {
      playerId: "p3",
      text: "Ear-shrines for hearing the voices of dead ancestors",
      interesting: true,
      duplicate: false,
      points: 200,
      weirdness: 91,
      tier: { name: "Rewrites the Textbooks", color: "#e5b958" },
    },
    {
      playerId: "p4",
      text: "headphones",
      interesting: false,
      duplicate: false,
      points: 0,
    },
  ],
};
const base = {
  code: "ZORP",
  hostId: "p1",
  players,
  photos,
  currentPhotoIndex: 0,
  results: [],
  guessedPlayerIds: ["p3"],
};
const soon = (s) => Date.now() + s * 1000;
export const fakeRooms = {
  home: null,
  lobby: { ...base, phase: "lobby", photos: [], phaseEndsAt: null },
  photos: {
    ...base,
    phase: "photos",
    photos: photos.slice(1, 2),
    phaseEndsAt: soon(95),
  },
  guessing: { ...base, phase: "guessing", phaseEndsAt: soon(14) },
  owner: {
    ...base,
    phase: "guessing",
    currentPhotoIndex: 1,
    phaseEndsAt: soon(14),
  },
  judging: { ...base, phase: "judging", phaseEndsAt: null },
  results: {
    ...base,
    phase: "results",
    results: [result],
    phaseEndsAt: soon(6),
  },
  museum: {
    ...base,
    phase: "museum",
    photos,
    results: [
      result,
      {
        ...result,
        photoId: "ph2",
        weirdestPlayerId: "p2",
        title: "Foot sleeping bag",
        placard:
          "A sleeping bag for a single foot. Only one was ever found; the other escaped.",
      },
      {
        ...result,
        photoId: "ph3",
        weirdestPlayerId: "p1",
        title: "Wall fang",
        placard: "A fang that bit the wall to drink its lightning.",
      },
      {
        ...result,
        photoId: "ph4",
        weirdestPlayerId: "p2",
        title: "Telephone of the Tin Priests",
        placard:
          "A sacred can, used to whisper prayers to the deity in the next room.",
      },
      {
        ...result,
        photoId: "ph5",
        weirdestPlayerId: "p3",
        title: "Duck Deity",
        placard: "Worshipped at dawn. Squeezed only by the chosen.",
      },
    ].map((r) => ({ title: r.title || "Ear-shrines", ...r })),
    phaseEndsAt: null,
  },
};
