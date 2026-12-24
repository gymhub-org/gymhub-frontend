import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { resolveAppVersion } from "./src/utils/appVersion";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const { version } = JSON.parse(
  readFileSync(join(__dirname, "package.json"), "utf-8"),
) as {
  version: string;
};

// https://vite.dev/config/
export default defineConfig({
  define: {
    // The release build passes APP_VERSION; local dev falls back to package.json.
    __APP_VERSION__: JSON.stringify(
      resolveAppVersion(process.env.APP_VERSION, version),
    ),
  },
  plugins: [react(), tailwindcss()],
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
  },
  server: {
    headers: {
      "Cross-Origin-Opener-Policy": "unsafe-none",
    },
  },
});
