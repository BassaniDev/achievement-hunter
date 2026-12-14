# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Achievement Hunter: a React web app to track and guide Steam 100% achievement runs. First game: Baldur's Gate 3 (appid 1086940, 54 achievements). The UI and guide text are in PT-BR. Achievement titles show the official PT-BR name with the English name in parentheses.

## Commands

- `npm run dev`: dev server (Vite, http://localhost:5173)
- `npm run build`: type-check (`tsc -b`) + production build to `dist/`
- `npm run lint`: ESLint (the config in `eslint.config.js` only covers `*.ts`/`*.tsx`)
- `npm test`: Vitest, single run (jsdom)
- Single test file: `npx vitest run src/lib/filterAchievements.test.ts`; single test by name: `npx vitest run -t "busca"`
- `npm run steam:fetch -- <appId> <gameId>`: pulls official names, descriptions (EN + PT-BR), icons and apiNames from the public Steam stats page into `src/data/games/<gameId>/achievements.json`. Existing guides and reviewed descriptions are preserved, matched by `steamApiName`.
  - The script reads JSON embedded in the page's `<script>` tags, so it breaks if Steam changes the page layout.
  - PT-BR text needs the `Steam_Language=brazilian` cookie. `?l=brazilian` alone still returns English.

## Git, GitHub and deploy (standing instruction from the user)

- Repository: https://github.com/BassaniDev/achievement-hunter (branch `main`).
- Live site (GitHub Pages): https://bassanidev.github.io/achievement-hunter/
- **The user wants every project change pushed to GitHub automatically.** This is a durable authorization, so no need to ask each time. Whenever a task changes files in this repo:
  1. Run `npm run lint`, `npm test` and `npm run build`. If any fails, fix it, or stop and report to the user without pushing.
  2. Commit straight to `main` (no feature branch or PR) with a short message in Portuguese describing the change, ending with the attribution trailer from the system reminder.
  3. Run `git push origin main`. The push triggers the deploy.
  4. Check the deploy with `gh run list --limit 1`, or `gh run watch <id> --exit-status`, and tell the user whether the site updated.
- Deploy: `.github/workflows/deploy.yml` runs on every push to `main`. It runs `npm ci`, lint, tests, then a build with `BASE_PATH=/<repo>/`, copies `index.html` to `404.html` (SPA fallback for deep links like `/achievement-hunter/bg3`), and publishes to Pages.
- The base path comes from the `BASE_PATH` env var in `vite.config.ts` (defaults to `/`). `main.tsx` passes `import.meta.env.BASE_URL` as the router `basename`. Use `import.meta.env.BASE_URL` for in-app absolute URLs to `public/` assets.
- Local subpath build test from Git Bash: `MSYS_NO_PATHCONV=1 MSYS2_ENV_CONV_EXCL='*' BASE_PATH=/achievement-hunter/ npm run build`. Without those vars, Git Bash rewrites the path to `C:/Program Files/Git/...`.
- `gh` is installed at `C:\Program Files\GitHub CLI\gh.exe` and may not be on PATH in older shells.

## Testing

- The Vitest config lives in `vite.config.ts`: jsdom, globals, and CSS Modules with non-scoped class names.
- `src/test/setup.ts` clears `localStorage` after every test.
- Page-level tests render `<App>` inside `MemoryRouter` + `ProgressProvider` (see `src/pages/GamePage.test.tsx`).

## Architecture

Stack: React 19 + TypeScript + Vite, react-router (`/:gameId`), CSS Modules plus theme tokens in `src/styles/theme.css`. There is no UI framework.

- **Data-driven, multi-game.** `src/types/game.ts` defines `Game`, `Achievement`, `Category`, `TagDef` and `ProgressState`. Each game is pure data in `src/data/games/<id>/` (`game.ts` holds metadata, categories, tags and the theme accent; `achievements.json` holds the achievements) and is registered in `src/data/games/index.ts`. Components never hardcode a game.
- **Routing and theming:** `App.tsx` maps `/:gameId` to `GamePage`, keyed by game id so switching games resets local UI state. `GamePage` sets the `--accent`/`--accent-soft` CSS variables from `game.theme`. The app uses `BrowserRouter`, so production hosting needs an SPA fallback to `index.html`.
- **Adding a game:** run `steam:fetch`, write `game.ts` (copy `bg3/game.ts`), fill in `category`/`tags`/`difficulty`/`missable`/`steps` in the JSON, and register the game. `src/data/games/games.test.ts` validates every registered game: unique ids, declared categories and tags, non-empty steps, and `missable` matching the `perdivel` tag.
- **Achievement `id` is the progress key.** Never rename an id after release, or users lose their saved progress.
- **Progress persistence** sits behind `ProgressRepository` (`src/services/progress/`). Its methods are async so a remote backend fits. The current implementation is `LocalStorageProgressRepository`, with key `ach-tracker:v1:progress:<gameId>`. Swap implementations only in `createProgressRepository()` (`services/progress/index.ts`). `ProgressProvider` (`src/context/`) injects the repository, and tests can pass their own.
- **Steam sync (not implemented yet):** `src/services/steam/SteamSyncProvider.ts` defines the contract and `mergeSteamUnlocks()`, which maps Steam `apiName` → `Achievement.steamApiName`, only adds unlocks and marks them `source: 'steam'`. A real provider needs a backend/proxy, because the Steam Web API needs a key and blocks browser CORS.
- **Filters** are pure functions in `src/lib/filterAchievements.ts` (accent-insensitive search over PT name, EN name and description; selected tags are ANDed). `useAchievementFilters` stores filter state in the URL query (`status`, `cat`, `tags`, `q`).
- `useProgress` keeps a ref of the latest state so rapid toggles never drop changes. It ignores writes until the initial load finishes, so it never overwrites saved progress with `{}`.
- The export/import backup format lives in `src/lib/progressFile.ts` (`format: 'ach-tracker-progress'`, `version: 1`, `gameId`).

## Content notes

Names, descriptions and icons are official Steam data. Guides are hand-written summaries. A few BG3 triggers are disputed in community sources (Repairing the Weave, Embrace Your Urge, Penny Pincher, Kill Two Birds With One Gnome), and their `tips` say so.
