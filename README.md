# Vancel Web

The Vancel marketing website — featuring a kinetic brand intro, scroll-driven 3D walkthrough (`Three.js` + `GSAP ScrollTrigger` + `Lenis`), interactive WebGL silk backdrop (`ogl`), and a responsive enterprise landing page.

## Tech Stack

- **Framework:** React 19 + TypeScript + Vite 8
- **Styling:** Tailwind CSS 3 + PostCSS
- **3D & Shaders:** Three.js, OGL (`PatternWaves`), Spline Runtime
- **Motion & Scroll:** GSAP (`ScrollTrigger`), Lenis smooth scrolling
- **Icons:** Lucide React
- **Linting:** Oxlint

## Prerequisites

Make sure these are installed on your computer:

- **Git** — [git-scm.com](https://git-scm.com/)
- **Node.js 18+** (LTS recommended) and **npm 9+** — [nodejs.org](https://nodejs.org/)

To verify your versions:

```bash
node -v
npm -v
```

## Quick Setup (Run Locally)

### 1. Clone the repository

```bash
git clone https://github.com/Vancel-Technologies/vancel_website_rs.git
cd vancel_website_rs
```

### 2. Install exact dependencies

```bash
npm ci
```

### 3. Start the development server

```bash
npm run dev
```

Open the local URL printed in the terminal (default: `http://localhost:5173`).

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local development server with hot reload (HMR) |
| `npm run lint` | Run Oxlint across all source files |
| `npm run typecheck` | Run TypeScript type checking without emitting files |
| `npm run build` | Type-check (`tsc -b`) and build for production into `dist/` |
| `npm run check` | Run lint and production build together |
| `npm run preview` | Preview the production build locally |

## Production Build Check

Before pushing changes, run:

```bash
npm run check
npm run preview
```

## Project Structure

```text
├── public/assets/          # Brand marks, imagery, and static media
├── src/
│   ├── components/
│   │   ├── AwakeningIntro.tsx   # Scroll-driven 3D studio walkthrough
│   │   ├── VancelLogoIntro.tsx  # Kinetic brand intro & PatternWaves backdrop
│   │   ├── PatternWaves.tsx     # Interactive OGL shader silk background
│   │   ├── HeroSection.tsx      # Dark Hero + 3D stacked card deck
│   │   ├── Navbar.tsx           # Responsive dark navigation bar
│   │   └── intro/               # Modular Three.js camera, lighting, humanoid & FX
│   ├── config/             # Optional Spline scene configuration
│   ├── content/            # Homepage copy and navigation data
│   ├── hooks/              # Custom hooks (e.g. useReducedMotion)
│   ├── App.tsx             # Root layout, Lenis & GSAP wiring
│   └── main.tsx            # Entry point
├── index.html              # Document metadata & Google Fonts
├── package.json
├── package-lock.json
└── vite.config.ts
```

## Troubleshooting

- **`npm ci` fails:** Make sure you are on Node.js 18+ and run `npm install` once if needed.
- **Port `5173` is already in use:** Run `npm run dev -- --port 3000`.
- **Blank 3D canvas / WebGL errors:** Ensure hardware acceleration is enabled in your browser.

## Notes

- Respects `prefers-reduced-motion` across the intro and scroll animations.
- Build output (`dist/`), dependencies (`node_modules/`), and local environment files (`.env*`) are excluded via `.gitignore`.
