# Architecture and tech stack

> **Legacy:** this describes the app as it was before the rebuild (commit `5e8526e`). It's kept for reference only. It is **not** a source of requirements or design decisions for the rebuild; see [../features/](../features/README.md) and [../roadmap.md](../roadmap.md).

## 1. Tech stack

| Layer | Technology | Version | Notes |
| --- | --- | --- | --- |
| Package management | pnpm workspaces | 10.x | Root pins `pnpm@10.21.0`, backend pins `10.17.1`. `injectWorkspacePackages: true`. |
| Language | TypeScript | 5.9 | `strict` everywhere |
| Frontend framework | React | 19.1 | No router, no state library |
| Frontend build | Vite + `@vitejs/plugin-react-swc` | 7.1 | |
| Styling | CSS Modules + CSS custom properties | — | No component library |
| Frontend lint | ESLint 9 flat config, typescript-eslint, react-hooks, react-refresh | — | Vite template defaults |
| Backend framework | Fastify | 5.6 | Plugins: `@fastify/helmet`, `@fastify/cors`, `@fastify/rate-limit` |
| Validation | Zod | 4.1 | Backend only |
| PPTX generation | pptxgenjs | 4.0 | Backend; also listed in `shared` |
| Backend dev runner | tsx (`tsx watch`) | 4.20 | `ts-node-dev` is installed but unused |
| Runtime | Node.js | not pinned | No `engines` field and no `.nvmrc` |
| Hosting | AWS S3 (+ CloudFront), EC2, nginx, systemd | — | Region `ap-south-1` |
| CI/CD | GitHub Actions on self-hosted runners | — | Runner labels `production`, `stage` |
| Tests | — | — | None |

## 2. Repository layout

```
rock-and-scroll/
├── package.json            # workspace scripts (dev/build/clean)
├── pnpm-workspace.yaml
├── shared/                 # @rock-and-scroll/shared — compiled to CommonJS in dist/
│   └── src/
│       ├── config.ts               # limits: maxSongs 20, maxSlides 100, maxSlidesPerSong 50
│       ├── defaults/defaultSettings.ts
│       ├── types/settings.ts       # Song, SongSettings, PresentationSettings + const enums
│       ├── types/settingsMetadata.ts  # metadata that drives the settings UI
│       ├── types/layout.ts         # slide dimensions, TextLayout
│       ├── types/api.ts            # CreatePresentationRequest
│       └── utils/
│           ├── separateIntoSlides.ts  # lyrics → slide chunks
│           └── arrangeInSlide.ts      # chunk → text-box geometry
├── backend/src/
│   ├── index.ts            # bootstrap, listen on 0.0.0.0:PORT
│   ├── config/index.ts     # env → config
│   ├── server/httpServer.ts# Fastify + helmet/cors/rate-limit, /api/v1 prefix
│   ├── routes/index.ts     # POST /presentations/create
│   ├── controllers/        # parse with Zod → use case → send buffer
│   ├── dto/                # Zod request schema (with defaults)
│   ├── usecases/           # GeneratePresentationUseCase
│   └── services/presentationGenerator/  # IPresentationGenerator + pptxgenjs impl
├── frontend/src/
│   ├── App.tsx → features/create-song-presentation/pages/CreateSongPresentationPage
│   ├── config/api.ts       # base URL resolution
│   ├── services/presentationApi.ts  # fetch → Blob
│   ├── utils/local-storage.ts
│   └── features/create-song-presentation/
│       ├── hooks/          # state split into focused hooks, composed by one root hook
│       ├── components/     # SongList, SongInput, SettingsPanel/Renderer, PreviewTray, inputs
│       └── types/
├── infra/                  # nginx.conf, systemd unit, manual SFTP deploy notes
└── .github/workflows/      # frontend/backend × staging/production
```

## 3. Data model

Defined in [shared/src/types/settings.ts](../../shared/src/types/settings.ts):

```ts
CreatePresentationRequest {
  presentationSettings: { slideRatio: "16x9"|"4x3"; unit: "px"|"cm"|"in"; titleStyle: TextStyle }
  songs: Song[]
}
Song {
  id: string; title: string
  lang1: string|null; text1: string|null     // language label + lyrics
  lang2: string|null; text2: string|null
  settings: SongSettings
}
SongSettings {
  orientation: "stacked"|"sideBySide"
  stanzas: number[]                          // not implemented
  separation: { separationMode; blankLines?; lines?; symbol? }
  padding: { left; top; right; bottom; gap }
  text1Style, text2Style: TextStyle          // fontFamily, fontSize, fontColor, align, vAlign
  background: { color }
}
```

