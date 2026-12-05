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
if [[ "$*" == 'run build' && "${TEST_BUILD_FAIL:-0}" == 1 ]]; then exit 1; fi
''',
            "node": '''printf 'node %s\\n' "$*" >> "$DEPLOY_TEST_ROOT/calls"
if [[ "$1" != -e && "${TEST_PACKAGE_FAIL:-0}" == 1 ]]; then exit 1; fi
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
        env = {**os.environ, "MACERTIFICATE_DEPLOY_CONFIG": (self.root / "deploy.env").as_posix(), "DEPLOY_TEST_ROOT": self.root.as_posix(), "REAL_PHP": Path(shutil.which("php")).as_posix(), "PHP_BINARY": "php", "COMPOSER_BINARY": "composer", "NODE_ACTIVATE": "", "FRONTEND_RESTART_COMMAND": "", "MACERTIFICATE_DEPLOY_LOCK_HELD": "", **overrides}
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
        self.assertIn("--no-dev", calls)
        self.assertIn("--optimize-autoloader", calls)
        self.assertIn("https://api.macertificate.com/up", calls)
        self.assertIn("https://api.macertificate.com/api/v1/templates", calls)
        self.assertTrue((self.root / "web/tmp/restart.txt").exists())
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


if __name__ == "__main__":
    unittest.main()
