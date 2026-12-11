# Code quality

**Status: Decided** (2026-12-11)

## Toolchain

- **Node LTS and pnpm pinned** in the repo (`.nvmrc`, `engines`, `packageManager`).
- **TypeScript strict** everywhere; `vue-tsc` type-checks Vue components.

## Linting and formatting

- **ESLint** with Nuxt's official config (`@nuxt/eslint`) for likely bugs.
- **Prettier** for formatting; editors format on save.
- **Core boundary enforced twice:** core's TypeScript settings have no browser types, and an ESLint rule stops core importing Vue, Nuxt or app code.

## Tests

- **Vitest for core**, where most tests live: lyrics parsing, sections and stanza selection, version matching, slide splitting, settings resolution, the PPT writer.
- **PPT writer:** generated files checked with Microsoft's file-format validator in CI; golden-file tests compare slide XML with known-good copies.
- **Component tests** only where a component has real logic.
- **Playwright end-to-end tests** for key journeys: type a song, see the preview update, export a PPT, restore after a reload.
- **Slide screenshots** of the renderer with Kannada, Devanagari and English text, compared on each change.

## CI (GitHub Actions)

- On every push and pull request to `main` and `rebuild`: install, lint, type-check, unit tests, build.
- On pull requests: Playwright tests, screenshots and PPT validation too.
- **Dependabot** for dependency updates.
- The old app is deployed by hand, so the rebuild's workflows can live on `main` once the rebuild is merged there.

## Not included

- Pre-commit hooks (CI catches problems; hooks slow every commit).
- A coverage percentage target.

## Commits

Keep the existing style: `docs:`, `fix:`, `feat:`.
