import type { NextConfig } from "next";
import path from "node:path";
import createNextIntlPlugin from "next-intl/plugin";
const config: NextConfig = {
  poweredByHeader: false,
  output: process.env.NEXT_STANDALONE === "true" ? "standalone" : undefined,
  outputFileTracingRoot: path.resolve(process.cwd(), ".."),
  distDir: process.env.NEXT_DIST_DIR || (process.env.NODE_ENV==='development'?'.next-dev':'.next'),
  turbopack: { root: path.resolve(process.cwd(), "..") },
};
export default createNextIntlPlugin("./i18n/request.ts")(config);
