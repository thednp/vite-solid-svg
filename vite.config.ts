import { defineConfig } from "vite-plus";

export default defineConfig({
  staged: {
    "*": "vp check --fix",
  },
  fmt: {},
  lint: {
    jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
    rules: { "vite-plus/prefer-vite-plus-imports": "error" },
    // `demo/` is its own workspace package with its own config and tsconfig;
    // it is type-checked via `tsc -p demo/tsconfig.json` (see lint:types).
    ignorePatterns: ["demo/**"],
    options: { typeAware: true, typeCheck: true },
  },
  // The suite runs in Node without a DOM: the Solid runtime must resolve to its
  // server build so `createElement` renders markup strings. `test.environment:
  // "node"` is also load-bearing — without it the Solid plugin's
  // `configEnvironment` hook injects a "browser" condition in test mode, which
  // wins over "node" (exports key order) and loads `web.dev.js`. The browser
  // build for the demo is pinned in `demo/vite.config.ts` instead.
  resolve: {
    conditions: ["node", "development", "import"],
  },
  test: {
    environment: "node",
    root: "./",
    include: ["tests/**.test.ts"],
    coverage: {
      provider: "istanbul",
      reporter: ["html", "text", "lcov"],
      enabled: true,
      include: [
        "src/index.mjs",
        "src/createElement.mjs",
        "src/htmlToSolid.mjs",
        "src/svgParser.mjs",
      ],
    },
  },
});
