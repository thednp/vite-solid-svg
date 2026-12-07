import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { transformWithOxc, createFilter } from "vite";
import { htmlToSolid } from "./htmlToSolid.mjs";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const cwd = process.cwd();

/** @typedef {typeof import("./types").VitePluginSolidSVG} VitePluginSolidSVG */
/** @typedef {import("./types").VitePluginSvgSolidOptions} VitePluginSvgSolidOptions */
/** @typedef {import("vite").BuildAppHook} BuildAppHook */
/** @typedef {import("vite").ResolvedConfig} ResolvedConfig */

/**
 * Compiles SVGs to Solid component code
 * @param {string} svgCode
 * @returns {string} the compiled code
 */
function transformSvgToSolid(svgCode) {
  // Convert the SVG string directly to Solid code
  const solidCode = htmlToSolid(svgCode);

  // Wrap the converted code in a component
  const componentCode = `
import { createElement } from "@createElement";
import { merge } from "solid-js";

export default (props = {}) => {
	return ${solidCode.code};
};
`.trim();

  return componentCode;
}

/** @type {VitePluginSolidSVG} */
export default function vitePluginSvgSolid(options = {}) {
  const { oxcOptions, include = ["**/*.svg?solid"], exclude } = options;
  const filter = createFilter(include, exclude);
  const postfixRE = /[?#].*$/s;
  /** @type {ResolvedConfig} */
  let config;

  return {
    name: "solid-svg",
    enforce: "pre",

    // istanbul ignore next - impossible to test outside of vite runtime
    configResolved(cfg) {
      config = cfg;
    },
    // istanbul ignore next - impossible to test outside of vite runtime
    config() {
      return {
        resolve: {
          alias: {
            "@createElement": path.resolve(__dirname, "./createElement.mjs"),
          },
        },
      };
    },
    async load(id) {
      if (filter(id)) {
        const file = id.replace(postfixRE, "");
        // Resolve the file path
        /* istanbul ignore next @preserve - we cannot test this outside the vite runtime */
        const filePath =
          !file.startsWith(cwd) && file.startsWith("/") && config?.publicDir
            ? path.resolve(config.publicDir, file.slice(1))
            : file;
        // Read the SVG file
        const svgCode = await fs.promises.readFile(filePath, "utf8");

        // Transform SVG to Solid component
        const componentCode = transformSvgToSolid(svgCode);

        // Transform the component code using oxc.
        // `htmlToSolid` emits plain createElement() calls — never JSX — so "js"
        // is the correct lang. Output is byte-identical to "jsx" for this input;
        // the reason for "js" is that it rejects JSX loudly if codegen ever
        // regresses, instead of silently letting it through.
        // Keep sourcemaps on: Vite's dev server inlines a sourcemap into every
        // JS module regardless, and its high-resolution fallback map is larger
        // than the one oxc generates here. Production is unaffected
        // (build.sourcemap defaults to false).
        // Note `oxcOptions` can still override `lang`/`sourcemap`.
        const { code, map } = await transformWithOxc(componentCode, id, {
          lang: "js",
          sourcemap: true,
          ...oxcOptions,
        });

        return { code, map };
      }
      return null;
    },
  };
}
