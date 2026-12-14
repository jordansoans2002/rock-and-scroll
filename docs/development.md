# Development guide

How to set up the codebase and work on it. **What** the app does is in [features/](features/README.md), **how** it's built in [tech/](tech/README.md), and the build order in [roadmap.md](roadmap.md).

## Setup

### 1. Install the tools

| Tool | Version | How |
|---|---|---|
| **Node** | 24 (in `.nvmrc`) | With a version manager: [nvm](https://github.com/nvm-sh/nvm) (`nvm install`, then `nvm use` in the repo) or [fnm](https://github.com/Schniz/fnm) (`fnm use`). Or the installer from nodejs.org |
| **pnpm** | 12 (in `package.json`) | `corepack enable`. Corepack comes with Node and uses the version pinned in the repo |
| **make** | any | Built into macOS and Linux. On Windows, use WSL or Git Bash, or run the `pnpm` commands from the table below directly |
| **Editor** | | VS Code is recommended. On opening the repo, accept the suggested extensions (Vue, ESLint, Prettier) |

### 2. Get the code and install

```sh
git clone https://github.com/jordansoans2002/wallwriting.git
cd wallwriting
make setup
```

`make setup` checks your Node version, enables pnpm if needed, and installs dependencies. Installing also generates Nuxt's files in `apps/web/.nuxt`, which linting and type-checking need.

### 3. Run it

```sh
make dev
```

Open http://localhost:3000. Pages reload as you save.

## Commands

Run `make` on its own to list them all.

| Command | What it does | Without make |
|---|---|---|
| `make setup` | First-time setup | `pnpm install` |
| `make dev` | Website in development mode (`PORT=3001 make dev` for another port) | `pnpm dev` |
| `make dev-host` | Same, reachable from phones on the same Wi-Fi (slow to load; see [Testing on a phone](#testing-on-a-phone)) | `pnpm dev --host` |
| `make preview` | Build the static site and serve it as it will be hosted, also reachable on the Wi-Fi | `pnpm build`, then `pnpm --filter @wallwriting/web preview` |
| `make lint` | ESLint, then a Prettier check | `pnpm lint` |
| `make lint-fix` | Fix what ESLint can and format everything | `pnpm format` |
| `make format` | Format every file with Prettier | `pnpm format` |
| `make typecheck` | Type-check core and the website | `pnpm typecheck` |
| `make test` | Unit tests, once | `pnpm test` |
| `make test-e2e` | Build, then the Playwright tests in a desktop and a phone-sized browser | `pnpm build && pnpm --filter @wallwriting/web test:e2e` |
| `make test-watch` | Core's unit tests, re-running on every change | `pnpm --filter @wallwriting/core exec vitest` |
| `make build` | Static site into `apps/web/.output/public` | `pnpm build` |
| `make check` | Everything CI runs: lint, type-check, test, build | |
| `make prepare` | Regenerate `apps/web/.nuxt` | `pnpm --filter @wallwriting/web exec nuxt prepare` |
| `make clean` | Delete build output and generated files | |
| `make clean-all` | Also delete `node_modules` | |

**Before pushing, run `make check`.** CI runs the same steps and fails the push or pull request if any of them fail.

## Repo layout

```
packages/core/        Platform-independent TypeScript
  src/                  lyrics format, slides, settings, PPT writer…
  test/                 Vitest tests
apps/web/             The Nuxt website
  app/pages/            one file per page (the file path is the URL)
  app/components/       Vue components, usable in pages without importing
  app/lib/              other web-only code, imported with ~/lib/…
  i18n/locales/         screen text (en.json)
docs/                 features, tech decisions, roadmap, this guide
.github/workflows/    CI
```

Later phases add `apps/desktop` and the Android project ([framework.md](tech/framework.md)).

## Where code goes

**Core or web?** Anything that works things out from data goes in **core**: parsing lyrics, splitting slides, resolving settings, building the PPT file. Anything that shows something on screen or needs the browser goes in **web**. When unsure, put it in core: it's easier to test, and the desktop and phone apps will reuse it.

**Core never touches the browser, Vue or Node** ([platform.md](tech/platform.md)). Two checks enforce this:

- core's TypeScript settings have no browser types, so `window`, `document` or `localStorage` fail to compile;
- ESLint stops core importing Vue, Nuxt, Pinia, `node:` modules or app code.

Core is used straight from its TypeScript source (`@wallwriting/core`); there's no separate build step.

**Screen text goes in [en.json](../apps/web/i18n/locales/en.json)**, never written directly in a component, and is shown with `t('key')`. Adding a language later is then only translation work ([ui.md](tech/ui.md#screen-language)). The only exception is temporary test pages under `/dev`.

**UI components:** use [Nuxt UI](https://ui.nuxt.com) components (`UButton`, `USelect`…) and its colour classes (`text-muted`, `bg-elevated`, `border-default`…). They already work in dark mode, which every screen must support.

## Tests

- **Core:** a Vitest test file in `packages/core/test/` for each area. Most tests live here; any new logic in core comes with tests.
- **Web:** component tests only where a component has real logic.
- **End-to-end:** Playwright tests in `apps/web/e2e/`, run against the built site in Chromium at a desktop size (`*-desktop.spec.ts`) and a phone size (`*-phone.spec.ts`). CI runs them on pull requests. The first time, install the browser: `pnpm --filter @wallwriting/web exec playwright install chromium`. Slide screenshots come with the slide renderer ([code-quality.md](tech/code-quality.md)).
- Test with **Kannada and Devanagari text**, not only English. Many bugs only show up with Indic scripts (joined letters, vowel signs, offsets that aren't one per letter).

## Code style

- **Prettier** formats everything except `docs/` (it would re-pad every Markdown table). VS Code formats on save once the Prettier extension is installed.
- **ESLint** catches likely bugs. `make lint-fix` fixes most problems.
- **TypeScript is strict.** Avoid `any` and `!` where a check would do.

## Dependencies

```sh
pnpm --filter @wallwriting/web add <package>        # used by the website
pnpm --filter @wallwriting/core add <package>       # used by core (no browser code!)
pnpm --filter @wallwriting/web add -D <package>     # only for development
```

- **Commit `pnpm-lock.yaml`** with the change. CI installs exactly what it lists.
- pnpm blocks packages' install scripts by default. If an install stops with "Ignored build scripts", allow the ones that are needed with `pnpm approve-builds <package>` (deny others with `'!<package>'`). This records the choice in `pnpm-workspace.yaml`.
- **TypeScript stays on 6.0** until the ESLint TypeScript plugin supports TypeScript 7.
- Dependabot opens pull requests for updates each week.

## Testing on a phone

The phone must be on the same Wi-Fi as the computer. There are two ways:

| | `make preview` | `make dev-host` |
|---|---|---|
| **What runs** | The built site, as it will be hosted | The development server |
| **Loading** | Fast: about 20 files, ~330 KB | Slow: about 1,000 files, ~25 MB, sent one by one |
| **After changing code** | Run it again (it rebuilds) | The page updates by itself |
| **Use for** | Testing on the phone, checking speed | Changing code while watching the phone |

**The development server is always slow to load**, most of all on phones. It sends every source file separately and unoptimised so changes show instantly. The built site combines and compresses them. Judge speed only with `make preview`.

1. Run `make preview` (or `make dev-host`).
2. Open the **Network** address it prints (e.g. `http://192.168.1.20:3000`) on the phone.
3. If macOS asks whether to allow incoming connections for `node`, click **Allow**.

If the phone can't reach it: check the Mac's firewall (System Settings → Network → Firewall), and note that guest and church Wi-Fi networks often block devices from reaching each other. A phone hotspot is a quick workaround.

Clipboard copy doesn't work over plain `http` on another device; use downloads instead.

The typing test for the lyrics box is at `/dev/typing-test` ([lyrics-editor.md](tech/lyrics-editor.md#typing-test-first-task-of-phase-1)).

## Branches, commits and deploys

- **`main`** holds the rebuild.
- **Branches:**

  | Change | Where |
  |---|---|
  | A feature (any code change beyond a small fix) | Its own branch, `feature/<name>`, e.g. `feature/ppt-writer` |
  | Docs about the feature being built next | The **first commit** on that feature's branch, before any code |
  | Small docs-only change not tied to the next feature (a correction, a status update, a decision noted) | Straight to `main` (the repo admin can bypass the pull request rule), or a pull request |
  | A large plan not tied to one feature | Its own branch, `docs/<name>`, e.g. `docs/phase-2-plan` |

  A branch is merged into `main` by pull request when it's finished. `main` requires a pull request with CI passing; the pull request also runs the Playwright tests (and screenshots and PPT validation once they exist).
- **Commit messages:** `feat: …`, `fix: …`, `docs: …`, `chore: …` (tooling and dependencies).
- **CI** ([ci.yml](../.github/workflows/ci.yml)) runs lint, type-check, tests and build on every push to `main` and every pull request.
- **Deploys** ([deployment.md](deployment.md), decisions in [hosting.md](tech/hosting.md)): each push to `main` deploys to `https://staging.wallwriting.app`, and publishing a GitHub release (tag `vX.Y.Z`) deploys to `https://wallwriting.app`. *Being set up on `feature/deploy`.*

## Troubleshooting

| Problem | Fix |
|---|---|
| `Cannot find module './.nuxt/eslint.config.mjs'` or missing types in the website | `make prepare` |
| `Node X is needed` from `make setup` | `nvm use` (or `fnm use`) in the repo, then try again |
| `pnpm: command not found` | `corepack enable`. If that fails with a permission error, install pnpm as shown on pnpm.io |
| Strange errors after pulling | `make clean && make install`; if still broken, `make clean-all && make install` |
| Port 3000 in use | `PORT=3001 make dev` |
