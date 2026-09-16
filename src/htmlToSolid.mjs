import { Parser } from "@thednp/domparser/parser";

/** @typedef {typeof import("./types").DomToSolid} DomToSolid */
/** @typedef {typeof import("./types").htmlToDOM} htmlToDOM */
/** @typedef {import("@thednp/domparser").NodeLike} NodeLike */
/** @typedef {import("@thednp/domparser").ChildLike} ChildLike */
/** @typedef {import("@thednp/domparser").ParseResult} ParseResult */
/** @typedef {typeof import("./types").htmlToSolid} htmlToSolid */

/**
 * Returns the key as-is if it is a valid identifier,
 * otherwise returns it enclosed in quotes.
 * @type {typeof import('./types').quoteText}
 */
export const quoteText = (key) =>
  /^[a-zA-Z_$][a-zA-Z_$0-9]*$/.test(key) ? key : `"${key}"`;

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
const htmlToDOM = (input) => {
  if (!input) return { nodeName: "#document", children: [] };
  if (typeof input !== "string") throw new TypeError("input must be a string");
  return Parser().parseFromString(input).root;
};

/**
 * Converts a `DOMNode` to a Solid code string
 * @type {DomToSolid}
 */
const DomToSolid = (input, depth = 0) => {
  const { tagName, nodeName, attributes, children, nodeValue } = input;
  const isText = nodeName === "#text";
  const firstChildIsText = children?.[0]?.nodeName === "#text";
  const attributeEntries = Object.entries(attributes || {});
  const spaces = "  ".repeat(depth); // Calculate spaces based on depth
  let output = isText ? "" : (spaces + `createElement("${tagName}", `);

  const attrs = attributeEntries.length
    ? attributeEntries.map(([key, value]) =>
      `${quoteText(key)}: ${solidValue(value)}`
    ).join(", ")
    : "";
  output += !isText
    ? depth === 0 ? `mergeProps({${attrs}}, props)` : `{${attrs}}`
    : "";

  output += !isText && children?.length ? "," : "";

  if (children?.length) {
    const childrenHTML = children
      // Increase depth for children
      .map((child) =>
        (firstChildIsText
          ? (attributeEntries.length ? " " : "")
          // @ts-expect-error - this is mjs file, cannot enforce type
          : ("\n" + "  ".repeat(depth + 1))) + DomToSolid(child, depth + 1)
      )
      .join(",");
    output += childrenHTML;
  }
  if (nodeValue) {
    // Escape template literal special chars so the generated code is valid
    const text = nodeValue
      .replace(/\\/g, "\\\\")
      .replace(/`/g, "\\`")
      .replace(/\$\{/g, "\\${");
    output += `\`${text}\``;
  }
  // Adjust newline for closing bracket
  output += isText
    ? ""
    : (children?.length && !firstChildIsText
      ? ("\n" + "  ".repeat(depth + 1) + ")")
      : ")");

  return output;
};

/**
 * Converts HTML markup to Solid code.
 *
 * @type {htmlToSolid}
 */
export const htmlToSolid = (input) => {
  const doc = htmlToDOM(input);
  if (!doc?.children.length) return { code: "", attributes: {} };
  const { tagName, nodeName, attributes, children } = doc.children[0];
  // @ts-expect-error - this is mjs file, cannot enforce type
  const code = DomToSolid({ tagName, nodeName, attributes, children });

  return { code, attributes };
};
