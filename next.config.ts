import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@hyzyla/pdfium"],
  outputFileTracingIncludes: {
    "/api/portal/notes": ["./data/portal-notes/generated/**/*", "./node_modules/@hyzyla/pdfium/dist/pdfium.wasm"],
    "/api/admin/chapters": ["./node_modules/@hyzyla/pdfium/dist/pdfium.wasm"],
    "/api/study/*": ["./node_modules/@hyzyla/pdfium/dist/pdfium.wasm"],
  },
  experimental: {
    agentFeedback: true,
    turbopackPluginRuntimeStrategy: "workerThreads",
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
