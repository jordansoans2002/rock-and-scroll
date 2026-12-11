# Language, UI framework and repo layout

**Status: Decided** (2026-12-11)

## Decided

- **Language:** TypeScript, `strict`.
- **UI framework:** **Vue 3** with Vite.
  - Chosen over Svelte 5 for its larger ecosystem, wider pool of developers who could help maintain the app, and a stable API. Svelte's smaller downloads and simpler derived state were the trade-off.
  - Chosen over React because it updates the page more precisely, has smaller downloads, and builds static files more easily for the desktop and phone shells.
- **Full framework:** **Nuxt** on Vue, which provides:
  - the router (file-based);
  - **server routes**: the API (sign-in, libraries, sync, reports) lives in the same project and Node process as the pages, sharing TypeScript types with the UI. It can be moved to a separate server later if ever needed, since the endpoints are plain HTTP;
  - **WebSocket** support (through Nitro, Nuxt's server engine) for live sessions;
  - server rendering chosen per page: on for public reader pages, off for the editor and presentation builder;
  - static builds for the desktop and phone shells.
  - Chosen over **Quasar**, which has no server part and weaker server rendering. Its component library can still be considered when choosing UI components with the visual design.
- **State:** **Pinia**, Vue's official store. It keeps state separate per request when pages are rendered on the server, and works with Vue's developer tools.
- **Repo:** everything in **one repo**, as a pnpm workspace:
  - `packages/core`: the platform-independent core ([platform.md](platform.md)). Its TypeScript settings leave out browser types, so using `window`, DOM or `localStorage` there fails to compile. Tests with Vitest.
  - `apps/web`: the Vue app and the web platform services.
  - Later: `apps/desktop` (Electron or Tauri), and the Capacitor project.

## Later

- UI component library: chosen with the visual design.

