import { defineConfig } from "vite-plus";
import solid from "@solidjs/vite-plugin";
import svg from "./src/index.mjs";

export default defineConfig({
  staged: {
    "*": "vp check --fix",
  },
  fmt: {},
  lint: {
    jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
    rules: { "vite-plus/prefer-vite-plus-imports": "error" },
    options: { typeAware: true, typeCheck: true },
  },
  root: "./demo",
  base: "./",
  // The suite runs in Node without a DOM: the Solid runtime must resolve to its
  // server build so `createElement` renders markup strings.
  // `test.environment: "node"` is also load-bearing — without it the Solid
  // plugin's `configEnvironment` hook injects a "browser" condition in test
  // mode, which wins over "node" (exports key order) and loads `web.dev.js`.
  // `environments.client` keeps the browser build for `vp dev`.
  resolve: {
    conditions: ["node", "development", "import"],
  },
  environments: {
    client: {
      resolve: {
        conditions: ["browser", "development", "import"],
      },
    },
  },
  test: {
    environment: "node",
    root: "./",
    include: ["tests/**.test.ts"],
    coverage: {
      provider: "istanbul",
      reporter: ["html", "text", "lcov"],
      enabled: true,
      include: ["src/index.mjs", "src/createElement.mjs", "src/htmlToSolid.mjs"],
    },
  },
  plugins: [
    solid(),
    svg({
      include: ["**/*.svg?solid"],
    }),
  ],
  server: {
    port: 4000,
  },
  build: {
    target: "esnext",
  },
});
