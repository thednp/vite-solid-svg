import { Dynamic, mergeProps } from "solid-js/web";

export { mergeProps };

/** @typedef {import("solid-js").JSX} JSX */
/** @typedef {import("solid-js").JSXElement} JSXElement */
/** @typedef {import("solid-js").ValidComponent} ValidComponent */

/**
 * @param {ValidComponent} tagName
 * @param {Record<string, unknown> | undefined} props
 * @param  {...JSXElement} children
 * @returns {JSXElement}
 */
export function createElement(tagName, props, ...children) {
  // Single mergeProps call: one reactive proxy per element instead of two
  return Dynamic(
    mergeProps(
      { component: tagName },
      props || {},
      // Only add children if they exist to avoid unnecessary empty arrays
      children.length > 0
        ? { children: children.length === 1 ? children[0] : children }
        : {},
    ),
  );
}
