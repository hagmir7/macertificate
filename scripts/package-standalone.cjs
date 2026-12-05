// Complete Next.js's monorepo standalone output with browser assets and runtime defaults.
const fs = require("node:fs");
const path = require("node:path");

function packageStandalone(webRoot, dist = ".next", env = process.env) {
  webRoot = path.resolve(webRoot);
  const buildRoot = path.resolve(webRoot, dist);
  if (!buildRoot.startsWith(`${webRoot}${path.sep}`)) {
    throw new Error("NEXT_DIST_DIR must point inside web.");
  }
  const serverRoot = path.join(buildRoot, "standalone", "web");
  if (
    !fs.existsSync(path.join(serverRoot, "server.js")) ||
    !fs.existsSync(path.join(buildRoot, "static"))
  ) {
    throw new Error(
      "Standalone output is missing. Build web with NEXT_STANDALONE=true first.",
    );
  }
  const relativeDist = path.relative(webRoot, buildRoot);
  fs.mkdirSync(path.join(serverRoot, relativeDist), { recursive: true });
  fs.cpSync(
    path.join(buildRoot, "static"),
    path.join(serverRoot, relativeDist, "static"),
    { recursive: true },
  );
  fs.cpSync(path.join(webRoot, "public"), path.join(serverRoot, "public"), {
    recursive: true,
  });
  // Passenger starts a new shell; retain only these explicit, server-side defaults.
  const runtime = {};
  for (const key of ["API_URL", "NEXT_PUBLIC_SITE_URL"]) {
    if (env[key]) runtime[key] = env[key];
  }
  fs.writeFileSync(
    path.join(serverRoot, "runtime-env.json"),
    `${JSON.stringify(runtime, null, 2)}\n`,
  );
  return serverRoot;
}

if (require.main === module) {
  const root = packageStandalone(
    path.resolve(__dirname, "../web"),
    process.env.NEXT_DIST_DIR || ".next",
  );
  console.log(`Packaged standalone application at ${root}`);
}
module.exports = { packageStandalone };
