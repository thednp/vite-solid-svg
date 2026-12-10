/**
 * SVG parsing, backed by `@thednp/domparser`.
 *
 * The parser of the domparser package does the scanning (with entity
 * decoding enabled); this module normalizes its tree into the shape this
 * plugin publishes:
 *
 * - CDATA sections, which the parser reports as escaped comment nodes,
 *   are recovered as literal `#cdata` text nodes;
 * - processing instructions (e.g. `<?xml ... ?>`, `<?php ... ?>`) are kept
 *   as leaf nodes: their children, which the parser nests inside them, are
 *   lifted back to the parent, and the junk `?` attribute the parser adds
 *   to them is dropped;
 * - processing instructions are not reported as tags or components;
 * - every node gets a `children` array.
 *
 * The normalization is iterative, so a deeply nested document cannot
 * overflow the call stack.
 *
 * Known upstream limitations, accepted as is: the parser treats the SVG
 * shape elements (`path`, `circle`, …) as self-closing, so the children of
 * a shape element become its siblings, and an unterminated tag is reported
 * as text.
 *
 * @module svgParser
 */

import { Parser } from "@thednp/domparser";

/** @typedef {import("@thednp/domparser").ChildLike} ChildLike */
/** @typedef {import("@thednp/domparser").NodeLike} NodeLike */
/** @typedef {import("@thednp/domparser").ParseResult} ParseResult */
/** @typedef {import("@thednp/domparser").TextLike} TextLike */

/** Matches a CDATA section reported as an escaped comment node. */
const CDATA_RE = /^<!\[CDATA\[([\s\S]*)\]\]>$/;

/** The entities used to escape a CDATA section, mapped back to raw text. */
const CDATA_UNESCAPE = /** @type {Record<string, string>} */ ({
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#039;": "'",
  "&amp;": "&",
});

/**
 * Reverses the escaping of a CDATA section in a single pass.
 *
 * @param {string} value the escaped content of the section.
 * @returns {string} the raw content.
 */
const unescapeCdata = (value) =>
  value.replace(/&(?:lt|gt|quot|amp|#039);/g, (match) => CDATA_UNESCAPE[match]);

/**
 * One frame of the explicit normalization stack.
 * @typedef {{ list: ChildLike[], index: number, out: ChildLike[], owner: ChildLike | null }} Frame
 */

/**
 * Appends a normalized node to its parent frame, lifting the children of a
 * processing instruction back to the parent.
 *
 * @param {Frame} frame the parent frame.
 * @param {ChildLike} node the normalized node.
 */
const appendNode = (frame, node) => {
  frame.out.push(node);
  if (node.tagName?.startsWith("?")) {
    // the parser nests the following siblings inside a processing
    // instruction, they belong to the parent instead
    frame.out.push(.../** @type {ChildLike[]} */ (node.children));
    node.children = [];
    delete (/** @type {NodeLike} */ (node).attributes["?"]);
  }
};

/**
 * Normalizes the children of a node, iteratively.
 *
 * @param {ChildLike[]} children the children to normalize.
 * @returns {ChildLike[]} the normalized children.
 */
const normalizeChildren = (children) => {
  /** @type {Frame} */
  const rootFrame = { list: children, index: 0, out: [], owner: null };
  /** @type {Frame[]} */
  const stack = [rootFrame];

  while (stack.length) {
    const frame = stack[stack.length - 1];
    if (frame.index >= frame.list.length) {
      stack.pop();
      if (frame.owner) {
        frame.owner.children = frame.out;
        appendNode(stack[stack.length - 1], frame.owner);
      }
      continue;
    }

    const node = frame.list[frame.index++];
    if (node.nodeName === "#comment") {
      const match = CDATA_RE.exec(/** @type {TextLike} */ (node).nodeValue);
      if (match) {
        node.nodeName = "#cdata";
        node.nodeValue = unescapeCdata(match[1]);
      }
    }
    if (!Object.hasOwn(node, "children")) node.children = [];

    const kids = /** @type {ChildLike[]} */ (node.children);
    if (kids.length) {
      stack.push({ list: kids, index: 0, out: [], owner: node });
    } else {
      appendNode(frame, node);
    }
  }

  return rootFrame.out;
};

/**
 * Parses an SVG document into a DOM like tree.
 *
 * Entity decoding is enabled, so XML character references in attribute
 * values and text nodes are decoded (the content of `script` and `style`
 * elements stays raw). Comments, doctypes and processing instructions are
 * kept out of the component tree by the converter, the first element of
 * the document is always the root.
 *
 * @param {string} html the SVG source.
 * @returns {ParseResult} the document tree, the tag names and the component names.
 * @example
 * ```js
 * const { root, tags, components } = parseSvg("<svg><path d='M0 0'/></svg>");
 * // > root.children[0].tagName is "svg"
 * // > tags is ["svg", "path"]
 * ```
 */
export const parseSvg = (html) => {
  const result = /** @type {ParseResult} */ (
    Parser({ decodeEntities: true }).parseFromString(html)
  );
  result.root.children = normalizeChildren(result.root.children);
  const isInstruction = (/** @type {string} */ name) => !name.startsWith("?");
  result.tags = result.tags.filter(isInstruction);
  result.components = result.components.filter(isInstruction);
  return result;
};
