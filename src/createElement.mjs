import { createComponent, merge } from "solid-js";
import { dynamic } from "@solidjs/web";

/** @typedef {import("solid-js").JSXElement} JSXElement */
/** @typedef {import("@solidjs/web").ValidComponent} ValidComponent */

/**
 * Solid 2 dropped the `<Dynamic />` wrapper in favor of the `dynamic()` factory.
 * Tag names are constant strings, so the component is memoized per tag and
 * built with `{ static: true }` to skip the per-instance computation.
 * @type {Map<string, ReturnType<typeof dynamic>>}
 */
const tags = new Map();

/**
 * Returns the memoized `dynamic()` component for a tag name.
 * @param {string} tagName
 */
const getComponent = (tagName) => {
  let component = tags.get(tagName);
  if (!component) {
    component = dynamic(() => tagName, { static: true });
    tags.set(tagName, component);
  }
  return component;
};

/**
 * @param {ValidComponent} tagName
 * @param {Record<string, unknown> | undefined} props
 * @param  {...JSXElement} children
 * @returns {JSXElement}
 */
export function createElement(tagName, props, ...children) {
  // Single merge call: `merge` defaults first, then user props, then children.
  return createComponent(
    getComponent(tagName),
    merge(
      props || {},
      // Only add children if they exist to avoid unnecessary empty arrays
      children.length > 0 ? { children: children.length === 1 ? children[0] : children } : {},
    ),
  );
}
