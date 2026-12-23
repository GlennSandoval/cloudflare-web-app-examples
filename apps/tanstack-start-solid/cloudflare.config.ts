import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "tanstack-start-solid-example",
    compatibilityDate: "2026-12-23",
    entrypoint: "@tanstack/solid-start/server-entry",
    observability: {
      enabled: true,
      logs: { enabled: true },
      traces: { enabled: true, headSamplingRate: 0.05 },
      issues: { enabled: true },
    },
    env: {
      APP_GREETING: bindings.text("Hello"),
    },
  },
});
