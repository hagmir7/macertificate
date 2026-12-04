import type { NextConfig } from "next";
import path from "node:path";
import createNextIntlPlugin from "next-intl/plugin";
const config: NextConfig = {
  poweredByHeader: false,
  distDir: process.env.NEXT_DIST_DIR || (process.env.NODE_ENV==='development'?'.next-dev':'.next'),
  turbopack: { root: path.resolve(process.cwd(), "..") },
};
export default createNextIntlPlugin("./i18n/request.ts")(config);
