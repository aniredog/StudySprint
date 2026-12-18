# StudySprint — Smart Study Planner (IAIB 2026)

**Make every study session count.**

StudySprint is a browser-based smart study planner built for the **IAIB 2026 Education** competition. It helps students log study sessions, monitor subject-wise consistency, identify weaker or neglected subjects, and track weekly study goals—working immediately in any browser with **zero login, zero account creation, and zero backend dependencies**.

- **Public Live URL:** *(Pending deployment — deploy `dist/` via Vercel, Netlify, or Cloudflare Pages using the instructions below and add your live URL here)*
- **GitHub Repository:** *(Pending push — see `STUDYSPRINT_SUBMISSION_REPORT.md` for exact `git remote add` & `git push` commands)*

---

## Key Features

- **Cinematic 4-Segment Logo Opening Animation**:
  - Four independent geometric SVG segments enter from the four screen corners along curved trajectories, converge with a magnetic snap and diagonal light sweep, reveal the `StudySprint` wordmark and tagline (`Make every study session count.`), and transition into the entry screen.
  - Includes **Skip Intro**, a persistent **Skip intro on return** toggle, and full `prefers-reduced-motion` support.
- **Cosmic Spatial-Glass Interface & 3D Parallax**:
  - Deep black and midnight-navy space layered with white nebula clouds, violet/icy-blue corner lighting, translucent flowing ribbons, and pointer-driven 3D parallax (`useSpatialParallax`).
  - Multi-layered frosted-glass surfaces (`backdrop-filter: blur(24px)`) with masked gradient borders and 3D hover tilt.
- **Dual-Path Local Entry Experience (No Login Required)**:
  - **New Student (`Get Started`)**: Guides first-time students through optional display name, subject selection (with custom subjects), and validated weekly study-hours goal (`1–80` hours).
  - **Returning Student (`Continue`)**: Restores the locally saved profile from `localStorage` directly into the dashboard—or gracefully falls back to initial setup if no local profile exists yet.
  - **Explore Sample Dashboard**: Loads clearly flagged (`isSample: true`) demo sessions so reviewers can explore analytics immediately without polluting real user history.
- **Live Study Dashboard & Analytics**:
  - **Last 7 Days**: Rolling 7-day total study time in hours and minutes.
  - **Weekly Goal**: Rolling 7-day ("This week": today and the 6 days before it) progress bar, completed time, percentage, and remaining hours.
  - **Weakest Subject**: Identifies the subject with the lowest average recorded confidence rating (`1–5`), with graceful empty states.
  - **Subject-wise Study Chart**: Interactive Recharts bar chart with custom frosted-glass tooltips.
  - **Neglected Subjects**: Lists subjects not studied in the last 3+ days with 1-click session logging.
  - **Sprint Focus Timer (Optional Bonus)**: Built-in `25m` / `45m` / `60m` focus sprint timer that logs completed study sessions directly to your history.
- **Study Session Management (CRUD + Search & Filter)**:
  - Add, edit, and delete sessions with date, subject, positive duration in minutes (`1–1440`), confidence rating (`1–5`), and optional notes.
  - Newest-first sorting, real-time search, subject filter, and date-range filters (`All dates`, `Last 7 days`, `Last 30 days`, and `Custom range` From/To), plus confirmation dialogs for destructive actions.
- **Dynamic Smart Alerts**:
  - **Inactive Subject Alert**: Dynamically detects subjects with no logged session in the last 3+ days (or not yet started) from actual saved dates.
  - **Weekly Goal Alert**: Dynamically calculates remaining hours to reach the weekly target or celebrates goal completion.

---

## Screenshots

| 1. Cinematic Opening | 2. Welcome & Entry Selection |
| :---: | :---: |
| ![Cinematic Opening](docs/screenshots/01-cinematic-opening.png) | ![Welcome & Entry Selection](docs/screenshots/02-welcome-entry.png) |

| 3. Main Dashboard | 4. Study-Session History |
| :---: | :---: |
| ![Main Dashboard](docs/screenshots/03-main-dashboard.png) | ![Study-Session History](docs/screenshots/04-session-history.png) |

| 5. Add / Edit Session Modal | 6. Subject-Wise Analytics Chart |
| :---: | :---: |
| ![Add / Edit Session Modal](docs/screenshots/05-add-edit-session.png) | ![Subject-Wise Analytics Chart](docs/screenshots/06-analytics-chart.png) |

| 7. Weekly Goals & Smart Alerts | 8. Mobile Application View |
| :---: | :---: |
| ![Weekly Goals & Smart Alerts](docs/screenshots/07-weekly-goals-alerts.png) | ![Mobile Application View](docs/screenshots/08-mobile-view.png) |

---

## Technology Stack

- **Framework & Language**: React 18, TypeScript 5, Vite 6
- **Styling**: Tailwind CSS 3 + custom multi-layered frosted-glass CSS (`src/styles/glass.css`, `src/styles/motion.css`)
- **Motion & 3D Parallax**: Framer Motion (`useMotionValue`, `useSpring`, `useTransform`)
- **Charts**: Recharts
- **Icons**: Lucide React
- **Testing & Linting**: Vitest, ESLint, TypeScript (`tsc -b`)
- **Hosting Configs**: `vercel.json` and `netlify.toml` (SPA fallback routing included)

---

## Installation & Local Development

```bash
# 1. Install dependencies
npm install

# 2. Start local development server
npm run dev

# 3. Run unit tests
npm test

# 4. Run ESLint
npm run lint

# 5. Build for production
npm run build

# 6. Preview production build locally
npm run preview
```

---

## Data Storage & Privacy

- **100% Browser-Local Storage**: All student preferences, tracked subjects, weekly goals, intro preferences, and study sessions are stored locally in your browser's `localStorage` under versioned keys (`studysprint.preferences.v1`, `studysprint.sessions.v1`, `studysprint.intro.v1`).
- **No Cross-Device Sync**: Because StudySprint has no backend server, authentication, or cloud database, data stays strictly on the device and browser profile where it was created and is **not synchronized across devices** or incognito sessions.
- **Resilience & Reset**: Corrupted `localStorage` entries are safely caught and sanitized. Students can reset all local data at any time via **Preferences → Reset all local data** (protected by a confirmation dialog).

---

## Deployment

Pre-configured static hosting files are included:
- **Vercel** (`vercel.json`): Build command `npm run build`, output directory `dist`, SPA rewrite `/(.*) -> /index.html`.
- **Netlify** (`netlify.toml`): Build command `npm run build`, publish directory `dist`, SPA redirect `/* -> /index.html 200`.
- **Cloudflare Pages**: Build command `npm run build`, build output directory `dist`.

---

## External Tools & AI-Assisted Development Disclosure

- **Open-Source Libraries**: `react`, `react-dom`, `framer-motion`, `recharts`, `lucide-react`, `tailwindcss`, `typescript`, `vite`, `vitest`, `eslint`, `playwright-core`.
- **Design Inspiration**: Visual lighting and frosted-glass techniques were researched from [CodeXr UI](https://codexrui.com/) (documented in `STUDYSPRINT_CODEXR_RESEARCH.md`) and adapted into an original StudySprint design.
- **AI Assistance**: Built and verified with Antigravity AI coding assistance for architecture, UI/motion implementation, unit tests, and automated Playwright production QA.