Enums are `as const` objects with derived union types, so the same constant works at runtime (dropdown options, Zod enums) and at compile time.

> The root [README.md](../../README.md) sample request is out of date. It uses `settings` instead of `presentationSettings`, has no `id`, `lang1` or `lang2` fields, has a `separation` without `separationMode`, and has a `background.opacity` that no longer exists.

## 4. Request flow

```mermaid
sequenceDiagram
    participant U as Browser (React)
    participant CF as CloudFront
    participant N as nginx :80
    participant B as Fastify :7777
    U->>U: splitLyrics + arrangeLyricsSlide (preview only)
    U->>CF: POST /api/v1/presentations/create (JSON)
    CF->>N: forward
    N->>B: proxy_pass 127.0.0.1:7777
    B->>B: Zod parse + defaults
    B->>B: GeneratePresentationUseCase<br/>for each song: title slide + splitLyrics → lyric slides
    B->>B: pptxgenjs.write(arraybuffer)
    B-->>U: 200 application/vnd...presentationml (lyrics.pptx)
    U->>U: Blob → object URL → <a download>
```

## 5. Shared package: the core design idea

The most important design decision is that **slide splitting and layout live in `shared/`**, and both the frontend preview and the backend generator use them:

- `splitLyrics(song)`: turns lyrics into an array of `{ text1, text2 }` slide chunks.
- `arrangeLyricsSlide(...)` and `arrangeTitleSlide(...)`: turn settings into `TextLayout` boxes in inches.
- `SETTINGS_METADATA` trees: describe each setting's label, input type, range, options and help text. The settings panel is generated from them.
- Defaults: used by both the UI (initial state) and the backend Zod schema (`.default(...)`).

How each consumer resolves `shared`. There are three different paths:

| Consumer | Resolution |
| --- | --- |
| Frontend (Vite) | Alias `@rock-and-scroll/shared` → `../shared/src`, so it compiles from TS source |
| Frontend (tsc) | `paths` → `../shared/dist/*`, so it type-checks against the built `.d.ts` |
| Backend (tsx / node) | `node_modules/@rock-and-scroll/shared` → `dist/*.js` (CommonJS), injected copy |

## 6. Frontend design

**Single page, single feature folder.** `App` renders `CreateSongPresentationPage`. That page gets all its state and handlers from one root hook, `useSongPresentationState`, which composes:

| Hook | Responsibility |
| --- | --- |
| `usePersistentState` | `useState` that loads from `localStorage` and saves with a 500 ms debounce. Used for presentation settings and default song settings. |
| `useSongEditor` | Updates title, languages and lyrics on the selected song |
| `useSongList` | Select, add, delete (keeps a valid selection) and reorder songs |
| `useSongSettings` | Reads and replaces the selected song's settings |
| `usePresentationSettings` | Setters for presentation and default song settings |
| `useCreatePresentation` | Calls the API, downloads the blob, tracks `isCreating` and `error` |
| `useSettingPanelUI`, `usePreviewTrayUI` | Which panels are open |
| `useResizablePanels` + `useResizer` | Pointer-drag resizing. Writes a CSS variable on every animation frame and commits to React state on pointer-up. |

**Metadata-driven settings form.** `SettingsRenderer<T>` walks a settings object together with its metadata record. Each value is rendered with `NumberInput`, `ColorInput` or `DropdownTextInput` (which is also used for selects and plain text). `nest` entries render as a heading plus their child rows. Adding a setting means updating the type, the default, the metadata and the Zod schema.

**Preview.** `PreviewTray` runs `splitLyrics` and `arrangeLyricsSlide`. `SlidePreview` draws an SVG whose `viewBox` is the slide size in inches, and places each text box as a `<foreignObject>` holding an HTML div. It uses `useLayoutEffect` to check `scrollHeight > clientHeight` and flag overflow.

