import { readFileSync } from "node:fs";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { viteSingleFile } from "vite-plugin-singlefile";

const { version } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
export default defineConfig({ plugins: [react(), tailwindcss(), viteSingleFile()], define: { __VERSION__: JSON.stringify(version) } });
