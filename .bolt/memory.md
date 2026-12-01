# Project memory

## Product intent & audience

- **Placement Prep Tracker** — a study dashboard app for students/job seekers preparing for technical placement interviews.
- Covers a broad curriculum: DSA, algorithms, system design, company-wise prep, databases, OS, networking, behavioral, practice, and resources.
- Helps users track study progress per topic, log study sessions, and visualize focus time.

## Brand personality & voice

- Friendly, encouraging, study-companion tone (e.g., "Preparing your study dashboard...").
- Action-oriented and motivational; keeps user focused on progress.

## Visual design & UX direction

- **Framework:** Vite + React.
- **Layout:** Dashboard with sidebar navigation; tabs for different feature areas.
- **Animated loader:** Counter-rotating spinner rings + sliding gradient bar; replaces plain spinners for initial loading.
- **Study Timer UI:** Large circular timer with animated progress ring filling each minute; HH:MM:SS display; Start/Pause/Resume/Reset buttons with press animations; topic dropdown selector; "Save Session" button; weekly focus summary + recent sessions list (last 10).
- **Topic status model:** Topics track completed hours and status (Not Started → In Progress → Completed); saving a session auto-updates hours and status.
- Prefer polished micro-interactions and smooth animations.

## Decisions, constraints & rationale

- Study Timer built using existing `study-session` storage — no new table needed.
- **Interview question bank feature deferred** — database tool refused new table creation (possibly transient). Retry in a future turn.
- Build pipeline (Vite) used to verify changes; successful build is the validation gate.
- Feature additions should integrate into existing dashboard tab system rather than standalone pages.

## Open questions & assumptions

- Interview question bank still pending — needs new DB table; retry when database service allows table creation.
- Unclear whether DB table-creation issue is transient or a persistent limitation.
- Assumption: topic list is derived from the curriculum structure shown by the user (DSA topics, algorithms, system design, etc.).
- No `.bolt/prompt` exists yet; global instructions may be added later.