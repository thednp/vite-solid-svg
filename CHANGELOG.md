# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.2.2] - 2026-12-10

### Changed

- Parsing now goes through `src/svgParser.mjs`, a thin adapter over `@thednp/domparser` (^0.3.2) with `decodeEntities: true`: XML entities are decoded in attribute values and text, CDATA sections are recovered as literal text, and processing instructions are flattened to leaf nodes. Known upstream limitation: SVG shape elements are treated as self-closing, so children of a shape element become siblings.
- Updated dependencies: `@thednp/domparser` `^0.2.1` → `^0.3.2` (dependency and peer dependency).
- The demo is now its own private workspace package (`demo/package.json`, registered in `pnpm-workspace.yaml`) with its own `vite.config.ts` and dependencies (`solid-js`, `@solidjs/web`, `@solidjs/vite-plugin`, `vite`), served via `vp dev demo`. The root package no longer depends on `@solidjs/vite-plugin`, and the root `vite.config.ts` is test/lint-only.

### Fixed

- Fixed invalid JavaScript generated for text nodes containing backticks, `${` or backslashes (text is now emitted as a JSON string literal), and for attribute keys containing quotes (keys are JSON escaped).
- Fixed comments and processing instructions generating `createElement("undefined", …)`; they are now skipped, and a nested processing instruction no longer swallows its following siblings.
- Fixed the component root when an XML declaration or leading text precedes the root element.
- Fixed a falsy non-string input (e.g. `0`, `false`) returning an empty result instead of throwing a `TypeError`.
- Fixed root-absolute ids pointing outside the working directory being resolved against `publicDir`; files are now read from disk first, with `publicDir` only as a fallback.
- The converter helpers declared in `src/types.d.ts` are now re-exported from the package entry point, matching the shipped types.

## [0.2.1] - 2026-12-07

### Changed

- Updated dependencies: `solid-js` `^2.0.4` → `^2.0.5`, `@solidjs/web` `^2.0.4` → `^2.0.5`, `@thednp/domparser` `^0.2.0` → `^0.2.1`.
- `createFilter` and `transformWithOxc` are now imported statically from `vite`; `vite` is a peer dependency (`^8.0.0`) satisfied by the consumer's own install, and a `devDependency` (catalog version) here for local development and tests.
- Peer ranges relaxed: `solid-js` and `@solidjs/web` `^2.0.4` → `^2.0.0`.
- `package.json#files` now ships the whole `src/` directory plus `package.json`; added `"sideEffects": false`.
- Tests no longer mock `vite`, and the Vite 7/8 dual-path fixture (`tests/fixtures/mock.ts`) is deleted; `test.include` is pinned to `tests/**.test.ts` in `vite.config.ts`.

### Removed

- **Removed the Vite ≤7 esbuild fallback (breaking)**: `esbuildOptions` is gone from `VitePluginSvgSolidOptions`, and the `buildStart` + `this.meta.viteVersion` detection with the `transformWithEsbuild` path are gone from `src/index.mjs`. The plugin now always transforms with `transformWithOxc(componentCode, id, { lang: "js", sourcemap: true, ...oxcOptions })`.
- Dropped the `@rollup/pluginutils` dependency.

### Migration for consumers

If you were passing `esbuildOptions`, drop it — only `oxcOptions` is forwarded now:

```diff
solidSVG({
-  esbuildOptions: { target: "es2018" },
  oxcOptions: { target: "esnext" },
});
```

## [0.2.0] - 2026-12-06

### Added

- Migrated the toolchain to Vite+ (`vp`): `vp fmt` (Oxfmt), `vp lint` (Oxlint, type-aware), `vp check`, `vp test`, `vp dev`. All Deno tooling removed.
- Added `AGENTS.md` (agent contributor guidance) and `llms.txt` (LLM-consumable summary) to shipped `package.json#files`.

### Changed

- **Solid 2 support (breaking)**: the generated components and the `createElement` runtime now target `solid-js ^2.0.4` + `@solidjs/web ^2.0.4` instead of `solid-js ^1.9.x` + `solid-js/web`.
  - Codegen emits `import { merge } from "solid-js"` and `merge({...defaults}, props)` (was `mergeProps` from `solid-js/web`).
  - `src/createElement.mjs` uses a memoized `dynamic(tag, { static: true })` + `createComponent` with a single `merge()` per element (Solid 2's replacement for the deprecated `<Dynamic />` wrapper).
  - `jsxImportSource` is `@solidjs/web` (root `tsconfig.json` and `src/global.d.ts`).
- Demo migrated to Solid 2: `demo/index.tsx` renders via `render` from `@solidjs/web`.
- `vite.config.ts` uses `@solidjs/vite-plugin` and serves `root: "./demo"`.
- Test/coverage config moved into `vite.config.ts` (no separate `vitest.config.ts`): `test.environment: "node"`, `test.root: "./"`, and top-level `resolve.conditions` pinned to Node so the suite runs without a DOM against the `@solidjs/web` server build. `environments.client` pins the browser conditions so `vp dev` still resolves `web.dev.js`.
- Updated `pnpm-workspace.yaml` with the Vite+ catalog, `minimumReleaseAgeExclude` entries and `peerDependencyRules`, matching `tinymce-solid`.
- GitHub workflows moved to Vite+ (`voidzero-dev/setup-vp`, `vp check` / `vp test` / `vp pm publish --provenance`); Deno setup steps removed.
- `package.json` scripts now delegate to `vp`: `dev`, `test`, `test:watch`, `format`, `lint`, `lint:types`, `lint:code`, `fix:ts`, `prepublishOnly`.

### Fixed

- Fix `pnpm dev` failing with `Failed to parse source for import analysis ... make sure to not set jsx to preserve` on `demo/App.tsx`. The script passed `demo` positionally (`vp dev demo`), which overrode the `root: "./demo"` from `vite.config.ts` and made Vite resolve the repo-root `tsconfig.json` for the demo, leaving raw JSX for `vite:import-analysis`. The script is now plain `vp dev`.
- Fix `vp test` failing with `ReferenceError: document is not defined` in the `createElement` tests. `@solidjs/vite-plugin`'s `configEnvironment` hook replaces resolve conditions and injects a `browser` condition in test mode, which wins over `node` in `@solidjs/web`'s export map and loaded the DOM build. Setting `test.environment: "node"` suppresses that injection.

### Removed

- Dropped `vite-plugin-solid` (replaced by `@solidjs/vite-plugin`) and removed `vitest.config.ts` (its responsibilities now live in `vite.config.ts`).
- Removed Deno-based scripts (`deno fmt`, `deno lint`).

### Migration for consumers

```diff
- import { mergeProps } from "solid-js/web";
+ import { merge } from "solid-js";
```

Update `tsconfig.json` `jsxImportSource` to `"@solidjs/web"` and use `@solidjs/vite-plugin`.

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

[Unreleased]: https://github.com/thednp/vite-solid-svg/compare/0.2.2...HEAD
[0.2.2]: https://github.com/thednp/vite-solid-svg/compare/0.2.1...0.2.2
[0.2.1]: https://github.com/thednp/vite-solid-svg/compare/0.2.0...0.2.1
[0.2.0]: https://github.com/thednp/vite-solid-svg/compare/0.1.1...0.2.0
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
