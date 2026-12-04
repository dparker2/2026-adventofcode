import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import aoc from "./harness/plugin.ts";

export default defineConfig({
  plugins: [react(), tailwindcss(), aoc()],
});
