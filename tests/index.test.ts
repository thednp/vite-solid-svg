import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import vm from "node:vm";
import { describe, expect, it } from "vite-plus/test";
import type { VitePluginSvgSolidOptions } from "../src/types";

// import plugin
import svgSolid from "../src/index.mjs";

import { DomToSolid, htmlToSolid } from "../src/htmlToSolid.mjs";
import { createElement } from "../src/createElement.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));

type Load = (id: string, ops?: { ssr: boolean }) => Promise<{ code: string; map: null } | null>;

describe("vite-solid-svg", () => {
  it("should be a function", () => {
    expect(typeof svgSolid).toBe("function");
  });

  it("should return a vite plugin object", () => {
    const plugin = svgSolid();
    expect(plugin).toHaveProperty("name", "solid-svg");
    expect(plugin).toHaveProperty("enforce", "pre");
    expect(typeof plugin.load).toBe("function");
  });

  it("should transform svg files with ?solid query with vite", async () => {
    const plugin = svgSolid();

    const svgPath = resolve(__dirname, "./fixtures/solid.svg");
    const result = await (plugin.load as Load)(svgPath + "?solid");

    expect(result).toBeDefined();
    expect(typeof result?.code).toBe("string");

    // Check if the transformed code includes Solid imports
    expect(result?.code).toContain("import { createElement } from");

    // Check if the transformed code includes Solid imports
    expect(result?.code).toContain("import { merge } from");

    // Check if the transformed code creates a component
    expect(result?.code).toContain("export default (props = {})");

    // Check if the component handles props
    expect(result?.code).toContain("props = {}");

    // Check if SVG content is included
    expect(result?.code).toContain("viewBox");

    // Check map is generated
    expect(result?.map).not.toBe(null);
  });

  it("should not transform non-svg files", async () => {
    const plugin = svgSolid();
    const result = await (plugin.load as Load)("test.js?solid");
    expect(result).toBeNull();
  });

  it("should not transform svg files without ?solid query", async () => {
    const plugin = svgSolid();
    const result = await (plugin.load as Load)("test.svg");
    expect(result).toBeNull();
  });

  it("should resolve root absolute ids against the public directory", async () => {
    const plugin = svgSolid();
    // @ts-expect-error - `configResolved` is a vite hook
    plugin.configResolved?.({ publicDir: resolve(__dirname, "./fixtures") });
    const result = await (plugin.load as Load)?.("/solid.svg?solid");
    expect(result?.code).toContain("viewBox");
  });

  it("should throw when the svg file cannot be found", async () => {
    const plugin = svgSolid();
    await expect((plugin.load as Load)?.("/missing.svg?solid")).rejects.toThrow(/ENOENT/);
    await expect((plugin.load as Load)?.("missing.svg?solid")).rejects.toThrow(/ENOENT/);
  });

  it("should work with aria and data attributes", () => {
    // a set of tests to add full coverage
    const html = `
  <fieldset>
    "This is a text node"
    <button class="btn" aria-disabled="true" data-disabled="true" disabled>click me</button>
  </fieldset>
    `.trim();

    const code = htmlToSolid(html);
    expect(code.attributes).toEqual({});
  });

  it("should not quote single-char attribute names", () => {
    const { code } = htmlToSolid(
      '<svg viewBox="0 0 10 10"><text x="10" y="6">hi</text><path d="M0 0"/></svg>',
    );
    expect(code).toContain('x: "10"');
    expect(code).toContain('y: "6"');
    expect(code).toContain('d: "M0 0"');
    expect(code).not.toContain('"x"');
  });

  it("should escape attribute values so generated code stays valid", () => {
    const { code } = htmlToSolid(`<svg viewBox="0 0 10 10" aria-label='say "hi"'></svg>`);
    expect(code).toContain('\\"hi\\"');
    expect(() => new vm.Script(code)).not.toThrow();
  });

  it("should escape text content so generated code stays valid", () => {
    const { code } = htmlToSolid('<svg viewBox="0 0 10 10"><text>`tick` ${evil} a\\b</text></svg>');
    // text nodes are JSON string literals now, no template interpolation
    expect(code).toContain('"`tick` ${evil} a\\\\b"');
    expect(() => new vm.Script(code)).not.toThrow();
  });

  it("should decode entities in attributes and text", () => {
    const { code, attributes } = htmlToSolid(
      '<svg data-a="a&amp;b"><text>x &#8212; y</text></svg>',
    );
    expect(attributes?.["data-a"]).toBe("a&b");
    expect(code).toContain("x — y");
  });

  it("should render CDATA sections as literal text", () => {
    const { code } = htmlToSolid("<svg><text><![CDATA[a < b & c]]></text></svg>");
    expect(code).toContain('"a < b & c"');
    expect(code).not.toContain("undefined");
  });

  it("should skip comments and processing instructions", () => {
    const { code } = htmlToSolid('<?xml version="1.0"?><svg><!-- note --><path d="M0 0"/></svg>');
    expect(code).toContain('createElement("path"');
    expect(code).not.toContain("undefined");
    expect(code).not.toContain("?xml");
  });

  it("should keep siblings after a nested processing instruction", () => {
    const { code } = htmlToSolid('<svg><?php echo 1 ?><path d="M0 0"/></svg>');
    expect(code).toContain('createElement("path"');
  });

  it("should throw for falsy non-string input", () => {
    for (const input of [0, false]) {
      try {
        // @ts-expect-error - we need to test these cases
        htmlToSolid(input);
        expect.unreachable("should throw");
      } catch (er: unknown) {
        expect(er).toBeInstanceOf(TypeError);
      }
    }
  });

  it("should handle node inputs without attributes or text value", () => {
    expect(DomToSolid({ tagName: "g", nodeName: "G", children: [] } as never)).toBe(
      'createElement("g", merge({}, props))',
    );
    expect(DomToSolid({ nodeName: "#text", nodeValue: "" } as never)).toBe("");
    expect(DomToSolid({ nodeName: "#cdata", nodeValue: "x" } as never)).toBe('"x"');
  });

  it("should re-export the converter helpers from the package entry", async () => {
    const entry = await import("../src/index.mjs");
    expect(typeof entry.htmlToSolid).toBe("function");
    expect(typeof entry.htmlToDOM).toBe("function");
    expect(typeof entry.DomToSolid).toBe("function");
    expect(typeof entry.quoteText).toBe("function");
    expect(typeof entry.parseSvg).toBe("function");
    expect(entry.htmlToSolid).toBe(htmlToSolid);
  });

  it("should handle invalid markup", () => {
    expect(htmlToSolid()).toEqual({ code: "", attributes: {} });

    try {
      // @ts-expect-error - we need to test this case
      htmlToSolid({});
    } catch (er: unknown) {
      expect(er).toBeInstanceOf(TypeError);
      expect((er as TypeError).message).toEqual("input must be a string");
    }
  });

  it("cover createElement", () => {
    const mk = createElement(
      "div",
      {},
      // @ts-expect-error - this case is only for Ryan's playground
      createElement("span"),
      createElement("span", {}, "This is a span text"),
    );
    console.log(mk);
  });

  it("createElement merges component, props and children in one pass", () => {
    type T = { t: string };
    const noKids = createElement("path", { d: "M0 0" }) as unknown as T;
    expect(noKids.t).toContain('<path d="M0 0">');

    const oneKid = createElement("text", {}, "hi") as unknown as T;
    expect(oneKid.t).toContain("hi");

    const twoKids = createElement("g", { fill: "none" }, "a", "b") as unknown as T;
    expect(twoKids.t).toContain("ab");
    expect(twoKids.t).toContain('fill="none"');
  });

  it("should accept plugin options", () => {
    const options: Partial<VitePluginSvgSolidOptions> = {
      include: "**/*.svg",
    };
    const plugin = svgSolid(options);
    expect(plugin).toBeDefined();
  });
});
