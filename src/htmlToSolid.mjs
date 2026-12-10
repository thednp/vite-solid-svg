import { parseSvg } from "./svgParser.mjs";

/** @typedef {typeof import("./types").DomToSolid} DomToSolid */
/** @typedef {typeof import("./types").htmlToDOM} htmlToDOM */
/** @typedef {import("@thednp/domparser").NodeLike} NodeLike */
/** @typedef {import("@thednp/domparser").ChildLike} ChildLike */
/** @typedef {import("@thednp/domparser").ParseResult} ParseResult */
/** @typedef {typeof import("./types").htmlToSolid} htmlToSolid */

/**
 * Returns the key as-is if it is a valid identifier,
 * otherwise returns it JSON escaped.
 * @type {typeof import('./types').quoteText}
 */
export const quoteText = (key) =>
  /^[a-zA-Z_$][a-zA-Z_$0-9]*$/.test(key) ? key : JSON.stringify(key);

/**
 * Returns the Solid value as a quoted string literal.
 * @param {string | number} val
 */
export const solidValue = (val) => {
  return JSON.stringify(val);
};

/**
 * Converts HTML to Solid code.
 *
 * @type {htmlToDOM}
 */
export const htmlToDOM = (input) => {
  if (input === undefined || input === null) return { nodeName: "#document", children: [] };
  if (typeof input !== "string") throw new TypeError("input must be a string");
  return parseSvg(input).root;
};

/**
 * Finds the root element of a parsed document.
 *
 * Text, comments and processing instructions (e.g. `<?xml ... ?>`) can
 * precede the root element, they are not part of the component.
 *
 * @param {ReturnType<htmlToDOM>} doc
 * @returns {ChildLike | undefined}
 */
const findRoot = (doc) => {
  for (const child of doc.children) {
    if (!child.tagName || child.tagName.startsWith("?")) continue;
    return child;
  }
  return undefined;
};

/**
 * Converts a `DOMNode` to a Solid code string
 * @type {DomToSolid}
 */
export const DomToSolid = (input, depth = 0) => {
  const { tagName, nodeName, attributes, children, nodeValue } = input;
  // text nodes are string literals, comments are not rendered
  if (nodeName === "#text" || nodeName === "#cdata") {
    return nodeValue ? JSON.stringify(nodeValue) : "";
  }
  if (!tagName || tagName.startsWith("?")) return "";

  const firstChildIsText = children?.[0]?.nodeName === "#text";
  const attributeEntries = Object.entries(attributes || {});
  const spaces = "  ".repeat(depth);
  let output = spaces + `createElement("${tagName}", `;

  const attrs = attributeEntries.length
    ? attributeEntries.map(([key, value]) => `${quoteText(key)}: ${solidValue(value)}`).join(", ")
    : "";
  output += depth === 0 ? `merge({${attrs}}, props)` : `{${attrs}}`;

  const childCodes = [];
  if (children?.length) {
    for (const child of children) {
      const childCode = DomToSolid(child, depth + 1);
      if (!childCode) continue;
      const prefix = firstChildIsText
        ? attributeEntries.length
          ? " "
          : ""
        : "\n" + "  ".repeat(depth + 1);
      childCodes.push(prefix + childCode);
    }
  }

  if (childCodes.length) {
    output += "," + childCodes.join(",");
    output += !firstChildIsText ? "\n" + "  ".repeat(depth + 1) + ")" : ")";
  } else {
    output += ")";
  }

  return output;
};

/**
 * Converts HTML markup to Solid code.
 *
 * @type {htmlToSolid}
 */
export const htmlToSolid = (input) => {
  const doc = htmlToDOM(input);
  const rootNode = findRoot(doc);
  if (!rootNode) return { code: "", attributes: {} };
  const { tagName, nodeName, attributes, children } = rootNode;
  const code = DomToSolid({ tagName, nodeName, attributes, children });

  return { code, attributes };
};