**API client.** [frontend/src/config/api.ts](../../frontend/src/config/api.ts) uses a relative URL (`/api/v1/...`) when built with `--mode production`. Otherwise it uses `VITE_API_BASE_URL`: `localhost:3001` in development and `http://13.126.205.208:8080` in staging. Requests time out after 120 s.

## 7. Backend design

A layered "clean architecture" style, even though there is only one endpoint:

- **Controller** ([generatePresentationController.ts](../../backend/src/controllers/generatePresentationController.ts)): `CreatePresentationRequestSchema.parse(body)`, builds a `RealPresentationGenerator`, runs the use case, and sends the buffer with PPTX headers. Any thrown error returns `400 { error: message }`.
- **DTO** ([generatePresentationRequestDto.ts](../../backend/src/dto/generatePresentationRequestDto.ts)): Zod schemas that fill in shared defaults for omitted fields. They use `satisfies z.ZodType<...>` so the schema can't drift from the shared TS types.
- **Use case** ([generatePresentationUseCase.ts](../../backend/src/usecases/generatePresentationUseCase.ts)): enforces `maxSongs` (20). For each song it renders a title slide, then a lyric slide per chunk.
- **Service** ([RealPresentationGenerator.ts](../../backend/src/services/presentationGenerator/RealPresentationGenerator.ts)): wraps pptxgenjs. Defines a custom layout from the shared slide dimensions and maps `TextLayout` to `slide.addText`. `IPresentationGenerator` is the seam meant for a mock (commented out).
- **Server** ([httpServer.ts](../../backend/src/server/httpServer.ts)): Fastify logger on, `bodyLimit` (default 100 MB), helmet, CORS (`CORS_ORIGINS`, default `http://localhost:5173`), and rate limiting (default 200 requests per 15 minutes).

### Environment variables (backend)

| Var | Default | Purpose |
| --- | --- | --- |
| `PORT` | 3001 | Listen port. Production nginx expects 7777. |
| `MAX_REQUESTS` | 200 | Rate limit max |
| `TIME_WINDOW` | `"15 minutes"` | Rate limit window. If set, it's parsed as a number in ms. |
| `BODY_LIMIT` | 100 000 000 | Max request body in bytes |
| `CORS_ORIGINS` | `http://localhost:5173` | Comma-separated list |

In production these come from `/etc/rock-and-scroll/.env` through systemd's `EnvironmentFile`.

## 8. Build and local development

```bash
pnpm install
pnpm build:shared            # needed before the backend can resolve shared/dist
pnpm --filter=rock-and-scroll-backend dev     # tsx watch on :3001
pnpm --filter=rock-and-scroll-frontend dev    # vite on :5173
```

`build:frontend` and `build:backend` build `shared` first. The root `dev:*` scripts chain `shared dev` with `&&` after a long-running process, so the shared watcher never starts (see review).

## 9. Deployment

| | Staging (`staging` branch) | Production (`main` branch) |
| --- | --- | --- |
| Frontend | `vite build --mode staging` → `s3://rock-and-scroll-staging` | `vite build --mode production` → `s3://rock-and-scroll` |
| Frontend runner | `stage` | `stage` |
| Backend | Runner on the staging box builds, rsyncs to `/opt/rock-and-scroll`, `pnpm install --prod`, `systemctl restart` | Same, on the `production` runner |
| API URL seen by the frontend | `http://13.126.205.208:8080` | Relative (same origin) |

- **S3 caching:** every asset except `index.html` gets `max-age=31536000, immutable`. `index.html` gets `no-cache`.
- **Backend host:** nginx on :80 proxies everything to `127.0.0.1:7777`, with `server_name d3v3zyjp80q5hi.cloudfront.net church.man-behind.com`. systemd runs `node dist/index.js` as user `rock-and-scroll` and restarts on failure (3 attempts per 60 s).
- **Same-origin routing (inferred):** a relative API URL in production means the page and `/api/*` share one origin. Presumably CloudFront routes `/api/*` to EC2 and everything else to S3. That configuration isn't in the repo. The S3 website URL in the root README would not work with relative API calls.
- **Manual fallback:** [infra/sftp_ec2.md](../../infra/sftp_ec2.md) describes the same steps done over SFTP.
- Workflows trigger only on path changes (`frontend/**`, `backend/**`, `shared/**`, or the workflow file itself). CI has no lint or test step. `tsc` runs as part of the build.
