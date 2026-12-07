// Demo-prep: serves /locales.json in dev and emits it into the build output.
// Copy next to vite.config.ts, fix the import path to src/i18n/locales.ts, and add
// localesManifest() to `plugins`. The manifest is derived from SUPPORTED, so it can never
// drift from what the site actually renders.
import type { Plugin } from "vite";
import { localeManifest } from "./client/src/i18n/locales";

export function localesManifest(): Plugin {
  const body = () => JSON.stringify(localeManifest(), null, 2) + "\n";
  return {
    name: "demo-locales-manifest",
    configureServer(server) {
      server.middlewares.use("/locales.json", (_req, res) => {
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.setHeader("Cache-Control", "no-cache");
        res.setHeader("Access-Control-Allow-Origin", "*");
        res.end(body());
      });
    },
    generateBundle() {
      this.emitFile({ type: "asset", fileName: "locales.json", source: body() });
    },
  };
}
