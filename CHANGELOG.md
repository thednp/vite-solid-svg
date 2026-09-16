# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.1] - 2026-09-16

### Fixed
- Fix codegen emitting invalid JS when an attribute value contains `"` (e.g. single-quoted `aria-label='say "hi"'`) — values are now emitted via `JSON.stringify`.
- Fix codegen emitting invalid JS when text content contains backticks or `${` — template-literal special chars (`\`, `` ` ``, `${`) are now escaped.

### Changed
- `quoteText` no longer quotes single-char attribute names (`x`, `y`, `d`, …) and accepts `$` in identifiers; cleaner generated code.
- `createElement` runtime now uses a single `mergeProps` call per element instead of two (~45% faster prop merging, same precedence semantics).

## [0.1.0] - 2026-09-16

### Added
- Added `AGENTS.md` (agent contributor guidance) and `llms.txt` (LLM-consumable summary) to shipped `package.json#files`.
- Added `pnpm-workspace.yaml` with `minimumReleaseAgeExclude` for `@thednp/domparser@0.2.0`.

### Changed
- Updated dependencies: `@thednp/domparser` ^0.1.9 → ^0.2.0, `solid-js` ^1.9.14 → ^1.9.15, `vite` ^8.1.5 → ^8.3.0, `vite-plugin-solid` ^2.11.13 → ^2.11.14, `vitest` ^4.1.10 → ^5.0.1, `@vitest/coverage-istanbul` ^4.1.10 → ^5.0.1, `@types/node` ^26.1.1 → ^26.5.1, `packageManager` pnpm@11.15.1 → pnpm@12.4.2 (lockfile regenerated).
- `pnpm test` now runs `vitest --run` (single run); watch mode moved to new `pnpm test:watch`.

### Removed
- Removed `pnpm test-ui` script and unused dev dependencies `@vitest/browser`, `@vitest/ui`.

## [0.0.8] - 2026-07-23

### Fixed
- Fix [#2](https://github.com/thednp/vite-solid-svg/issues/2): SVG element props no longer override user-passed props — root element codegen now uses `mergeProps({...defaults}, props)` so `<Icon class="..." fill="..." />` works as expected.

### Changed
- Updated `src/createElement.mjs`, `src/htmlToSolid.mjs`, `src/index.mjs` for the `mergeProps` fix.
- Updated dependencies.
- Updated demo (`demo/App.tsx`) and tests (`tests/index.test.ts`).

## [0.0.7] - 2026-03-29

### Fixed
- Fix missing type export in `src/types.d.ts`.

## [0.0.6] - 2026-03-28 / 2026-03-29

### Added
- Added `oxcOptions` (`OxcOptions`) for `transformWithOxc` on Vite 8+.
- Re-added `esbuildOptions` (deprecated) for Vite 7 and older via `transformWithEsbuild`.
- Generated component modules now include sourcemaps.

### Changed
- Updated README (options docs, benchmark note).
- Updated tests and demo.

## [0.0.5] - 2026-03-26

### Added
- Vite 8 support via `transformWithOxc` (with fallback to `transformWithEsbuild` on Vite 7 and older, detected via `buildStart` + `this.meta.viteVersion`).
- Sourcemaps for transformed component modules.
- `resolve.alias` for `@createElement` pointing to `src/createElement.mjs`.

### Changed
- Updated dependencies.
- Updated GitHub workflows (CodeQL, removed badges workflow).

### Fixed
- Compatibility with Vite 7 and older.

## [0.0.4] - 2025-05-28

### Fixed
- Fix handling of SVG `style` attribute.

### Changed
- Updated dependencies and GitHub workflows.

## [0.0.3] - 2025-02-24

### Changed
- Code formatting cleanup.

## [0.0.2] - 2025-02-23

### Added
- 100% test coverage for `src/` (vitest + istanbul).
- HMR support, TypeScript support (`src/global.d.ts`, `src/types.d.ts`).
- `include` / `exclude` filter options (default `include: ["**/*.svg?solid"]`).
- Public-dir resolution via `configResolved` + `viteConfig.publicDir`.
- Demo app (`demo/`) and README usage docs.

## [0.0.1] - 2025-02-23

### Added
- Initial release: Vite plugin (`enforce: "pre"`, `load` hook) transforming `*.svg?solid` imports into SolidJS components.
- Fast SVG parsing via [@thednp/domparser](https://github.com/thednp/domparser), codegen via `createElement` + `solid-js/web` `Dynamic`.
- TypeScript module declaration for `*.svg?solid`.

[Unreleased]: https://github.com/thednp/vite-solid-svg/compare/0.1.1...HEAD
[0.1.1]: https://github.com/thednp/vite-solid-svg/compare/0.1.0...0.1.1
[0.1.0]: https://github.com/thednp/vite-solid-svg/compare/0.0.8...0.1.0
[0.0.8]: https://github.com/thednp/vite-solid-svg/compare/0.0.7...b385422
[0.0.7]: https://github.com/thednp/vite-solid-svg/compare/0.0.6...0.0.7
[0.0.6]: https://github.com/thednp/vite-solid-svg/compare/0.0.5...0.0.6
[0.0.5]: https://github.com/thednp/vite-solid-svg/compare/0.0.4...0.0.5
[0.0.4]: https://github.com/thednp/vite-solid-svg/compare/0.0.3...0.0.4
[0.0.3]: https://github.com/thednp/vite-solid-svg/compare/0.0.2...0.0.3
[0.0.2]: https://github.com/thednp/vite-solid-svg/compare/0.0.1...0.0.2
[0.0.1]: https://github.com/thednp/vite-solid-svg/releases/tag/0.0.1
