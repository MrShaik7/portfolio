# Sameer's Drive 🚗

A game-themed portfolio for **Shaik Sameer Ahamad**. Drive a small low-poly car around a miniature city-garden island. Each landmark is a portfolio section. Drive into its glowing ring and an info panel slides in.

Front-end only: **React + Vite + TypeScript**, **React Three Fiber / drei** for 3D, **Rapier** for physics, **Zustand** for state, and **Framer Motion** for panels. There's no backend or database, and every model is built from boxes, cylinders, cones and spheres.

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173
```

```bash
npm run build      # type-check + production build into dist/
npm run preview    # serve the production build locally
```

Needs Node 18+.

## Editing content

All text lives in **[`src/data/portfolio.ts`](src/data/portfolio.ts)**:

- `profile` holds your name, headline, summary, email and social links.
- `sections` has one entry per landmark, with a title, subtitle, period, bullets, links and colour.
- `skillGroups` lists the skill categories. They're shown in the Skills panel and as collectible cubes on the road to the Skills Workshop.

The 3D world, panels, minimap, quest tracker and 2D view all read from this file. Replace `public/resume.pdf` to update the downloadable resume.

## Controls

| Action | Keyboard | Touch |
|---|---|---|
| Drive | `W A S D` / arrow keys | Joystick |
| Brake | `Space` | Brake button |
| Reset car | `R` | ↺ button |
| Day / night | `N` | ☀️ / 🌙 button |
| Close panel | `Esc` | ✕ |

## Features

- 8 landmarks: Start Garage, Sanofi Lab Tower, Gen-AI Observatory, Webstore Market, Skills Workshop, Trophy Park, University Campus and Post Office.
- A quest tracker ("Sections discovered: 3/8"). Visiting all 8 triggers confetti and a "Let's talk →" banner.
- A minimap, road arrows, direction signs and a floating chevron that points to the nearest undiscovered landmark.
- Skill power-up cubes that pop a toast with their category when you drive through them.
- A day/night toggle with streetlights and headlights.
- Optional WebAudio engine hum and blips, **muted by default**.
- **Accessibility:** a "Skip the game" button opens a clean, scrollable 2D page. This view is also used automatically when `prefers-reduced-motion` is set or WebGL is unavailable. Panels are keyboard reachable and announced with `aria-live`.
- **Performance:** the 3D bundle (three.js + Rapier WASM, about 1 MB gzipped) is lazy-loaded, so the 2D view stays light. The renderer lowers resolution automatically when the frame rate drops.

## Project structure

```
src/
  data/portfolio.ts     ← all content
  store/game.ts         ← Zustand store + per-frame car/input state
  scene/
    World.tsx           ← canvas, lights, ground, roads, trees, fence, keyboard
    Car.tsx             ← physics car + chase camera
    Landmarks.tsx       ← primitive models for each landmark + start gantry
    Zones.tsx           ← zone rings, zone detection, skill cubes, guide arrow
    layout.ts           ← positions of everything on the island
  ui/
    Intro.tsx  HUD.tsx  Panel.tsx  Minimap.tsx  Fallback2D.tsx
    Joystick.tsx  Confetti.tsx  SectionContent.tsx
  lib/                  ← sound, label textures, environment checks
```

## Deploy

The build is a static site in `dist/`. `vite.config.ts` uses `base: './'`, so it works from any sub-path.

### Vercel
1. Import the repo in Vercel.
2. Framework preset: **Vite**. Build command: `npm run build`. Output directory: `dist`.

### GitHub Pages
A workflow is included at [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml).

1. Push the repo to GitHub (branch `main`).
2. Go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
3. Every push to `main` builds and publishes the site to `https://<user>.github.io/<repo>/`.
