# Rock and Scroll: common commands. Run `make` or `make help` to list them.
# Each target is a thin wrapper around pnpm; see docs/development.md.

PNPM ?= pnpm
WEB  := $(PNPM) --filter @rock-and-scroll/web
CORE := $(PNPM) --filter @rock-and-scroll/core
NODE_MAJOR := $(shell cat .nvmrc)
PORT ?= 3000

.DEFAULT_GOAL := help

.PHONY: help setup check-node install prepare \
	dev dev-host preview \
	lint lint-fix format typecheck test test-watch test-e2e test-ppts build check \
	clean clean-all

help: ## List the commands
	@echo "Usage: make <command>   (e.g. make dev, make check)"
	@echo
	@grep -E '^[a-zA-Z_-]+:.*?## ' $(MAKEFILE_LIST) | \
		awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-12s\033[0m %s\n", $$1, $$2}'

# --- Setup -------------------------------------------------------------------

setup: check-node install ## First-time setup: check Node, enable pnpm, install dependencies
	@echo
	@echo "Ready. Run 'make dev' and open http://localhost:$(PORT)"

check-node: ## Check the installed Node version matches .nvmrc
	@node -v >/dev/null 2>&1 || { echo "Node is not installed. Install Node $(NODE_MAJOR) (see docs/development.md)."; exit 1; }
	@v=$$(node -p 'process.versions.node.split(".")[0]'); \
	if [ "$$v" != "$(NODE_MAJOR)" ]; then \
		echo "Node $(NODE_MAJOR) is needed, but Node $$v is active. Try: nvm use (or fnm use)"; exit 1; \
	fi
	@command -v $(PNPM) >/dev/null 2>&1 || { \
		echo "pnpm not found; enabling it with corepack..."; corepack enable; }

install: ## Install dependencies (also generates Nuxt types)
	$(PNPM) install

prepare: ## Regenerate Nuxt's generated files (.nuxt), e.g. after changing nuxt.config.ts
	$(WEB) exec nuxt prepare

# --- Running -----------------------------------------------------------------

dev: ## Start the website in development mode (PORT=3000)
	$(WEB) dev --port $(PORT)

dev-host: ## Same as dev, reachable from phones on the same Wi-Fi (slow to load on phones)
	$(WEB) dev --port $(PORT) --host

preview: build ## Build the static site and serve it (also on the Wi-Fi; fast on phones)
	$(WEB) preview --listen $(PORT)

# --- Checks ------------------------------------------------------------------

lint: ## ESLint in every package, then a Prettier check
	$(PNPM) lint

lint-fix: ## Fix what ESLint can, then format everything
	$(PNPM) -r exec eslint . --fix
	$(PNPM) format

format: ## Format every file with Prettier
	$(PNPM) format

typecheck: ## Type-check core (tsc) and the website (vue-tsc)
	$(PNPM) typecheck

test: ## Run the unit tests once
	$(PNPM) test

test-watch: ## Run core's unit tests, re-running on every change
	$(CORE) exec vitest

test-e2e: build ## Build the site, then run the Playwright tests (desktop and phone)
	$(WEB) test:e2e

build: ## Build the static site into apps/web/.output/public
	$(PNPM) build

test-ppts: ## Write the PPT milestone's test files to test-output/ppt/
	$(CORE) test-ppts

check: lint typecheck test build ## Everything CI runs: lint, type-check, test, build

# --- Cleaning ----------------------------------------------------------------

clean: ## Delete build output and generated files
	rm -rf apps/web/.nuxt apps/web/.output apps/web/.data packages/*/coverage

clean-all: clean ## Also delete installed dependencies (run 'make install' after)
	rm -rf node_modules apps/*/node_modules packages/*/node_modules
