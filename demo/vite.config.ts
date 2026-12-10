import { defineConfig } from "vite-plus";
import solid from "@solidjs/vite-plugin";
import svg from "../src/index.mjs";

export default defineConfig({
  base: "./",
  plugins: [
    solid(),
    svg({
      include: ["**/*.svg?solid"],
    }),
  ],
  server: {
    port: 4000,
  },
  build: {
    target: "esnext",
  },
});
