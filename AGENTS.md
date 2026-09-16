# AGENTS.md

Guidance for AI coding agents working in this repo. Keep changes small, typed, and covered by tests.

## Project summary

`vite-solid-svg` is a Vite plugin (ESM only) that transforms `*.svg?solid` imports into SolidJS components. Fast SVG parsing via `@thednp/domparser`, codegen to `createElement()` calls rendered with `solid-js/web` `Dynamic`.

## Repo layout

- `src/index.mjs` — plugin entry (`name: "solid-svg"`, `enforce: "pre"`, `load` hook). Reads the SVG file, calls `htmlToSolid`, wraps in `SVGComponent`, runs `transformWithOxc` (Vite 8+) or `transformWithEsbuild` (Vite ≤7, via `buildStart` + `this.meta.viteVersion`). Keep `include` default `["**/*.svg?solid"]`.
- `src/htmlToSolid.mjs` — `htmlToDOM` / `DomToSolid` / `htmlToSolid` / `quoteText` / `solidValue`. Root element emits `mergeProps({...defaults}, props)`; children emit plain `{...attrs}`. Do not break this — it fixes issue #2 (user props must win).
- `src/createElement.mjs` — runtime `createElement(tag, props, ...children)` wrapper around `Dynamic`. Aliased as `@createElement` via plugin `config()` hook.
- `src/types.d.ts` — public types (`VitePluginSvgSolidOptions`, `VitePluginSolidSVG`, `htmlToSolid`, `DomToSolid`, …). `src/global.d.ts` — `*.svg?solid` module declaration.
- `tests/index.test.ts`, `tests/fixtures/` — vitest suite. `vite` is mocked (`transformWithOxc` / `transformWithEsbuild`).
- `demo/` — Solid demo app (`App.tsx`, `vite-env.d.ts`). Run with `pnpm dev`.
- `vite.config.ts` / `vitest.config.ts` / `tsconfig.json` — build, test/coverage (istanbul, `src/*.mjs` only), TS config.

## Commands

Use `pnpm` (repo has `pnpm-workspace.yaml`, `packageManager: pnpm@12.4.2`).

- `pnpm test` — run vitest suite (`vitest --config vitest.config.ts`).
- `pnpm dev` — serve `demo/` on port 4000.
- `pnpm lint` / `pnpm lint:ts` — `deno lint src/*.mjs`.
- `pnpm fix:ts` — `deno lint src/*.mjs --fix`.
- `pnpm format` — `deno fmt src/*.mjs src/*.ts demo/*.tsx`.
- `pnpm check:ts` — `tsc -noEmit`.

Run `pnpm test` and `pnpm check:ts` before considering work done. `deno` must be available for lint/format.

## Code conventions

- ESM only (`"type": "module"`). Source is `.mjs` with JSDoc type annotations referencing `./types`; real types live in `src/*.d.ts`. When changing `.mjs` behavior, update `src/types.d.ts` to match.
- `deno fmt` style: double quotes, semicolons, 2-space indent. `deno lint` must pass.
- `esbuildOptions` is deprecated but must keep working for Vite ≤7 compat. Gate new transform options behind `isOxc` the same way `oxcOptions` / `esbuildOptions` are handled in `src/index.mjs`.
- Coverage uses istanbul with `/* istanbul ignore next */` on Vite-runtime-only branches (`configResolved`, parts of `load`). Don't remove those comments; don't add untestable runtime branches without them.
- Keep `package.json#files` in sync if you add/remove shipped files under `src/`.

## Tests

- Add/extend cases in `tests/index.test.ts` for any `htmlToSolid` / `DomToSolid` / plugin `load` change. Fixture SVG lives in `tests/fixtures/solid.svg`; plugin contexts in `tests/fixtures/mock.ts`.
- Assert on generated code strings (`SVGComponent`, `createElement`, `mergeProps`, `viewBox`, `props = {}`) — see existing tests.
- Keep 100% coverage of `src/` (check `pnpm test` coverage output).

## Docs

- Update `README.md` when options or usage change.
- Update `CHANGELOG.md` (Keep a Changelog) under `[Unreleased]`.
- `llms.txt` is the LLM-consumable summary — update it if the public API changes.

## Git

- Don't commit unless asked. Don't change git config, skip hooks, or force-push.
- Small, focused diffs; never commit secrets or `node_modules/` / `coverage/` output.
