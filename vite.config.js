import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";

const page = (file) => fileURLToPath(new URL(file, import.meta.url));

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        home: page("./index.html"),
      },
    },
  },
});
