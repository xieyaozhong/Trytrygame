# Devpost Submission Packet

**Hackathon:** [Cloud9 x JetBrains: Sky's The Limit Hackathon 2026](https://cloud9.devpost.com/)  
**Category:** Category 3 — Event Mini Game  
**Project:** Lantern Alley / 雨巷守燈  
**Deadline:** January 12, 2027, 11:00am PST (January 13, 2027, 03:00 Taipei)

This file is a draft packet for the author. It is **not** a completed Devpost submission. JetBrains tool use still has to be done by the author before submitting. Do not claim that WebStorm, IntelliJ, Junie, or Air was already used unless that step has actually happened.

---

## Suggested Devpost fields

**Project name:** Lantern Alley: 90-Second Booth Watch

**Elevator pitch:** A rainy-alley lantern game that keeps its original story campaign and adds a 90-second booth challenge with combo scoring, a local top-10 board, attract mode, and an English / Traditional Chinese switch.

**Try it:** https://xieyaozhong.github.io/Trytrygame/  
(Use the live URL only after this branch is merged to `main` and GitHub Pages has republished. Until then, run the static files locally.)

**Repo:** https://github.com/xieyaozhong/Trytrygame

**Video:** paste the public YouTube URL after recording.

---

## Inspiration

Booth games have about a minute to teach a stranger the controls, give them a score, and make the next person want a turn. I already had *Lantern Alley*, a Traditional Chinese night-watch action game with three story zones and a temple boss. That campaign is a complete sit-down experience, but it is too long for a crowded event table.

Category 3 asks for a mini-game that fans can play at a Cloud9 or JetBrains booth: simple controls, a short round, and a result worth chasing. I kept the paper-lantern fantasy and rebuilt the front door of the game around that booth loop, while leaving the original story mode intact.

The setting, characters, and code are original. The project does not use Riot names, art, or GRID data.

## What it does

Lantern Alley runs in the browser with no install and no build step.

- **Story Mode** is the original 3-zone + boss night watch: Rain Market Alley, River Pier, and Temple Steps.
- **Booth Challenge** is a 90-second arcade run from the title screen. Waves escalate, combo hits raise a score multiplier, and a fully charged lantern burst sweeps nearby enemies for bonus points.
- The booth HUD shows a countdown, score, combo, multiplier, and wave number.
- After the run, the player can enter three initials, save a local top-10 board, tap **Play Again**, or return to the title. Demo scores seed the board so a first visitor already has a target.
- If the title screen sits idle, attract mode plays a short demo until someone taps in.
- A **繁中 / EN** switch on the title, pause, and HUD translates buttons, hints, ranks, and result screens for English-speaking judges and booth visitors.
- Keyboard and touch controls both work. All asset paths are relative, so the same files run at the GitHub Pages subpath `/Trytrygame/`.

## How we built it

The game is a static site: `index.html`, CSS, and vanilla JavaScript modules for art, audio, combat, localization, and the local leaderboard.

- Canvas 2D draws the alley, rain, lantern light, and original enemy silhouettes.
- Web Audio synthesizes rain, swings, hits, and music. No third-party audio files.
- Story combat, stage flow, and the temple boss stay on the original ruleset.
- Booth Challenge reuses that combat in a short arena, then layers a timer, wave spawner, combo multiplier, burst scoring, attract loop, and `localStorage` leaderboard.
- `js/i18n.js` holds every player-facing string in Traditional Chinese and English.

This packet was drafted from the current repository. **JetBrains tooling is a submission requirement and is still an author step.** See the checklist below. Do not paste a fake `.idea` folder into the repo just to look compliant. If you open the project in WebStorm or IntelliJ and choose to commit the real project files the IDE generates, that is fine; generate them from the IDE, do not invent them.

## Challenges

- Adding a booth loop without regressing the story campaign. Story stages, boss phases, and the original HUD still have to play the same way.
- Making a 90-second run readable at a glance: timer, score, combo, and multiplier have to survive both desktop and phone layouts.
- Translating every hint, rank label, and result line so an English-speaking judge can finish a run without guessing.
- Keeping the project zero-build and subpath-safe for GitHub Pages.

## What's next

- Record the public YouTube demo and paste the URL into Devpost.
- Open and verify the project in a JetBrains IDE, then describe exactly which tool was used.
- Optional: a booth operator reset that also clears attract idle timing, and a larger kiosk type scale for a TV behind the table.
- Optional later: an online board. The current board is intentionally local so the booth laptop works offline.

## Methodology

The category problem is a live event table: short attention, mixed language, and a need to replay. The solution is a dedicated 90-second mode with a visible score chase, instant retry, and bilingual UI, while the longer story game remains available for anyone who wants it.

---

## 3-minute YouTube demo script

Keep the published video under 3:00. Judges do not have to watch past three minutes. Record the real game in a browser. Do not use copyrighted music.

**0:00–0:20 — Hook**  
Show the title screen in Traditional Chinese, then tap **EN**.  
Say: “This is Lantern Alley. Story Mode is still here. Booth Challenge is the 90-second event loop.”

**0:20–0:40 — Why a booth mode**  
Show both title buttons.  
Say: “A booth visitor should not need a tutorial novel. One tap starts a timed run, the HUD shows the score chase, and Play Again is instant.”

**0:40–1:40 — Booth run**  
Play Booth Challenge. Show movement, jump, swing, dash, and a lantern burst. Call out the timer, combo, and multiplier as they change. Let a wave escalate.  
If the run is still going at 1:40, you can cut to the last seconds rather than waiting the full 90.

**1:40–2:10 — Results and board**  
Show the end screen, enter initials, save, and point at the top-10 list and rank. Tap Play Again, then show the reset button only if you have time.

**2:10–2:35 — Story Mode still works**  
Return to the title, start Story Mode, show the first alley hint and HUD, then warp or cut to the temple boss health bar if you already have footage.

**2:35–2:50 — Build notes**  
Say: “It is a static browser game: HTML, CSS, and JavaScript, relative paths, GitHub Pages, keyboard and touch. No install.”  
Only mention a JetBrains tool if you actually used it. Example, after you have done the step: “I opened and checked the project in WebStorm before submitting.”

**2:50–3:00 — Close**  
Show the live URL and the repo URL.  
Say: “Lantern Alley: a night-watch story, plus a booth challenge built for a one-minute crowd.”

Upload as **Public** on YouTube. Do not use third-party trademarks or copyrighted music.

---

## Author checklist before submitting

Do these yourself. Several of them cannot be completed honestly by this draft.

1. **Register** on https://cloud9.devpost.com/ and join the hackathon.
2. **Use at least one JetBrains tool before you submit.** Required examples: WebStorm, IntelliJ IDEA, Rider, PyCharm, DataGrip, JetBrains Air, or Junie. Rider is recommended for Category 3, but a JavaScript game is a natural fit for WebStorm.
   - Exact quick step: install or open **WebStorm** (or IntelliJ IDEA), choose **Open**, and open the `Trytrygame` folder. Wait for indexing. Open `index.html`, `js/game.js`, and `js/main.js`. Run a quick inspect or reformat if you want a real polish pass. Start the page with the IDE’s built-in browser or a local static server and play both Story Mode and Booth Challenge in **EN** and **繁中**.
   - Optional supporting evidence the rules encourage: after the IDE has created them, you may commit the real `.idea` / `.junie` / `.air` folder. Do **not** fabricate those files.
   - Then edit the Devpost “How we built it” text so it names the JetBrains tool you actually used and what you did with it.
3. **Merge or otherwise publish** the booth + bilingual work, then confirm https://xieyaozhong.github.io/Trytrygame/ loads on a phone and a laptop.
4. **Playtest** Story Mode through the temple boss, and play at least one full Booth Challenge through the leaderboard.
5. **Record** the YouTube video from the script above. Keep it under 3 minutes. Set it to Public.
6. **Fill Devpost in English:** project name, description, methodology, repo URL, live demo URL, video URL, Category 3.
7. Confirm the repo is **public**, the **MIT LICENSE** is visible, and the README explains how to run the game.
8. Submit before **January 12, 2027, 11:00am PST** / **January 13, 2027, 03:00 Taipei**.
9. Optional bonus prize: only write an AI workflow story if you actually used Junie, Air, or another eligible JetBrains AI tool and can describe that real process.

## Local run

```bash
python3 -m http.server 8080
```

Open `http://127.0.0.1:8080/`. No build step.
