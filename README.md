# ⚔️ TypeFight

**Every word is a weapon. Every sentence is a battle.**

TypeFight is a single-player typing game that turns typing practice into an interactive combat experience. Fight against five increasingly challenging opponents, improve your typing speed and accuracy, build combos, and defeat the final boss.

Whether you're a beginner or an experienced typist, TypeFight makes practising your typing skills more engaging.

## 🎮 Features

- **Learn with Fun:** Battle through five unique fighters, each with increasing difficulty.
- **Three Difficulty Levels:** Choose between Basic, Medium, and Advanced typing challenges.
- **Typing Speed Test:** Test your typing speed with dedicated 1-minute and 3-minute challenges.
- **Performance Tracking:** Monitor your WPM, accuracy, mistakes, and overall score.
- **Theme Switching:** Choose between two carefully designed colour themes:
  - 🌌 Midnight Slate
  - ☁️ Porcelain
- **Global Leaderboards:** Top 50 runs for Endless Mode and Survival, stored in a Cloudflare Worker (`server/`).
- **Character Customization & Modes:** Character presets, Custom paragraph runs, and seamless Survival runs with boss fights.

## 🕹️ How to Play

1. Open TypeFight and start a new game.
2. Choose your preferred difficulty.
3. A sentence will appear on the screen.
4. Type the sentence as accurately and quickly as possible.
5. Complete sentences to attack your opponent.
6. Build combos and land critical hits by maintaining perfect accuracy.
7. Defeat all five fighters to complete the campaign.

You can also choose the Speed Test mode to measure your typing speed over 1 or 3 minutes.

## 🏆 Difficulty Levels

| Difficulty | Description |
|---|---|
| Basic | Short, lowercase everyday words and simple sentences. |
| Medium | Complete sentences with capital letters and punctuation. |
| Advanced | Longer sentences with numbers, quotes, and challenging punctuation. |

## ⚙️ Built With

- **HTML5** – Game structure
- **CSS3** – Styling, layouts, animations, and themes
- **JavaScript** – Game logic, combat system, typing detection, and scoring
- **Web Audio API** – Sound effects
- **Google Fonts** – Sora and JetBrains Mono


## 🚀 Getting Started

TypeFight runs directly in your web browser.

## 🏆 Global Leaderboard Setup

The leaderboard lives in `server/` as a Cloudflare Worker with one SQLite-backed Durable Object (free plan friendly, no database to provision).

1. `cd server`
2. `npm install`
3. `npx wrangler login` (first time only)
4. `npx wrangler deploy`
5. Copy the printed `https://typefight-leaderboard.<your-subdomain>.workers.dev` URL into `LEADERBOARD_API_URL` near the leaderboard code in `index.html`.

Without step 5 the leaderboard screen still opens but shows "server isn't connected yet" and scores are not posted.

Local testing: run `npx wrangler dev` in `server/`, then set `LEADERBOARD_API_URL = "http://127.0.0.1:8787"` temporarily (or set `window.TF_LEADERBOARD_API` before the script runs).

API:
- `GET /scores?mode=endless|survival&limit=50` — top scores.
- `POST /scores` — `{mode, name, score, wave, enemies, bosses, wpm, accuracy}` for Endless, `{mode:"survival", name, enemies, bosses, wpm, accuracy}` for Survival. One best entry is kept per player name per mode.

## 📌 Project Status

TypeFight is currently a single-player typing game.

The focus is on making typing practice more interactive through combat mechanics, progression, performance tracking, and a polished user interface.

## 💡 Future Improvements

Some possible directions for future development:

- More fighters and campaign stages.
- Additional typing challenges.
- More customisation options.
- Making the game multiplayer to compete with your friend and have even more fun

## 📄 License

No license has been specified yet.
