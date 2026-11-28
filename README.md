# Future Historians Are Cooked

A multiplayer party game for phones. It's the year 2126, and you're a historian looking at "ancient artifacts" from 2026 (photos of random objects) and confidently guessing what they were used for. Wrong and wacky wins. An AI judge scores every guess, and the game ends in a museum exhibition of every photo with its weirdest guess as the placard.

Built in 2 hours at the "Hack to the Future" hackathon.

## How to play
1. **Lobby:** the host creates a room and gets a 4-letter code. Everyone else joins on their phone with the code and a name.
2. **Photos (2 min):** each player takes or uploads 3 photos of random objects.
3. **Guessing (20 s per photo):** everyone except the photo's owner types what a historian from 2126 thinks it was for.
4. **Judging and results:** the AI marks each guess interesting or generic, spots duplicates and picks the weirdest. Points are computed in code.
5. **Museum:** every photo in a gold frame with its placard, plus the final leaderboard and the Most Cooked Historian.

## Run it (demo / phones)
```bash
cd museum-of-stuff
npm install
cp .env.example .env        # then edit .env (see below)
npx vite build
node server/serverMain.js   # add MIN_PLAYERS=2 in front to allow 2 players
```
Open **http://localhost:3001**.

**Phones on the same wifi:** `http://<laptop-ip>:3001` (find the IP with `ipconfig getifaddr en0` on a Mac).

**Phones on any network:** in a second terminal,
```bash
brew install cloudflared
cloudflared tunnel --url http://localhost:3001
```
and share the `https://….trycloudflare.com` link it prints.

## Dev mode (hot reload)
```bash
npm run dev
```
Open http://localhost:5173. To preview any screen with fake data, add `?fake=home|lobby|photos|guessing|owner|judging|results|museum` to the URL.

## .env settings
| Key | What it does |
|---|---|
| `GEMINI_API_KEY` | Your Gemini API key for the AI judge |
| `GEMINI_MODEL` | Default `gemini-2.5-flash` |
| `MOCK_AI` | `true` skips the AI and uses the fallback judge (guesses longer than 3 words count as interesting) |
| `MIN_PLAYERS` | Players needed to start (default 3) |
| `PORT` | Server port (default 3001) |

If the AI fails or takes longer than 8 seconds, the game uses the fallback judge automatically, so it never gets stuck.

## Tests
```bash
npm run test:judge                                   # scoring rules + one judge call on server/sample.png
MIN_PLAYERS=2 node server/serverMain.js              # then, in another terminal:
node server/testGame.js                              # plays a full 2-player game
```

## Tech
One Node.js project: Express + Socket.io server (`server/serverMain.js`, `server/gameServer.js`, `server/judge.js`) serving a React + Vite + Tailwind client (`client/src/neon/`). All state is in memory; no database and no login. Dropped phones rejoin their seat automatically. More detail in [RUNNING.md](RUNNING.md) and [DEMO_SCRIPT.md](DEMO_SCRIPT.md).
