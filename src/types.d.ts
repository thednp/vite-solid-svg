import "./global.d.ts";

import type { ChildLike, DOMNode, NodeLike, ParseResult, RootNode } from "@thednp/domparser";
import type { OxcOptions, Plugin, ResolvedConfig, FilterPattern } from "vite";

export type VitePluginSvgSolidOptions = {
  oxcOptions?: OxcOptions;
  exclude?: FilterPattern;
  include?: FilterPattern;
};

export declare const VitePluginSolidSVG: (
  config?: VitePluginSvgSolidOptions,
) => Plugin<VitePluginSvgSolidOptions>;
export default VitePluginSolidSVG;

export type SolidCode = {
  code: string;
  attributes?: Record<string, string | Record<string, string>>;
};

type ChildEl = ChildLike &
  Omit<NodeLike, "attributes"> & {
    attributes: Record<string, string>;
  } & {
    children: ChildLike[];
  };

/**
 * Converts a `ChildLike` to a Solid code string
 * @param input
 * @param depth
 */
export const DomToSolid: (input: ChildEl, depth?: number) => string;

/**
 * Converts HTML to Solid code.
 */
export const htmlToSolid: (input?: string) => SolidCode;

/** Converts HTML to DOMLike */
export const htmlToDOM: (input?: string) => ParseResult["root"];

/** Parses an SVG document into a DOM like tree (entities decoded). */
export const parseSvg: (input: string) => ParseResult;

/**
 * Returns a quoted string if the key is a valid identifier,
 * otherwise returns the original key.
 */
export const quoteText: (key: string) => string;
