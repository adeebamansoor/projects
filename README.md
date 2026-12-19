# PathForge AI – Career & Skill Planner

PathForge AI is a responsive, full-stack career and learning planner built for university students, fresh graduates, and beginner software developers preparing for internships and junior roles.

> **Portfolio Demonstration Prototype:** This project is built as a portfolio demonstration prototype, not a production-ready commercial application. It does **not** include user accounts, a cloud database, payment processing, or multi-tenant security controls. All personal progress is saved locally in your browser via `localStorage`.

---

## Features

- **Dashboard Overview** — Welcome banner, selected career goal, overall roadmap completion percentage, weekly study budget, active daily goals, skills overview, 12-week progress chart, and recommended next steps.
- **Profile Setup** — Collects optional name, education level, target career role (7 supported roles), experience level (`Beginner`, `Intermediate`, `Advanced`), daily available study hours, preferred learning language, known programming languages, and current technical skills.
- **Skill Gap Analysis** — Maps existing strengths and prioritizes missing skills from Beginner to Advanced with concise explanations, estimated study hours, a recommended starting sequence, and interactive **Mark as learned** toggles.
- **Realistic 12-Week Roadmap** — Paces learning around the user's daily available hours (6 active study days + 1 light review day per week). Includes phase filters (`Foundation`, `Core Skills`, `Applied Projects`, `Interview & Portfolio`), weekly topics, exercises, assignments, and recommended projects.
- **Daily Learning Planner** — Splits every week into Day 1–Day 7 tasks with estimated durations, filters (`All`, `Remaining`, `Completed`), and interactive checkboxes.
- **Portfolio Project Recommendations** — Practical, level-matched project ideas with required technologies, learning outcomes, core features, and interactive step-by-step checklists.
- **Progress Tracking** — Tracks completed vs. pending tasks, weekly completion percentages, project milestones, learned skills, JSON summary export, and safe inline reset confirmation.
- **Reliable Offline Demo Mode** — Works completely without a Gemini API key or internet access to Gemini. All sample plans, skill analyses, roadmaps, and projects are clearly labeled as **Demonstration Data · Offline Demo**.
- **Error Handling & Resilience** — Includes a React Error Boundary (preventing blank screens), request timeouts, browser offline detection, rate limiting, and one-click switching to Offline Demo Mode while preserving saved progress whenever possible.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons
- **Backend:** Node.js, Express
- **AI Integration (Optional):** Google Gen AI SDK (`@google/genai`) called exclusively server-side via `ai.interactions.create`
- **Local Persistence:** Browser `localStorage` (stores profile preferences, active plan, and study progress — never API keys)

---

## Project Structure

```text
├── .env.example              # Safe environment variable template (no real secrets)
├── .gitignore                # Ignores node_modules, dist, build artifacts, and .env files
├── index.html                # App entry HTML, fonts, and metadata
├── metadata.json             # App name, description, and capability flags
├── package.json              # Scripts and dependencies
├── server.ts                 # Express backend + server-side Gemini API proxy + Vite middleware
├── vite.config.ts            # Vite bundler configuration
└── src/
    ├── App.tsx               # App shell, navigation, offline/error handling, state sync
    ├── index.css             # Tailwind CSS v4 theme and base dark-navy styles
    ├── main.tsx              # React entry wrapped with ErrorBoundary
    ├── types.ts              # Shared TypeScript interfaces and option lists
    ├── assets/images/        # Generated architectural dashboard visual
    ├── components/
    │   ├── DailyPlannerView.tsx
    │   ├── DashboardView.tsx
    │   ├── ErrorBoundary.tsx # Prevents blank screens and preserves local progress
    │   ├── ProfileView.tsx
    │   ├── ProgressView.tsx
    │   ├── ProjectsView.tsx
    │   ├── RoadmapView.tsx
    │   ├── SkillGapView.tsx
    │   └── SourceBanner.tsx  # Clearly distinguishes Demonstration Data vs Live AI
    ├── data/
    │   └── demoPlans.ts      # Built-in realistic sample plans for Offline Demo Mode
    └── lib/
        ├── api.ts            # Fetch wrapper with timeouts, offline checks, and error mapping
        └── storage.ts        # Validated localStorage persistence helpers
```

---

## Getting Started (Local Setup)

### 1. Prerequisites
- Node.js `v22+` (or `v20+` with `tsx` for development)
- npm

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables (Optional)
PathForge AI runs immediately in **Offline Demo Mode** without an API key.

To enable **Live Gemini AI** plan generation locally:
1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Open `.env` and add your server-side Gemini API key:
   ```env
   GEMINI_API_KEY="your_real_gemini_api_key"
   ```
3. Never commit `.env` to GitHub (`.gitignore` excludes all `.env*` files except `.env.example`).

### 4. Run in Development
```bash
npm run dev
```
The app and backend API start together at `http://localhost:3000`.

### 5. Build & Type-Check
```bash
npm run lint
npm run build
```

To run the production build locally:
```bash
NODE_ENV=production npm start
```

---

## Security Practices

- **Server-Side AI Proxy:** `@google/genai` is imported and initialized exclusively inside `server.ts`. The frontend calls `/api/analyze-skills`, `/api/generate-roadmap`, and `/api/recommend-projects`.
- **No Exposed Secrets:** `GEMINI_API_KEY` is read only from server `process.env` and is never sent to browser JavaScript, saved in `localStorage`, or committed to Git.
- **Input Validation:** Request bodies, career roles, experience levels, string lengths, array sizes, and study hours are validated and bounded on the server.
- **Rate Limiting & Payload Limits:** AI routes use an in-memory per-IP sliding window limit (20 requests per 10 minutes) and a `64kb` JSON body limit.
- **Safe Error Responses:** Missing keys, quota limits (`429`), network issues, and timeouts return clear, beginner-friendly messages with an option to continue in Offline Demo Mode.

---

## Backend API Endpoints

| Method | Route | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Returns server status and whether `GEMINI_API_KEY` is configured (`true`/`false`, never the key itself). |
| `POST` | `/api/analyze-skills` | Generates prioritized skill gap analysis for the submitted profile. |
| `POST` | `/api/generate-roadmap` | Generates a realistic 12-week roadmap with Day 1–7 tasks. |
| `POST` | `/api/recommend-projects` | Recommends 4 portfolio projects matched to the user's level. |

---

## Known Limitations

- **Portfolio Prototype Only:** Designed to showcase full-stack engineering, AI integration, and resilient UX — not intended for commercial production use without further hardening.
- **Local Browser Storage:** Progress and saved plans live only in the current browser's `localStorage`. Clearing site data removes progress; switching devices does not sync automatically.
- **No User Authentication:** There are no user accounts, logins, or cloud databases.
- **In-Memory Rate Limiting:** Server rate limits reset when the server restarts and are not shared across multiple container instances.
- **Demo Mode Content:** Offline Demo plans are curated static samples tailored by career track (Web/Software vs. Python/Data/AI) and study hours — they are not generated by live AI.

---

## License

Built for educational and portfolio demonstration purposes.
