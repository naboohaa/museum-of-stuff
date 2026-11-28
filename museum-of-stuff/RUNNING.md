# Future Historians Are Cooked: how to run

## Setup (once)

```bash
npm install
```

## Dev mode (hot reload)

Terminal 1: game server on port 3001

```bash
node server/serverMain.js
```

Terminal 2: Vite client on port 5173 (proxies /socket.io to 3001)

```bash
npx vite
```

Open **http://localhost:5173/neon.html** in two tabs (or on phones on the same wifi: `http://<your-laptop-ip>:5173/neon.html`).

## Every screen with fake data (no server needed)

```
http://localhost:5173/neon.html?fake=home
                               ?fake=lobby
                               ?fake=photos
                               ?fake=guessing
                               ?fake=owner      (photo owner's view while others guess)
                               ?fake=judging
                               ?fake=results
                               ?fake=museum
```

Fake data lives in `client/src/neon/fakeRooms.js`.

## Production / demo mode (one server, one port)

1. (Already done) `client/index.html` loads the neon client, and `npm start` / `npm run dev` use `server/serverMain.js`.
2. Build and run:

```bash
npx vite build
node server/serverMain.js
```

3. Open http://localhost:3001 (phones: `http://<your-laptop-ip>:3001`).

## Quick server-only test (no browser)

Start the server with `MIN_PLAYERS=2 node server/serverMain.js` (the default minimum is 3), then run `node server/testGame.js`. It plays a full 2-player game and prints every phase and score.

## Reconnecting

If a phone drops its connection (for example while the camera app is open), it rejoins its old seat automatically using a session token kept in localStorage. The game waits `RECONNECT_GRACE_MS` (default 20000) for dropped players before ending a phase early.

## Files

| File                                 | What it is                                                           |
| ------------------------------------ | -------------------------------------------------------------------- |
| `server/gameServer.js`               | Rooms, socket events, phase timers, scoring application, disconnects |
| `server/serverMain.js`               | Express + Socket.io entry (5MB buffer, serves `dist/`)               |
| `server/judge.js`                    | AI judge (teammate)                                                  |
| `client/neon.html`                   | Entry page for the neon client                                       |
| `client/src/neon/App.jsx`            | Listens for `roomState`, switches screen on `room.phase`             |
| `client/src/neon/screens/*`          | Home, Lobby, Photos, Guessing, Results, Museum (final screen)        |
| `client/src/neon/museum/IsoRoom.jsx` | The isometric museum room (SVG) used by the Museum screen            |
| `client/src/neon/Countdown.jsx`      | Countdown bar from `room.phaseEndsAt`                                |
| `client/src/neon/fakeRooms.js`       | Fake room data for `?fake=`                                          |

Phases: `lobby → photos (120 s) → guessing (20 s) → judging → results (6 s) → next photo … → museum`.
