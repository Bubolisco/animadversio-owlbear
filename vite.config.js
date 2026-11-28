import { defineConfig } from "vite";

export default defineConfig({
  // Relative paths keep the extension working at GitHub Pages' /repository/ URL.
  base: "./",
  publicDir: "public",
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
});
