# Tech stack and design review

> **Legacy:** this describes the app as it was before the rebuild (commit `5e8526e`). It's kept for reference only. It is **not** a source of requirements or design decisions for the rebuild; see [../features/](../features/README.md) and [../roadmap.md](../roadmap.md).

This review covers commit `5e8526e`. Findings are grouped by priority, and each one links to the code. Where a finding is inferred rather than verified, it says so.

## Summary

The core idea is sound. A **shared TypeScript package holds the domain logic** (lyric splitting, slide geometry, defaults, and the settings metadata that drives the UI). Both the browser preview and the server generator run that same code. The stack is modern, small and well chosen for the problem: React + Vite, Fastify + Zod, pptxgenjs.

The main weaknesses:

1. **Correctness gaps at the seams.** The UI can send values the backend rejects. Error messages are dropped on the way back. The preview diverges from the generated deck.
2. **Ops weight compared with what the app does.** One stateless endpoint is served by EC2, nginx, systemd, CloudFront, self-hosted runners and a rate limiter. pptxgenjs also runs in the browser, so that endpoint may not need to exist (§3.1).
3. **Unfinished surface area.** Placeholder buttons, unused config, and stubbed features are mixed in with working code.

---

## 1. Bugs worth fixing first

### 1.1 Editing "Stanzas" breaks generation
The `stanzas` metadata is `type: "text"` ([settingsMetadata.ts:180](../../shared/src/types/settingsMetadata.ts#L180)). The renderer's `"text"` branch passes the raw string back up ([SettingsRenderer.tsx:171](../../frontend/src/features/create-song-presentation/components/SettingsComponents/SettingsRenderer/SettingsRenderer.tsx#L171)). Only the `"dropdownText"` branch converts the text to `number[]`. After a user types in the field, `settings.stanzas` holds a string, and the backend's `z.array(z.number())` rejects the whole request with a 400. Because of 1.3, the user sees nothing.
**Fix:** hide the field until stanzas are implemented, or give it a dedicated `numberList` type.

### 1.2 Combined separation modes don't work
- The UI maps "blank lines + lines per slide" and "symbol + lines per slide" to `SEPARATION_MODES.symbol` ([settingsMetadata.ts:134-135](../../shared/src/types/settingsMetadata.ts#L134-L135)), so users can't select them.
- In `splitLyrics`, each `if` reassigns `parts` from the **original stanza** instead of splitting the previous result further ([separateIntoSlides.ts:9-30](../../shared/src/utils/separateIntoSlides.ts#L9-L30)). A combined mode therefore equals *lines per slide* alone.
- The blank-lines error message prints `separation.lines` instead of `separation.blankLines`.

### 1.3 Server errors never reach the user
- The backend replies `{ error: "..." }` ([generatePresentationController.ts:24](../../backend/src/controllers/generatePresentationController.ts#L24)). The client reads `json.message` ([presentationApi.ts:45](../../frontend/src/services/presentationApi.ts#L45)), so it always shows "Server error occurred".
- The page doesn't render `creationError` or `isCreating` at all. Those props are commented out in [CreateSongPresentationPage.tsx](../../frontend/src/features/create-song-presentation/pages/CreateSongPresentationPage/CreateSongPresentationPage.tsx). There is no spinner, the button stays enabled during a request, and a failure looks like nothing happened.
- Zod errors are sent as `err.message`, which in Zod 4 is a JSON dump of the issues and isn't readable. All failures return **400**, including unexpected server errors.
**Fix:** settle on one `ApiError` shape (`shared/src/types/api.ts` already defines `{ success: false, message }`). Format Zod issues into readable text. Use 500 for unexpected errors. Render the error and loading state.

### 1.4 Preview does not match output
<a id="preview-does-not-match-output"></a>
- **Layout per song vs per slide.** `PreviewTray` computes text boxes once from `song.text1` / `song.text2` ([PreviewTray.tsx:33](../../frontend/src/features/create-song-presentation/components/SongPreviewComponents/PreviewTray/PreviewTray.tsx#L33)). The backend computes them per slide from that slide's chunk. A slide where only one language has text is full-width in the PPTX but half-width in the preview.
- **Background** is always drawn white ([SlidePreview.tsx:131](../../frontend/src/features/create-song-presentation/components/SongPreviewComponents/SlidePreview/SlidePreview.tsx#L131)), so a white-on-black song previews as invisible text.
- The **title slide** isn't previewed.
- **Font scaling** is `fontSize / 7200 in` inside an SVG where one user unit is one inch. That is roughly 4% smaller than the true `pt → in` scale (`/72` user units). It also relies on sub-pixel CSS font sizes in a `foreignObject`, which browsers render inconsistently. The overflow detection, which is the preview's main value, inherits that error.
- PowerPoint's own text-box insets and line spacing aren't modeled, so overflow detection can only ever be approximate.

**Fix:** move "chunk → slide model (boxes + background)" into one shared function. Have the backend and the preview both render from its output.

### 1.5 Rate limiting is effectively global
Requests come in through CloudFront and nginx, and Fastify has no `trustProxy` ([httpServer.ts:9](../../backend/src/server/httpServer.ts#L9)). nginx doesn't forward `X-Forwarded-For` either. So `request.ip` is always `127.0.0.1`, and **every user shares one bucket of 200 requests per 15 minutes**. Setting `trustProxy: true` and adding `proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;` in nginx fixes this.

### 1.6 `.env` is read too late in the backend
[index.ts:4-5](../../backend/src/index.ts#L4-L5) calls `dotenv.config()` *after* importing `./config` and `./server/httpServer`, and `config` reads `process.env` at import time. A local `backend/.env` is therefore ignored. Production isn't affected because systemd injects the environment. **Fix:** `import "dotenv/config"` as the first line, or use `node --env-file`.

### 1.7 Work is lost on refresh
Only settings are persisted. Songs, which are the slow part to type or paste, live only in React state ([useCreateSongPresentationState.ts:17](../../frontend/src/features/create-song-presentation/hooks/useCreateSongPresentationState.ts#L17)). For a tool used under time pressure before a service, persisting songs with the `usePersistentState` hook you already have is a cheap, high-value change.

---

## 2. Medium-priority issues

| Area | Issue |
| --- | --- |
| Splitting defaults | Default `blankLines: 2` means the common lyric format (stanzas separated by **one** blank line) produces one giant slide. Consider defaulting to 1. |
| Splitting | Leading or trailing separators create empty slides. A language with a different stanza count silently misaligns every following slide. Filter empty pieces, and warn in the preview when piece counts differ. |
| Limits | `maxSlides: 100` is never enforced. `maxSongs` is enforced in the use case rather than the schema. A `bodyLimit` of **100 MB** is far more than lyrics JSON needs (~1 MB is plenty) and widens the DoS surface. |
| localStorage | A `VERSION` key is written ([local-storage.ts:46](../../frontend/src/utils/local-storage.ts#L46)) but never read. Stored settings aren't merged with defaults or validated, so after a schema change users keep stale shapes. `SettingsRenderer` iterates `Object.keys(settings)` instead of the metadata keys, so a stored key with no metadata entry crashes with `meta.type` of undefined. **Fix:** validate on load (shared Zod schema), deep-merge with defaults, and iterate metadata keys. |
| Preview toggle | `togglePreview` uses `useCallback(..., [])` around `setIsPreviewOpen(!isPreviewOpen)` ([usePreviewTrayUI.ts:7](../../frontend/src/features/create-song-presentation/hooks/usePreviewTrayUI.ts#L7)). The closure is stale, so the button can only open the tray. Use `setIsPreviewOpen(v => !v)`. |
| Dev scripts | `"dev:frontend": "… dev && … shared dev"`: the shared watcher starts only after the dev server exits, which is never. Combined with `injectWorkspacePackages: true` (shared is *copied* into the backend's `node_modules`), backend dev can run against stale shared code until the next `pnpm install`. |
| Module resolution | `shared` is resolved three different ways (Vite → `src`, tsc → `dist` types, node → injected `dist` CJS). `package.json` `main` points to `dist/index.js`, which doesn't exist. This works, but it's fragile. See §3.3. |
| Docs drift | The root README sample request and hosted URL are stale. `frontend/README.md` is the Vite template. |
| Title slide | Fixed `x: 0.5in, w: 90%` isn't horizontally centered. `wrap: false` with `h: 1in` means long titles overflow the slide. |

---

## 3. Tech stack and design assessment

### 3.1 Biggest question: does the backend need to exist?
pptxgenjs is isomorphic: `pptx.writeFile()` works in the browser. All the domain logic is already in `shared` and already runs client-side for the preview. Moving generation into the browser would remove:

- EC2, nginx, systemd, the backend CloudFront origin, the self-hosted `production` runner, and the deploy rsync scripts
- CORS, rate limiting, body limits, the 120 s timeout handling, and the error-shape mismatch (1.3)
- Cost, and an attack surface: a runner on the production box executes whatever lands on `main` with passwordless `sudo systemctl`

The result would be a static site on S3 + CloudFront.

**Reasons to keep a backend:** future server-side features. The unused Google Sign-In wiring hints at plans for accounts, a shared song library, or saved setlists. Even then, generation could stay client-side, and the backend would become a small CRUD API (or a managed BaaS) for songs.

**Recommendation:** unless accounts or a song library are on the near-term roadmap, generate client-side and retire the EC2 stack. If they are, still move generation client-side and build the backend around data rather than file rendering.

### 3.2 What's working well
- **Shared domain package.** One implementation of splitting and layout for preview and output. This is the right shape, even though §1.4 shows the boundary is drawn one step too early.
- **Metadata-driven settings UI.** Labels, ranges, options and help text live in one place. Adding a setting doesn't need a new component.
- **`as const` enums + `satisfies z.ZodType<T>`.** Runtime values and types can't drift, and the Zod schema is checked against the shared types.
- **Fastify + Zod.** Light and fast, with good defaults (helmet, CORS allow-list, rate limit). Request defaults let the API accept sparse payloads.
- **Frontend state split into focused hooks** (`useSongList`, `useSongEditor`, …). Each one is easy to read on its own.
- **Resize implementation.** It writes CSS variables on animation frames and commits to state on pointer-up, so dragging doesn't re-render React on every move.
- **S3 cache headers.** Immutable hashed assets plus a no-cache `index.html` is the correct SPA pattern.

### 3.3 Design changes I'd make
1. **Put Zod schemas in `shared` and derive types from them** (`type Song = z.infer<typeof SongSchema>`). This gives one source of truth for types, defaults and validation. The frontend can then validate before sending and when loading from `localStorage`.
2. **Add a shared `buildDeck(request) → SlideModel[]`** (backgrounds, boxes and text per slide, including title slides). The preview renders `SlideModel` to SVG, and the generator renders it to pptxgenjs. This removes the whole class of preview/output drift.
3. **Simplify shared package resolution.** Emit ESM with a proper `exports` map (`types` + `default` per subpath), use `tsc -b` project references, and drop the Vite source alias or make it the only path. Alternatively, make `shared` source-only and let both consumers compile it (Vite for the frontend, tsx/esbuild bundle for the backend).
4. **Replace the root hook with `useReducer` + context** (or a small store such as Zustand). `useSongPresentationState` returns about 30 values that get drilled into the page. A reducer with actions like `addSong`, `updateSongField` and `reorder` is easier to test and to persist as one unit.
5. **Backend layering:** the controller → use case → service → interface stack is more ceremony than one endpoint needs. The `IPresentationGenerator` seam leaks `PptxGenJS` types, so it isn't really swappable. If the backend stays, a single handler plus a pure `buildDeck` function (point 2) gives the same testability with fewer files.

### 3.4 Engineering hygiene
- **No tests.** `separateIntoSlides` and `arrangeInSlide` are pure functions and ideal for Vitest unit tests. They would have caught 1.2 and the blank-slide edge cases.
- **CI:** add `pnpm -r lint` and `typecheck` (and tests) as a job that runs on PRs. Use GitHub-hosted runners for that job; never let PR workflows run on the self-hosted production runners. Add a `concurrency:` group so overlapping deploys can't interleave rsyncs. Fix the copy-pasted names: the job `deploy-backend-to-staging` runs in the production workflow, and the step "Deploy to production directory" runs in staging. The production frontend deploy runs on the `stage` runner.
- **Pin the toolchain:** add `engines.node` and `.nvmrc`, and use one `packageManager` version (root has 10.21.0, backend has 10.17.1).
- **Backend `lint` / `format` scripts** have no ESLint or Prettier config behind them. `ts-node-dev` and `tsconfig.build.json` are unused.
- **Staging** calls the API over plain HTTP by IP. That's fine on an HTTP S3 website, but it breaks under HTTPS (mixed content).

---

## 4. Cleanup list (low effort)

- Remove the unused Google GSI `<script>` and `VITE_GOOGLE_CLIENT_ID` until you need them. The script is a third-party load on every page view.
- Remove `API_ENDPOINTS.DEFAULT_SETTINGS`, `ApiConfig.retries`, `adaptiveFontSize`, `MockPresentationGenerator.ts`, the empty `ButtonBar.types.ts`, the unused `SettingsPanel.types.ts`, and `features/…/types/settings.ts` (superseded by `settingsMetadata`).
- Remove the unused `pptxgenjs` import in `shared/src/utils/arrangeInSlide.ts`, then drop `pptxgenjs` from `shared/package.json`.
- Remove the no-op lines `text1Style.fontSize = text1Style.fontSize` and `if(!view) activeView;`.
- Remove `console.log` calls in render paths (`SlidePreview` logs every text box on every render) and in `config/api.ts`, `cssUtils.ts` and `DropdownTextInput`.
- `DropdownTextInput`: the dependency array contains `onchange` (the global) instead of `onChange` ([DropdownTextInput.tsx:89](../../frontend/src/features/create-song-presentation/components/InputComponents/DropdownTextInput/DropdownTextInput.tsx#L89)). `aria-controls="autocomplete-listbox"` doesn't match the listbox `id`, and that `id` is duplicated across instances (use `useId()`). `allowCustom` is accepted but ignored.
- `NumberInput`: the arrow keys skip min/max clamping.
- `SettingsRenderer`: fragments inside `.map` need a `key`.
- `useSongPresentationState`: `selectedSong`'s `useMemo` calls `setSongs` / `setSelectedSongId`. State setters inside a memo are a React anti-pattern; derive the fallback without side effects.
- `SongList` mirrors `songs` into local state via an effect. Derive from props instead.
- Replace the placeholder suggestions (`["a","b","c"]`, `["ABC","BCD"]`) and hide the no-op Upload/Save/Reset buttons.
- `downloadBlob` revokes the object URL after 90 ms. Some browsers need longer, so use about 1 s or revoke on the next user action.
