import type { CloudflareConfig } from "cf/config";

export default {
  worker: {
    name: "react-example",
    compatibilityDate: "2026-12-23",
    observability: {
      enabled: true,
      logs: { enabled: true },
      traces: { enabled: true, headSamplingRate: 0.05 },
      issues: { enabled: true },
    },
    assets: {
      notFoundHandling: "single-page-application",
    },
  },
} satisfies CloudflareConfig;
