const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { packageStandalone } = require("../package-standalone.cjs");

function fixture(t) {
  const root = fs.mkdtempSync(
    path.join(os.tmpdir(), "macertificate-standalone-"),
  );
  t.after(() => {
    assert.equal(path.dirname(path.resolve(root)), path.resolve(os.tmpdir()));
    fs.rmSync(root, { recursive: true, force: true });
  });
  const web = path.join(root, "web");
  fs.mkdirSync(path.join(web, ".next/static"), { recursive: true });
  fs.mkdirSync(path.join(web, ".next/standalone/web"), { recursive: true });
  fs.mkdirSync(path.join(web, "public/fonts"), { recursive: true });
  fs.writeFileSync(path.join(web, ".next/static/chunk.js"), "browser chunk");
  fs.writeFileSync(path.join(web, "public/fonts/test.ttf"), "test font");
  fs.writeFileSync(
    path.join(web, ".next/standalone/web/server.js"),
    "console.log(JSON.stringify({api:process.env.API_URL,secret:process.env.UNRELATED_SECRET,hostname:process.env.HOSTNAME,mode:process.env.NODE_ENV}));",
  );
  fs.copyFileSync(
    path.resolve(__dirname, "../../web/server.cjs"),
    path.join(web, "server.cjs"),
  );
  return web;
}

test("packages the monorepo server, static files and fonts, without unrelated environment values", (t) => {
  const web = fixture(t);
  const packaged = packageStandalone(web, ".next", {
    API_URL: "https://api.example.test/api/v1",
    NEXT_PUBLIC_SITE_URL: "https://example.test",
    UNRELATED_SECRET: "never-copy",
  });
  assert.equal(
    fs.readFileSync(path.join(packaged, ".next/static/chunk.js"), "utf8"),
    "browser chunk",
  );
  assert.equal(
    fs.readFileSync(path.join(packaged, "public/fonts/test.ttf"), "utf8"),
    "test font",
  );
  assert.deepEqual(
    JSON.parse(fs.readFileSync(path.join(packaged, "runtime-env.json"))),
    {
      API_URL: "https://api.example.test/api/v1",
      NEXT_PUBLIC_SITE_URL: "https://example.test",
    },
  );
});

test("rejects missing builds and output directories outside web", (t) => {
  const web = fixture(t);
  assert.throws(() => packageStandalone(web, "../outside"), /inside web/);
  fs.unlinkSync(path.join(web, ".next/standalone/web/server.js"));
  assert.throws(() => packageStandalone(web), /Standalone output is missing/);
});

test("startup restores runtime defaults and respects hosting environment overrides", (t) => {
  const web = fixture(t);
  packageStandalone(web, ".next", {
    API_URL: "https://default.example.test/api/v1",
  });
  const env = { ...process.env };
  delete env.API_URL;
  delete env.NEXT_DIST_DIR;
  let result = spawnSync(process.execPath, [path.join(web, "server.cjs")], {
    env,
    encoding: "utf8",
  });
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(result.stdout), {
    api: "https://default.example.test/api/v1",
    hostname: "0.0.0.0",
    mode: "production",
  });
  result = spawnSync(process.execPath, [path.join(web, "server.cjs")], {
    env: {
      ...env,
      API_URL: "https://override.example.test/api/v1",
      NEXT_HOSTNAME: "127.0.0.1",
    },
    encoding: "utf8",
  });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(
    JSON.parse(result.stdout).api,
    "https://override.example.test/api/v1",
  );
  assert.equal(JSON.parse(result.stdout).hostname, "127.0.0.1");
});

test("an existing repository-root application starts the same frontend without relocating files", (t) => {
  const web = fixture(t);
  const root = path.dirname(web);
  fs.copyFileSync(
    path.resolve(__dirname, "../../server.cjs"),
    path.join(root, "server.cjs"),
  );
  packageStandalone(web, ".next", {
    API_URL: "https://api.example.test/api/v1",
  });
  const env = { ...process.env };
  delete env.NEXT_DIST_DIR;
  delete env.API_URL;
  const result = spawnSync(process.execPath, [path.join(root, "server.cjs")], {
    cwd: root,
    env,
    encoding: "utf8",
  });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(
    JSON.parse(result.stdout).api,
    "https://api.example.test/api/v1",
  );
  assert.equal(JSON.parse(result.stdout).mode, "production");
  assert.ok(fs.existsSync(path.join(web, "server.cjs")));
  assert.ok(fs.existsSync(path.join(web, "public/fonts/test.ttf")));
});
