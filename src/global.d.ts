declare module "*.svg?solid" {
  import type { Component } from "solid-js";
  import type { ComponentProps } from "@solidjs/web";
  type SVGComponentProps = ComponentProps<"svg"> & {
    width?: ComponentProps<"svg">["width"] | null;
    height?: ComponentProps<"svg">["height"] | null;
  };
  const content: Component<SVGComponentProps>;
  export default content;
}
