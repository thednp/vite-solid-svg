import fs from "node:fs";
import path from "node:path";
import { transformWithOxc, createFilter } from "vite";
import { htmlToSolid } from "./htmlToSolid.mjs";
import { fileURLToPath } from "node:url";

// The converter helpers declared in `src/types.d.ts` are part of the public
// API of the package root, re-export them so the types match the runtime.
export { DomToSolid, htmlToDOM, htmlToSolid, quoteText } from "./htmlToSolid.mjs";
export { parseSvg } from "./svgParser.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/** @typedef {typeof import("./types").VitePluginSolidSVG} VitePluginSolidSVG */
/** @typedef {import("./types").VitePluginSvgSolidOptions} VitePluginSvgSolidOptions */
/** @typedef {import("vite").BuildAppHook} BuildAppHook */
/** @typedef {import("vite").ResolvedConfig} ResolvedConfig */

/**
 * Reads an SVG file.
 *
 * Vite resolves root absolute ids (e.g. `/logo.svg?solid`) against the
 * public directory, but every other id is a plain file system path, even
 * when it points outside of the current working directory. The public
 * directory is therefore only used as a fallback for ids that cannot be
 * read from disk.
 *
 * @param {string} file
 * @param {string | undefined} publicDir
 * @returns {Promise<string>}
 */
async function readSvg(file, publicDir) {
  try {
    return await fs.promises.readFile(file, "utf8");
  } catch (error) {
    if (!publicDir || !file.startsWith("/")) throw error;
    return await fs.promises.readFile(path.resolve(publicDir, file.slice(1)), "utf8");
  }
}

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

        // Read the SVG file
        const svgCode = await readSvg(file, config?.publicDir);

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
