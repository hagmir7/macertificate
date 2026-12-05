// cPanel/Passenger startup file. Run scripts/package-standalone.cjs after building.
const fs = require("node:fs");
const path = require("node:path");

const buildRoot = path.resolve(__dirname, process.env.NEXT_DIST_DIR || ".next");
if (!buildRoot.startsWith(`${__dirname}${path.sep}`)) {
  throw new Error("NEXT_DIST_DIR must point inside web.");
}
const serverRoot = path.join(buildRoot, "standalone", "web");
const entry = path.join(serverRoot, "server.js");
if (!fs.existsSync(entry)) {
  throw new Error(
    "Production build missing. Run the production deployment script before starting this application.",
  );
}
const runtimeFile = path.join(serverRoot, "runtime-env.json");
if (fs.existsSync(runtimeFile)) {
  const defaults = JSON.parse(fs.readFileSync(runtimeFile, "utf8"));
  for (const key of ["API_URL", "NEXT_PUBLIC_SITE_URL"]) {
    if (process.env[key] === undefined && typeof defaults[key] === "string")
      process.env[key] = defaults[key];
  }
}
process.env.NODE_ENV = "production";
process.env.HOSTNAME = process.env.NEXT_HOSTNAME || "0.0.0.0";
require(entry);
