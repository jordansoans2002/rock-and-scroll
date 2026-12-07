# Rock and Scroll: legacy documentation

> **Legacy:** this describes the app as it was before the rebuild (commit `5e8526e`). It's kept for reference only. It is **not** a source of requirements or design decisions for the rebuild; see [../features/](../features/README.md) and [../roadmap.md](../roadmap.md).
>
> After this snapshot, the simpler bugs listed in [review.md](review.md) were fixed as stopgaps to keep the legacy app usable until the rebuild ships (see git history after `5e8526e`).

Rock and Scroll is a web app for building **song-lyric PowerPoint decks** for church services. You paste lyrics for one or more songs, in up to two languages (for example English and Hindi). You pick how the lyrics split into slides and how they look, preview the slides, and download a single `.pptx` file with a title slide plus lyric slides for every song.

| Doc | What it covers |
| --- | --- |
| [functionality.md](functionality.md) | What the app does from a user's point of view: workflow, every setting, how lyrics are split into slides, slide layout rules, limits |
| [architecture.md](architecture.md) | Tech stack, repo layout, frontend/backend/shared design, API contract, build and deployment |
| [review.md](review.md) | Assessment of the tech stack and design, known bugs, and recommendations, in priority order |

## At a glance

- **Monorepo** (pnpm workspaces): `frontend/` (React 19 + Vite), `backend/` (Fastify 5 + pptxgenjs), `shared/` (types, defaults, and the slide-splitting and layout logic used by both).
- **One API endpoint**: `POST /api/v1/presentations/create`. It takes songs and settings as JSON and returns a `.pptx` binary.
- **No database and no auth.** Songs live only in browser memory. Presentation settings and default song settings are saved to `localStorage`.
- **Hosting** (AWS `ap-south-1`): the frontend is on S3 (behind CloudFront in production). The backend runs on EC2 behind nginx and systemd. GitHub Actions deploys it using self-hosted runners: `main` deploys to production and `staging` deploys to staging.
