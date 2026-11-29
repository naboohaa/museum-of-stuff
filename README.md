# Museum of Stuff

It's 2126. You're a future historian trying to explain what people in 2026 did with everyday objects. Was that rubber duck a religious relic? Was that fork a tongue scraper? The stranger and more original your theory, the better.

A multiplayer party game built in two hours for **Hack to the Future**, UBC Women in Computer Science (WiCS)'s **2026 Vibe Code-a-Thon**, on **November 27, 2026**.

**[Play Museum of Stuff](https://museum-of-stuff.onrender.com/)**

## How to play

1. **Create a room.** The host shares a four-letter code. Everyone joins with a name, and the expedition starts with at least three players.
2. **Collect artifacts.** You have two minutes to take or upload three photos of everyday objects.
3. **Invent a purpose.** Tour one player's exhibition at a time. For each artifact, everyone except its photographer has 20 seconds to guess what it was used for. Make your answer confidently wrong.
4. **Earn points.** Gemini rates how unusual the guesses are and flags duplicates. The server calculates the scores. Creative, unique guesses can earn points for both the guesser and the photographer. If two players give the same answer, the photographer gets zero for that artifact.
5. **Explore the museum.** Browse the photos and their curator-written placards, then check the final leaderboard.

## Run locally

With Node.js and npm installed, open a terminal in the inner `museum-of-stuff` folder, where `package.json` lives.

```bash
cd museum-of-stuff
npm ci
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). To use Gemini judging, copy `.env.example` to `.env` in that same folder, set `GEMINI_API_KEY` to your key, and set `MOCK_AI=false`. Keep `.env` out of Git. The game uses a local fallback judge when the key is missing or the Gemini request fails or times out.

For a production build, run `npm run build` followed by `npm start`, then open [http://localhost:3001](http://localhost:3001). Run `npm run test:judge` to check the scoring rules and try the configured judge on a sample photo.

## Tech stack

React, Vite, and Tailwind CSS on the frontend. Node.js, Express, and Socket.IO handle multiplayer rooms, timers, and scores. Gemini judges photos and guesses. Rooms are held in memory and reset when the server restarts.

[Local and device testing guide](museum-of-stuff/RUNNING.md) · [Hackathon demo script](museum-of-stuff/DEMO_SCRIPT.md)