# AGENTS.md

Guidance for AI coding agents working in this repo. Keep changes small, typed, and covered by tests.

## Project summary

`vite-solid-svg` is a Vite plugin (ESM only) that transforms `*.svg?solid` imports into Solid 2 components. Fast SVG parsing via `@thednp/domparser`, codegen to `createElement()` calls rendered through `@solidjs/web`'s `dynamic` factory.

**Solid 2 only.** The generated components import `merge` from `solid-js` and the runtime helper uses `dynamic()` from `@solidjs/web`. Consumer apps must be on `solid-js ^2.0.4` + `@solidjs/web ^2.0.4` and compile JSX with `@solidjs/vite-plugin` (or another Solid 2 toolchain).

## Repo layout

- `src/index.mjs` — plugin entry (`name: "solid-svg"`, `enforce: "pre"`, `load` hook). Reads the SVG file, calls `htmlToSolid`, wraps in `SVGComponent`, runs `transformWithOxc` (Vite 8+) or `transformWithEsbuild` (Vite ≤7, via `buildStart` + `this.meta.viteVersion`). Keep `include` default `["**/*.svg?solid"]`.
- `src/htmlToSolid.mjs` — `htmlToDOM` / `DomToSolid` / `htmlToSolid` / `quoteText` / `solidValue`. Root element emits `merge({...defaults}, props)`; children emit plain `{...attrs}`. Do not break this — it fixes issue #2 (user props must win).
- `src/createElement.mjs` — runtime `createElement(tag, props, ...children)` built on a memoized `dynamic(tag, { static: true })` + `createComponent`, with a single `merge()` per element. Aliased as `@createElement` via the plugin `config()` hook.
- `src/types.d.ts` — public types (`VitePluginSvgSolidOptions`, `VitePluginSolidSVG`, `htmlToSolid`, `DomToSolid`, …). `src/global.d.ts` — `*.svg?solid` module declaration; JSX-level types come from `@solidjs/web`.
- `tests/index.test.ts`, `tests/fixtures/` — vitest suite. `vite` is mocked (`transformWithOxc` / `transformWithEsbuild`).
- `demo/` — Solid 2 demo app (`App.tsx`, `vite-env.d.ts`). Served from `vite.config.ts` with `root: "./demo"`.
- `vite.config.ts` — dev/demo config (lint, fmt, staged). `vitest.config.ts` — test/coverage config (istanbul, `src/*.mjs` only) with `resolve.conditions` pinned to Node so the suite runs without a DOM. `tsconfig.json` — `jsxImportSource: "@solidjs/web"`.

## Commands

Vite+ (`vp`) owns formatting, lint, types, tests and builds. pnpm remains the package manager.

```sh
vp install          # after pulling changes
vp check            # fmt + lint + typecheck (use --fix to apply)
vp test             # run the suite once
vp test watch       # watch mode
vp dev              # serve demo/ on port 4000
```

Via package.json scripts: `pnpm dev`, `pnpm test`, `pnpm test:watch`, `pnpm format`, `pnpm lint`, `pnpm lint:types`, `pnpm lint:code`, `pnpm fix:ts`, and `pnpm prepublishOnly`.

Run `vp check` and `vp test` before considering work done.

## Code conventions

- ESM only (`"type": "module"`). Source is `.mjs` with JSDoc type annotations referencing `./types`; real types live in `src/*.d.ts`. When changing `.mjs` behavior, update `src/types.d.ts` to match.
- Format with `vp fmt` (Oxfmt). Lint with `vp lint` (Oxlint, type-aware). No Deno tooling — don't reintroduce `deno fmt`/`deno lint`/`deno task`.
- `esbuildOptions` is deprecated but must keep working for Vite ≤7 compat. Gate new transform options behind `isOxc` the same way `oxcOptions` / `esbuildOptions` are handled in `src/index.mjs`.
- Coverage uses istanbul with `/* istanbul ignore next */` on Vite-runtime-only branches (`configResolved`, parts of `load`). Don't remove those comments; don't add untestable runtime branches without them.
- Keep `package.json#files` in sync if you add/remove shipped files under `src/`.
- `vitest.config.ts` must keep `resolve.conditions: ["node", "development", "import"]`; it's what makes the Node/`@solidjs/web` server build the one under test, so `createElement` renders markup strings in a DOM-less environment.
- `vite.config.ts` must keep `root: "./demo"`. Serving the repo root instead makes Vite resolve the root `tsconfig.json` (`jsx: "preserve"`) for `demo/App.tsx`, which leaves raw JSX for `vite:import-analysis` and breaks the demo.

## Tests

- Add/extend cases in `tests/index.test.ts` for any `htmlToSolid` / `DomToSolid` / plugin `load` change. Fixture SVG lives in `tests/fixtures/solid.svg`; plugin contexts in `tests/fixtures/mock.ts`.
- Assert on generated code strings (`SVGComponent`, `createElement`, `merge`, `viewBox`, `props = {}`) — see existing tests.
- Keep 100% coverage of `src/` (check `vp test` coverage output).

## Docs

- Update `README.md` when options or usage change.
- Update `CHANGELOG.md` (Keep a Changelog) under `[Unreleased]`.
- `llms.txt` is the LLM-consumable summary — update it if the public API changes.

## Git

- Don't commit unless asked. Don't change git config, skip hooks, or force-push.
- Small, focused diffs; never commit secrets or `node_modules/` / `coverage/` output.

<!--VITE PLUS START-->

# Using Vite+, the Unified Toolchain for the Web

This project is using Vite+, a unified toolchain built on top of Vite, Rolldown, Vitest, tsdown, Oxlint, Oxfmt, and Vite Task. Vite+ wraps runtime management, package management, and frontend tooling in a single global CLI called `vp`. Vite+ is distinct from Vite, and it invokes Vite through `vp dev` and `vp build`. Run `vp help` to print a list of commands and `vp <command> --help` for information about a specific command.

Docs are local at `node_modules/vite-plus/docs` or online at https://viteplus.dev/guide/.

## Built-in Commands vs Scripts

`vp <name>` runs a built-in command. `vp run <name>` runs a `package.json` script or a `vite.config.ts` task. Scripts cannot overwrite built-ins, so `vp dev` and `vp run dev` may do different things. Check `package.json` and `vite.config.ts` first, and run `vp run <name>` when the project defines a script or task with that name.

## Running Scripts

Run TypeScript and JavaScript files with `vpx <file>`, for example `vpx ./scripts/seed.ts --dry-run`. It handles enums, decorators, JSX, and tsconfig `paths`, so do not add `tsx` or `ts-node` to run scripts. `vpx --watch <file>` reruns the file when a file it uses changes, in place of `tsx watch`. `vp node <file>` runs plain Node.js.

## Tool Versions

Run `vp toolchain` to show versions and relationships in the active Vite+
release. Add a tool name to select part of the graph. For example, run
`vp toolchain vite`. Use `--global` to ignore the local `vite-plus` package. Use
`vp why <package>` to show the package-manager dependency graph.

## Review Checklist

- [ ] Run `vp install` after pulling remote changes and before getting started.
- [ ] Run `vp check` and `vp test` to format, lint, type check and test changes.
- [ ] Check if there are `vite.config.ts` tasks or `package.json` scripts necessary for validation, run via `vp run <script>`.
- [ ] If setup, runtime, or package-manager behavior looks wrong, run `vp env doctor` and include its output when asking for help.

<!--VITE PLUS END-->
