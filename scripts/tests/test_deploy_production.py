"""Exercise the production command sequence with isolated, non-networking binaries."""
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
import unittest

from test_deploy_pull import BASH, ROOT


class ProductionDeploymentTest(unittest.TestCase):
    def setUp(self):
        temporary = tempfile.TemporaryDirectory(prefix="macertificate-deploy-")
        self.addCleanup(temporary.cleanup)
        self.root = Path(temporary.name)
        for directory in ["scripts", "api", "web", "shared/fonts", ".git", "bin"]:
            (self.root / directory).mkdir(parents=True, exist_ok=True)
        shutil.copyfile(ROOT / "scripts/deploy-production.sh", self.root / "scripts/deploy-production.sh")
        for file, contents in {"api/.env": "APP_ENV=production\n", "api/composer.json": "{}", "api/composer.lock": "{}", "shared/templates.json": "[]", "shared/fonts.json": "{}", "deploy.env": "# fixture\n"}.items():
            (self.root / file).write_bytes(contents.encode())
        commands = {
            "git": '''case "$*" in
  'branch --show-current') echo main;;
  'rev-parse --git-path macertificate-deploy.lock') echo .git/macertificate-deploy.lock;;
  'rev-parse --short HEAD') echo abc1234;;
esac
''',
            "flock": "exit 0\n",
            "php": '''if [[ "$1" == -r ]]; then
  if [[ "$2" == *$'\\n'* ]]; then echo 'PHP wrapper received a newline in its code argument' >&2; exit 97; fi
  if [[ "$2" == *'hash('* ]]; then exec "$REAL_PHP" "$@"; fi
  exit 0
fi
printf 'php %s\\n' "$*" >> "$DEPLOY_TEST_ROOT/calls"
''',
            "composer": '''printf 'composer %s\\n' "$*" >> "$DEPLOY_TEST_ROOT/calls"
mkdir -p vendor/composer
touch vendor/autoload.php
[[ "${TEST_COMPOSER_FAIL:-0}" != 1 ]] || exit 1
''',
            "npm": '''printf 'npm %s\\n' "$*" >> "$DEPLOY_TEST_ROOT/calls"
if [[ "$1" == run && "${2:-}" == build ]]; then printf '%s|%s|%s|%s\\n' "$SITE_URL" "$NEXT_PUBLIC_API_URL" "$NEXT_PUBLIC_SITE_URL" "${NEXT_PUBLIC_NOINDEX:-unset}" > "$DEPLOY_TEST_ROOT/build-settings"; fi
if [[ "$1" == run && "${2:-}" == build && "${TEST_BUILD_FAIL:-0}" == 1 ]]; then exit 1; fi
''',
            "node": '''printf 'node %s\\n' "$*" >> "$DEPLOY_TEST_ROOT/calls"
if [[ "$1" == --version ]]; then echo "${TEST_NODE_VERSION:-v24.13.1}"; exit 0; fi
if [[ "$1" == -e ]]; then
  version=${TEST_NODE_VERSION:-v24.13.1}
  major=${version#v}
  major=${major%%.*}
  [[ "$major" -ge 22 ]]
  exit
fi
[[ "${TEST_PACKAGE_FAIL:-0}" != 1 ]]
''',
            "curl": '''printf 'curl %s\\n' "$*" >> "$DEPLOY_TEST_ROOT/calls"
[[ "${TEST_HEALTH_FAIL:-0}" != 1 ]]
''',
            "sleep": "exit 0\n",
        }
        for name, body in commands.items():
            file = self.root / "bin" / name
            file.write_bytes(("#!/usr/bin/env bash\nset -euo pipefail\n" + body).encode())
            file.chmod(0o755)

    def deploy(self, **overrides):
        env = {**os.environ, "MACERTIFICATE_DEPLOY_CONFIG": (self.root / "deploy.env").as_posix(), "DEPLOY_TEST_ROOT": self.root.as_posix(), "REAL_PHP": Path(shutil.which("php")).as_posix(), "PHP_BINARY": "php", "COMPOSER_BINARY": "composer", "NODE_ACTIVATE": "", "NODE_BIN": "", "NEXT_BUILD_BUNDLER": "", "FRONTEND_RESTART_COMMAND": "", "MACERTIFICATE_DEPLOY_LOCK_HELD": "", **overrides}
        command = 'fixture_bin=$1; if command -v cygpath >/dev/null; then fixture_bin=$(cygpath -u "$fixture_bin"); fi; export PATH="$fixture_bin:$PATH"; bash scripts/deploy-production.sh'
        return subprocess.run([BASH, "--noprofile", "--norc", "-c", command, "fixture", (self.root / "bin").as_posix()], cwd=self.root, env=env, text=True, capture_output=True)

    def calls(self):
        file = self.root / "calls"
        return file.read_text() if file.exists() else ""

    def test_success_builds_then_migrates_then_restarts_and_checks_real_health_paths(self):
        result = self.deploy()
        self.assertEqual(result.returncode, 0, result.stderr)
        calls = self.calls()
        self.assertLess(calls.index("npm run build"), calls.index("php artisan migrate"))
        self.assertLess(calls.index("package-standalone.cjs"), calls.index("php artisan migrate"))
        self.assertIn("--include=dev", calls)
        self.assertIn("npm run build -- --webpack", calls)
        self.assertIn("--no-dev", calls)
        self.assertIn("--optimize-autoloader", calls)
        self.assertIn("https://api.subc.in/up", calls)
        self.assertIn("https://api.subc.in/api/v1/templates", calls)
        self.assertTrue((self.root / "web/tmp/restart.txt").exists())
        self.assertTrue((self.root / "tmp/restart.txt").exists())
        self.assertNotIn("db:seed", calls)
        self.assertNotIn("key:generate", calls)
        self.assertIn("successfully", result.stdout)

    def test_build_or_packaging_failure_prevents_migrations_and_restart(self):
        for failure in ["TEST_BUILD_FAIL", "TEST_PACKAGE_FAIL"]:
            with self.subTest(failure=failure):
                (self.root / "calls").unlink(missing_ok=True)
                result = self.deploy(**{failure: "1"})
                self.assertNotEqual(result.returncode, 0)
                self.assertNotIn("php artisan migrate", self.calls())
                self.assertFalse((self.root / "web/tmp/restart.txt").exists())
                self.assertFalse((self.root / "tmp/restart.txt").exists())

    def test_dependency_cache_reinstalls_for_manifest_lock_changes_or_missing_autoloader(self):
        self.assertEqual(self.deploy().returncode, 0)
        self.assertEqual(self.deploy().returncode, 0)
        self.assertEqual(self.calls().count("composer install"), 1)
        (self.root / "api/composer.lock").write_text('{"changed":true}')
        self.assertEqual(self.deploy().returncode, 0)
        (self.root / "api/composer.json").write_text('{"changed":true}')
        self.assertEqual(self.deploy().returncode, 0)
        (self.root / "api/vendor/autoload.php").unlink()
        self.assertEqual(self.deploy().returncode, 0)
        self.assertEqual(self.calls().count("composer install"), 4)

    def test_failed_composer_install_is_not_cached(self):
        result = self.deploy(TEST_COMPOSER_FAIL="1")
        self.assertNotEqual(result.returncode, 0)
        self.assertFalse((self.root / "api/vendor/composer/.macertificate-dependency-hash").exists())
        self.assertNotIn("npm ci", self.calls())
        self.assertEqual(self.deploy().returncode, 0)

    def test_failed_health_check_is_not_reported_as_success(self):
        result = self.deploy(TEST_HEALTH_FAIL="1")
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("Health check failed", result.stderr)
        self.assertNotIn("successfully", result.stdout)

    def test_failed_reinstall_invalidates_a_previously_cached_dependency_state(self):
        self.assertEqual(self.deploy().returncode, 0)
        (self.root / "api/vendor/autoload.php").unlink()
        self.assertNotEqual(self.deploy(TEST_COMPOSER_FAIL="1").returncode, 0)
        self.assertFalse((self.root / "api/vendor/composer/.macertificate-dependency-hash").exists())
        self.assertEqual(self.deploy().returncode, 0)
        self.assertEqual(self.calls().count("composer install"), 3)

    def test_missing_server_configuration_stops_before_dependency_install(self):
        (self.root / "api/.env").unlink()
        result = self.deploy()
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("Configure api/.env", result.stderr)
        self.assertNotIn("composer install", self.calls())

    def test_current_node_24_is_not_downgraded_by_an_old_node_modules_environment(self):
        legacy = self.root / "legacy"
        (legacy / "lib/node_modules").mkdir(parents=True)
        (legacy / "bin").mkdir()
        (legacy / "bin/activate").write_bytes(b"export TEST_NODE_VERSION=v18.20.0\n")
        try:
            if os.name == "nt":
                subprocess.run([shutil.which("node"), "-e", 'require("node:fs").symlinkSync(process.argv[1], process.argv[2], "junction")', str(legacy / "lib/node_modules"), str(self.root / "web/node_modules")], check=True, capture_output=True)
            else:
                (self.root / "web/node_modules").symlink_to(legacy / "lib/node_modules", target_is_directory=True)
        except OSError as error:
            self.skipTest(f"Directory symlinks are unavailable: {error}")
        link_check = subprocess.run([BASH, "--noprofile", "--norc", "-c", '[[ -L "$1" ]]', "fixture", (self.root / "web/node_modules").as_posix()], capture_output=True)
        self.assertEqual(link_check.returncode, 0, "The fixture must be recognized as a symlink by Bash")
        result = self.deploy(TEST_NODE_VERSION="v24.13.1")
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("Using Node.js v24.13.1", result.stdout)
        self.assertIn("npm run build", self.calls())

    def test_explicit_outdated_node_override_reports_the_actual_version_and_settings_file(self):
        activation = self.root / "old-activate"
        activation.write_bytes(b"export TEST_NODE_VERSION=v18.20.0\n")
        result = self.deploy(NODE_ACTIVATE=activation.as_posix())
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("v18.20.0", result.stderr)
        self.assertIn("NODE_ACTIVATE/NODE_BIN", result.stderr)
        self.assertIn("deploy.env", result.stderr)
        self.assertNotIn("composer install", self.calls())

    def test_invalid_explicit_node_directory_stops_before_installation(self):
        result = self.deploy(NODE_BIN=(self.root / "missing-bin").as_posix())
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("NODE_BIN must contain executable node and npm", result.stderr)
        self.assertNotIn("composer install", self.calls())

    def test_native_hosts_can_explicitly_select_turbopack(self):
        result = self.deploy(NEXT_BUILD_BUNDLER="turbopack")
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("npm run build -- --turbopack", self.calls())

    def test_invalid_bundler_stops_before_dependency_installation(self):
        result = self.deploy(NEXT_BUILD_BUNDLER="invalid")
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("NEXT_BUILD_BUNDLER must be", result.stderr)
        self.assertNotIn("composer install", self.calls())

    def test_temporary_domain_defaults_use_the_test_api_and_noindex(self):
        result = self.deploy()
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual((self.root / "build-settings").read_text().strip(), "https://subc.in|https://api.subc.in/api/v1|https://subc.in|true")

    def test_explicit_permanent_domain_configuration_preserves_indexing_choice(self):
        (self.root / "deploy.env").write_bytes(b'SITE_URL=https://macertificate.com\nAPI_ORIGIN=https://api.macertificate.com\nNEXT_PUBLIC_NOINDEX=false\n')
        result = self.deploy()
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual((self.root / "build-settings").read_text().strip(), "https://macertificate.com|https://api.macertificate.com/api/v1|https://macertificate.com|false")


if __name__ == "__main__":
    unittest.main()
