# Mistico marketing site. Run `make` to install dependencies and start the dev server.
# Uses mise (see .mise.toml) for Node 24 when it is installed, otherwise the npm on PATH.

NPM := $(if $(shell command -v mise 2>/dev/null),mise exec -- npm,npm)
PORT ?=
# Force sharp to use prebuilt binaries even when Homebrew libvips is installed.
export SHARP_IGNORE_GLOBAL_LIBVIPS := 1

.DEFAULT_GOAL := dev
.PHONY: help setup install dev build preview check lighthouse qa icons assets clean

help: ## List targets
	@grep -E '^[a-z-]+:.*## ' $(MAKEFILE_LIST) | awk -F ':.*## ' '{printf "  \033[36m%-11s\033[0m %s\n", $$1, $$2}'

setup: ## Install Node via mise (if available) and npm dependencies
	@command -v mise >/dev/null && mise install || true
	$(NPM) ci

node_modules: package.json package-lock.json
	$(NPM) install
	@touch node_modules

install: node_modules ## Install npm dependencies if package files changed

dev: node_modules ## Start the dev server at http://localhost:4321 (override with PORT=4322)
	$(NPM) run dev$(if $(PORT), -- --port $(PORT))

build: node_modules ## Build the static site into dist/
	$(NPM) run build

preview: build ## Build, then serve dist/ locally
	$(NPM) run preview

check: build ## Build, then check links and JSON-LD
	$(NPM) run check

lighthouse: build ## Build, then run Lighthouse CI budgets
	$(NPM) run lighthouse

qa: node_modules ## Screenshot and overflow checks (needs Playwright: npm i --no-save playwright)
	$(NPM) run qa

icons: node_modules ## Regenerate favicons, app icons and share image
	$(NPM) run generate:icons

assets: node_modules ## Process app assets copied into media/app-assets/, then regenerate icons
	$(NPM) run import:app-assets
	$(NPM) run generate:icons

clean: ## Remove build output and generated files
	rm -rf dist .astro qa-output .lighthouseci public/press/mistico-press-kit.zip
