import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@hyzyla/pdfium"],
  outputFileTracingIncludes: {
    "/api/portal/notes": ["./AA march 2027/Primary chapter *.pdf", "./node_modules/@hyzyla/pdfium/dist/pdfium.wasm"],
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
