# TypeFight

**Every word is a weapon. Every sentence is a battle.**

TypeFight is a free, single-player typing game that runs entirely in your browser. Type the sentence on screen to attack, land critical hits by finishing a line without a mistake, build combos, and spend the coins you earn on new looks. There is no account, no build step, and no server: all progress is stored in your browser and the game keeps working offline after the first visit.

![TypeFight home screen](screenshots/home.png)

## Features

- **Practice Mode:** 13 fighters across Basic, Medium and Advanced tiers, plus a Custom tier where you paste your own paragraph. Each tier has its own stage records.
- **Story Mode:** A 13-level campaign across 4 regions with bosses, stars and milestone rewards.
- **Survival:** Endless escalation with a boss every eighth enemy and a coin-cost continue after a loss.
- **Last Orbit (Endless):** A neon tunnel shooter where typed words fire lasers. Draws from a 1,200+ word bank, with a separate list of 468 short words for its lanes.
- **Speed Test:** 1-minute and 3-minute tests plus custom durations (30 seconds to 15 minutes). The timer starts with your first keystroke and can be paused with `Esc`. The passage bank holds 214 sentences.
- **Lessons:** Short, clean drills grouped into three courses. Each lesson is six lines and tracks a personal best WPM and accuracy.
- **Weak-key drill:** The dashboard shows a per-letter accuracy heatmap and can generate a short drill from your six weakest letters.
- **Fight content:** 662 typeable sentences across 21 groups (basic, medium and advanced), balanced three groups per tier per content set.
- **Character identities:** Every playable character has a bounded passive (damage or defence bonus), a signature special, a combo style, an arena aura and a victory animation. All 18 playable fighters change looks, HP pools and passives, never the typing rules.
- **Customize:** Live fighter preview, the full roster grid, and a custom look editor (hair, skin tone, outfit, pants, glow/gloves). The equipped-loadout panel shows HP and links to the matching shop category.
- **Shop and loot crates:** Spend coins on characters, victory animations and auras; earn diamonds from bosses; open the free daily crate and the epic crate; fragments unlock skins automatically.
- **Achievements:** 43 achievements across 5 categories and 6 rarities, with progress tracking, filters and secret unlocks.
- **Themes:** 10 themes: 4 pixel themes (Pixelated, Game Boy, Amber CRT, Neon Berry) and 6 classic themes (Midnight Arcade, Porcelain, Porcelain Dark, Ember, Sakura, Synthwave). Pixelated is the default, and pixel themes apply a consistent 8-bit arcade styling across every screen. The header sun/moon button cycles themes; Settings shows all ten in one panel split into Pixel and Classic groups. Lessons use their own scoped type pairing (Fraunces for headings and lesson titles, Instrument Sans for copy, JetBrains Mono for keys and stats) so the drills read cleanly in every theme.
- **Arenas:** Four fight backdrops: Default, Minecraft, Spaceship and Neon.
- **Offline and installable:** A web app manifest, maskable icons and a service worker precache the app shell, so the game reloads without a network connection after the first visit.
- **Backup and reset:** Settings > Backup exports your profile, records, story progress, cosmetics and settings to a JSON file and restores them on any device. Settings > Reset is the last panel on the page and stays locked until you type `I confirm to reset` exactly.
- **Accessibility:** Keyboard navigation, visible focus styles, semantic landmarks, ARIA labels on live regions and controls, `Esc` shortcuts, a reduce-motion setting that respects `prefers-reduced-motion`, and sound/hints toggles.

## Screenshots

| Home | Lessons |
| --- | --- |
| ![Home hub](screenshots/home.png) | ![Lessons](screenshots/lessons.png) |

| Dashboard with key accuracy heatmap | Lesson in progress |
| --- | --- |
| ![Dashboard](screenshots/dashboard.png) | ![Lesson](screenshots/lesson.png) |

| Settings (Backup above Reset) | Story map |
| --- | --- |
| ![Settings](screenshots/settings.png) | ![Story map](screenshots/story-map.png) |

## How to Play

1. Open TypeFight and choose **Play** (Practice, Story, Survival or Last Orbit), **Collection** (Customize, Shop, Crates, Achievements) or **Profile** (dashboard, lessons, stats). **Speed Test** and **Lessons** sit directly under the Play button, with **Survival Mode** beside them.
2. In Practice, pick Basic, Medium or Advanced, or paste your own paragraph in Custom.
3. Type the sentence exactly as shown. Letters highlight as you type; a wrong key flashes and counts as a mistake.
4. Finish a sentence to attack. A sentence with zero mistakes lands a critical hit and a FLAWLESS SPECIAL; consecutive flawless sentences build a combo that multiplies damage.
5. Reduce the opponent's HP to zero before they do the same to you. Four mistakes in a row or about seven idle seconds trigger an enemy counter.
6. Press `Esc` during a fight, Speed Test or Last Orbit to pause. On a win or loss, press `Enter` to continue.

