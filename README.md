# Labyrinth Quest

A fast, glowing maze game with **10,000 procedurally generated levels**. Every level is seeded, so the same level always generates the same maze on a given screen size, and difficulty ramps up the further you go. Inspired by the tiny maze game on kids' toy cameras, rebuilt with modern visuals and gameplay.

**Live demo:** `https://farelbayone.github.io/labyrinth-quest/`

## Features

- 10,000 levels, deterministic and seeded (same level = same maze for everyone)
- Progressive difficulty: mazes grow up to 40×26 cells, shortcuts disappear, paths get longer and more winding
- Fog of war from level 30, with a vision radius that keeps shrinking up to level 10,000
- 1–3 star rating based on how close your route is to the shortest path
- Hint system (3 per level), restart, and jump-to-level
- Keyboard (arrows / WASD), swipe, and on-screen D-pad controls
- Progress saved automatically in `localStorage`
- Optional full-stack mode: a dependency-free Node.js server with a JSON-backed leaderboard

## Project structure

```
index.html     page markup
style.css      styles
game.js        game engine (maze generation, rendering, input, leaderboard client)
server.js      optional Node.js backend (static hosting + /api/scores)
package.json   npm metadata
```

## Run locally

Static only (no leaderboard server):

```bash
npx serve .
```

Full-stack (game + leaderboard API):

```bash
npm start
# open http://localhost:3000
```

## Deploy

**GitHub Pages (static):** push the repo, go to *Settings → Pages*, choose the `main` branch and the `/ (root)` folder. GitHub Pages only hosts static files, so the leaderboard automatically falls back to showing each player's local best.

**Full-stack:** deploy the repo to any Node.js host (Render, Railway, Fly.io, a VPS). It needs no build step: the start command is `npm start`. To keep the frontend on GitHub Pages and the API elsewhere, set your backend URL in `index.html`:

```html
<script>window.MAZE_API_URL = "https://your-backend.example.com";</script>
```

## API

| Method | Endpoint      | Description                                              |
|--------|---------------|----------------------------------------------------------|
| GET    | `/api/scores` | Top 10 players by highest level reached                  |
| POST   | `/api/scores` | Submit `{ "name": string, "level": 1-10000, "time": s }` |

Scores are stored in `scores.json` (git-ignored). This is a casual leaderboard: scores are reported by the client and not verified against cheating, and data on free hosts with ephemeral disks may reset on restart.

## Tech

Vanilla JavaScript, HTML5 Canvas, Web Audio, and Node.js (core modules only).

## License

MIT © 2026 Farel Bayone Meijabar
