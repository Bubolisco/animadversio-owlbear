import { defineConfig } from "vite";

export default defineConfig({
  // The extension is hosted from this GitHub Pages project path.
  base: "/animadversio-owlbear/",
  publicDir: "public",
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
});
