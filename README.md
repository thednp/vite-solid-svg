# vite-solid-svg

<img width="100%" src="banner.svg" alt="vite-solid-svg">

[![Coverage Status](https://coveralls.io/repos/github/thednp/vite-solid-svg/badge.svg)](https://coveralls.io/github/thednp/vite-solid-svg)
[![ci](https://github.com/thednp/vite-solid-svg/actions/workflows/ci.yml/badge.svg)](https://github.com/thednp/vite-solid-svg/actions/workflows/ci.yml)
[![NPM Version](https://img.shields.io/npm/v/vite-solid-svg.svg)](https://www.npmjs.com/package/vite-solid-svg)

A Vite plugin that transforms SVG files into **Solid 2** components using the [DOMParser](https://github.com/thednp/domparser).
Why this one? It's 3x faster than any SVGO powered plugin. Check the [React](https://github.com/thednp/vite-react-svg) version for more info.

## Features

- 🚀 Fast transformation using [DOMParser](https://github.com/thednp/domparser)
- 🎯 TypeScript support
- 🔧 Configurable transformation options
- 🔥 Hot Module Replacement (HMR) support
- ⚡ Vitest powered tests

## Requirements

- `solid-js` `^2.0.4` and `@solidjs/web` `^2.0.4`
- A Solid 2 build toolchain, e.g. [`@solidjs/vite-plugin`](https://www.npmjs.com/package/@solidjs/vite-plugin)
- `jsxImportSource` set to `"@solidjs/web"` in your `tsconfig.json`

## Installation

```bash
npm install -D vite-solid-svg
```

```bash
pnpm add -D vite-solid-svg
```

```bash
yarn add -D vite-solid-svg
```

```bash
deno add npm:vite-solid-svg
```

```bash
bun install vite-solid-svg
```

## Usage

### Configuration

```ts
// vite.config.ts
import { defineConfig } from "vite";
import solid from "@solidjs/vite-plugin";
import solidSVG from "vite-solid-svg";

export default defineConfig({
  plugins: [
    // other plugins
    solid(),
    solidSVG({
      // optional
    }),
  ],
});
```

### Options

While the default options work just fine, for your convenience the plugin allows you to set them all:

```ts
interface VitePluginSolidSvgOptions {
  oxcOptions?: OxcOptions;
  esbuildOptions?: EsbuildTransformOptions;
  include?: string | RegExp | (string | RegExp)[];
  exclude?: string | RegExp | (string | RegExp)[];
}
```

- `oxcOptions`: additional oxc transformation options for `rolldown`;
- `esbuildOptions`: **deprecated** [EsbuildTransformOptions](https://esbuild.github.io/api/#transform) esbuild will make sure the plugin will work seamless within the Vite ecosystem and provides some additional options;
- `include`: filter option to **include** one or more RegExp for file IDs; the default value is `["**/*.svg?solid"]`;
- `exclude`: filter option to **exclude** one or more RegExp for file IDs.

**Note** - If you modify or add more include filters and you're using Typescript, you should also define new global modules.

### Typescript

To add typescript support, edit your `src/vite-env.d.ts` (or any global types you have set in your app) as follows:

```ts
/// <reference types="vite/client" />
/// <reference types="vite-solid-svg" />
```

### In Your Code

```ts
import Icon from './icon.svg?solid'

const app = () => {
  return <div>
    <Icon
      class='my-icon'
      width={24} height={24}
      style={{ fill: "currentColor" }}
    />
  </div>
}
```

**Notes**:

- All properties present in the markup of your SVG files will be used as default values;
- The `viewBox` and `xmlns` properties are somewhat required in order for the SVG to be rendered properly;
- The plugin will also resolve SVG files from the `/public` folder or any valid `viteConfig.publicDir` option.

### How it works

Each `*.svg?solid` import is compiled to a Solid component that renders via a
memoized [`dynamic()`](https://docs.solidjs.com/reference/jsx-components/dynamic)
factory, so no `<Dynamic />` wrapper or extra prop round-trips are involved:

```js
import { createElement } from "@createElement";
import { merge } from "solid-js";

export default function SVGComponent(props = {}) {
  return createElement("svg", merge({ viewBox: "...", ... }, props), /* children */);
}
```

Root-level SVG attributes become defaults and **your props win**, thanks to
`merge(defaults, props)`.

### Migrating from Solid 1

```diff
- import { mergeProps } from "solid-js/web";
+ import { merge } from "solid-js";
```

Update `tsconfig.json`:

```diff
- "jsxImportSource": "solid-js"
+ "jsxImportSource": "@solidjs/web"
```

And switch your Vite plugin:

```diff
- import solid from "vite-plugin-solid";
+ import solid from "@solidjs/vite-plugin";
```

## Acknowledgments

- [vite-plugin-svgr](https://github.com/pd4d10/vite-plugin-svgr) - For inspiration on the plugin architecture.
- [vite-react-svg](https://github.com/thednp/vite-react-svg) - For a React version.
- [tinymce-solid](https://github.com/thednp/tinymce-solid) - For the Vite+ toolchain setup.

## License

**vite-solid-svg** is released under [MIT License](LICENSE).