### Practice difficulty tiers

| Difficulty | Description |
| --- | --- |
| Basic | Short, lowercase everyday phrases with lower WPM goals and half-strength opponents. |
| Medium | Complete sentences with capital letters and punctuation. |
| Advanced | Longer sentences with numbers, quotes and challenging punctuation. |
| Custom | Your own pasted paragraph, split into sentences. |

### Lessons

| Course | Lessons | Focus |
| --- | --- | --- |
| Foundations | Home row, Home row words, Top row, Bottom row, All rows | Reach every row without looking down |
| Accuracy | Capitals, Punctuation, Numbers | Shift, symbols and the number row |
| Fluency | Common words, Everyday phrases | High-frequency words and real phrasing |

Finishing a lesson saves a personal best and adds a recent activity entry. Once a letter has at least 8 recorded keystrokes, Profile > Key accuracy shows its accuracy and the **Practice weak keys** button builds a fresh drill from your six weakest letters.

## Backup and Reset

- **Export backup** downloads `typefight-backup-YYYY-MM-DD.json` with the shape `{ "app": "TypeFight", "version": 1, "exportedAt": "...", "data": { "profile", "highScores", "story", "settings", "theme" } }`.
- **Import backup** validates the file (app marker, profile and size limit of 2 MB), saves it to local storage and reloads the game. Invalid files show an inline error and change nothing.
- **Reset everything** is the bottom-most panel in Settings. The button stays disabled until the confirmation field contains exactly `I confirm to reset` (case-sensitive). Reset clears the profile, high scores, story progress, settings and theme, then reloads.

## Offline and PWA

- `manifest.webmanifest` declares a standalone installable app with 192 and 512 PNG icons plus a maskable icon.
- `sw.js` precaches `index.html`, `lastorbit.js`, `storyfx.js`, the local fonts, the manifest and all icons. Pages use network-first with a cached fallback so updates land when online; static assets are served from the cache immediately and refreshed in the background.
- The service worker only registers on `http(s)`, so opening `index.html` directly from disk still works as a normal page.
- All fonts are self-hosted under `fonts/` (Bricolage Grotesque, Instrument Sans, Instrument Serif, Spline Sans Mono, plus Fraunces and JetBrains Mono for the Lessons screens); the page makes no third-party requests at runtime.
- `vercel.json` sets a strict Content-Security-Policy, security headers, no-cache for HTML and the service worker, and immutable caching for fonts and screenshots.

## Tech Stack

- **HTML5** single-page shell with static guide content kept outside the game container for search engines.
- **CSS3** with custom properties for themes and pixel styling, layout, animations and reduced-motion support.
- **Vanilla JavaScript** for the game loop, typing engine, canvas fight effects, Last Orbit, lessons, scoring and storage.
- **Web Audio API** for typed sound effects.
- **Canvas 2D** for fighters, arenas, crates, the story map card and Last Orbit.
- **Service Worker + Cache API** for offline support.
- **Self-hosted fonts** under the SIL Open Font License (`fonts/OFL.txt`).
- **No runtime dependencies and no build step.**

## Running Locally

Serve the folder with any static file server so the service worker and manifest can register:

```bash
cd TypeFight
python -m http.server 8765
# open http://127.0.0.1:8765/
```

Opening `index.html` directly also works, minus offline caching.

## Tests

Static regression checks use only Node's built-in test runner (Node 18+):

```bash
node --test tests/
```

The suite parses every inline script and companion script, verifies the self-hosted font links and files, validates the manifest and icons, checks every service worker precache entry exists, covers backup/reset ordering and the typed confirmation, checks vocabulary pools for balance, uniqueness and plain typeable text, checks the Speed Test and Endless word banks, verifies Last Orbit's word pools, validates the lessons data and key-stat helpers, and confirms the Vercel headers keep the CSP and cache rules. CI runs the same command on push and pull requests (`.github/workflows/ci.yml`).

## Project Structure

```
index.html                  App shell, styles, game logic, static guide
lastorbit.js                Last Orbit (Endless) canvas mode
storyfx.js                   Story-mode visual overrides
sw.js                       Service worker precache + runtime cache
manifest.webmanifest        PWA manifest
vercel.json                 Headers, CSP and cache rules
fonts/                      Self-hosted woff2 files, fonts.css, OFL.txt
screenshots/                README screenshots
tests/typefight.test.mjs    Node static regression tests
.github/workflows/ci.yml    CI workflow
```

## Project Status

TypeFight is an actively developed single-player typing game. Progress, unlocks and settings live in `localStorage` on your device; there is no online account or sync. Use Settings > Backup to move progress between browsers.

## License

Code and content are released under the MIT License (see `LICENSE`). Bundled fonts are licensed under the SIL Open Font License 1.1 (see `fonts/OFL.txt`).
