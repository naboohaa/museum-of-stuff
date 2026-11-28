# 3-minute demo script

**Setup before you go on:** server running on the laptop and projected. Two teammates have phones on the same wifi with the page open. Have 3 weird objects ready per person (a phone charger brick, a sock, a fidget spinner, a USB stick, a sticky note…).

---

### 0:00 to 0:25, the hook (speaker 1)

> "It's the year 2126. Civilisation has collapsed and rebooted, and historians are digging up our stuff. They have no idea what any of it was for. But they are _extremely_ confident.
> This is **Future Historians Are Cooked**, a party game where you're those historians, and being wrong is the whole point."

### 0:25 to 0:50, lobby (speaker 2, on the laptop)

- Click **Create Room**. Point at the big 4-letter code.
  > "Everyone joins on their phone with this code, like Jackbox. No app, no login."
- Teammates join live. Names pop into the list. Host hits **Start Expedition**.

### 0:50 to 1:20, photo phase

> "Everyone has two minutes to photograph three everyday objects. The harder to guess, the better."

- Teammates snap objects on their phones. Show the 0/3 to 3/3 counter filling up. The phase ends early once everyone is done.

### 1:20 to 2:05, guessing and AI judging (speaker 1)

- An artifact appears on the big screen.
  > "Twenty seconds. What was this ancient artifact used for?"
- Read one teammate's guess out loud as they type (e.g. _"a ceremonial helmet for tiny kings"_).
  > "The photo's owner can't guess. They just watch the historians get it wrong."
- Countdown runs out, and the "Council of Historians is deliberating" screen comes up.
  > "Now an AI curator judges every theory: interesting or generic, duplicates cancel out, and the single weirdest theory gets a crown."

### 2:05 to 2:35, results

- Point at the badges: **INTERESTING** gets +100, **GENERIC** ("headphones") gets 0, and the crowned **WEIRDEST** gets +50.
  > "And the photographer earns the highest base score their object inspired. If any two guesses describe the same use, the photographer gets zero for that object."

### 2:35 to 3:00, museum and close (speaker 3)

- Jump to the Museum screen (skip ahead with `?fake=museum` if time is tight).
  > "At the end, everything goes into the Museum of 2126. Every photo is framed, with its weirdest theory as the official placard. Then there's the leaderboard, and the Most Cooked Historian.
  > We built this in two hours with React, Socket.io, and an AI judge. It's _Hack to the Future_, literally: the future looking back at us. Thanks!"

---

**Backup plan:** if the wifi or the server dies, open `/neon.html?fake=lobby`, `?fake=guessing`, `?fake=results`, and `?fake=museum` in tabs and click through them.
