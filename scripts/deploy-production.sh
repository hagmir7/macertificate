#!/usr/bin/env bash
# Adapted from hagmir7/mafolder for macertificate.com's api/web/shared layout.
set -euo pipefail

app_root=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd -P)
cd -- "$app_root"
trap 'echo "Deployment failed at line $LINENO. Fix the error, then retry with bash scripts/deploy-pull.sh --force." >&2' ERR
for binary in git flock; do
  command -v "$binary" >/dev/null || { echo "Required command is unavailable: $binary" >&2; exit 1; }
done
[[ "$(git branch --show-current)" == main ]] || { echo 'Production must be on main.' >&2; exit 1; }
[[ -z "$(git status --porcelain --untracked-files=no)" ]] || { echo 'Tracked production files have local edits.' >&2; exit 1; }
# deploy-pull already holds this same lock; direct invocations acquire it here.
if [[ "${MACERTIFICATE_DEPLOY_LOCK_HELD:-}" != 1 ]]; then
  exec 9>"$(git rev-parse --git-path macertificate-deploy.lock)"
  flock -n 9 || { echo 'Another deployment is already running.' >&2; exit 75; }
fi

config_file=${MACERTIFICATE_DEPLOY_CONFIG:-${HOME:?}/.config/macertificate/deploy.env}
if [[ -n "${MACERTIFICATE_DEPLOY_CONFIG:-}" && ! -f "$config_file" ]]; then
  echo 'The configured deployment settings file does not exist.' >&2; exit 1
fi
if [[ -f "$config_file" ]]; then
  set -a
  source "$config_file"
  set +a
fi
supported_node() {
  "$1" -e 'if (Number(process.versions.node.split(".")[0]) < 22) process.exit(1);' >/dev/null 2>&1
}
# Explicit settings take precedence. Otherwise keep a compatible PATH runtime:
# an old node_modules symlink must not downgrade a working Node.js 22/24 shell.
if [[ -n "${NODE_BIN:-}" ]]; then
  [[ -x "$NODE_BIN/node" && -x "$NODE_BIN/npm" ]] || { echo 'NODE_BIN must contain executable node and npm commands.' >&2; exit 1; }
  export PATH="$NODE_BIN:$PATH"
elif [[ -z "${NODE_ACTIVATE:-}" ]] && ! supported_node node; then
  if [[ -L web/node_modules ]]; then
    modules=$(readlink -f web/node_modules)
    activation="${modules%/lib/node_modules}/bin/activate"
    if [[ "$modules" == */lib/node_modules && -f "$activation" ]] && supported_node "${activation%/activate}/node"; then
      NODE_ACTIVATE=$activation
    fi
  fi
  if [[ -z "${NODE_ACTIVATE:-}" && "$app_root" == "$HOME/"* ]]; then
    for version in 22 24; do
      for relative in "${app_root#"$HOME/"}/web" "${app_root#"$HOME/"}"; do
        candidate="$HOME/nodevenv/$relative/$version/bin/activate"
        if [[ -f "$candidate" ]] && supported_node "${candidate%/activate}/node"; then NODE_ACTIVATE=$candidate; break 2; fi
      done
    done
  fi
  if [[ -z "${NODE_ACTIVATE:-}" ]]; then
    for version in 22 24; do
      for candidate in "/opt/cpanel/ea-nodejs$version/bin" "/opt/alt/alt-nodejs$version/root/usr/bin"; do
        if [[ -x "$candidate/npm" ]] && supported_node "$candidate/node"; then
          export PATH="$candidate:$PATH"
          break 2
        fi
      done
    done
  fi
fi
if [[ -n "${NODE_ACTIVATE:-}" && -z "${NODE_BIN:-}" ]]; then
  [[ -f "$NODE_ACTIVATE" ]] || { echo 'The cPanel Node activation file does not exist.' >&2; exit 1; }
  set +u
  source "$NODE_ACTIVATE"
  set -u
fi
cd -- "$app_root"
if ! supported_node node; then
  printf 'Deployment selected Node.js %s at %s; version 22+ is required.\n' "$(node --version 2>/dev/null || printf unavailable)" "$(command -v node || printf unavailable)" >&2
  printf 'Check NODE_ACTIVATE/NODE_BIN in %s, or activate the Node.js 22/24 environment shown by cPanel.\n' "$config_file" >&2
  exit 1
fi
printf 'Using Node.js %s at %s\n' "$(node --version)" "$(command -v node)"

PHP_BINARY=${PHP_BINARY:-php}
COMPOSER_BINARY=${COMPOSER_BINARY:-composer}
export SITE_URL=${SITE_URL:-https://subc.in}
export API_ORIGIN=${API_ORIGIN:-https://api.subc.in}
export API_URL=${API_URL:-${API_ORIGIN%/}/api/v1}
export NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL:-${API_ORIGIN%/}/api/v1}
export NEXT_PUBLIC_SITE_URL=${NEXT_PUBLIC_SITE_URL:-$SITE_URL}
if [[ "${SITE_URL%/}" == https://subc.in ]]; then
  export NEXT_PUBLIC_NOINDEX=${NEXT_PUBLIC_NOINDEX:-true}
fi
export NODE_ENV=production NEXT_STANDALONE=true NEXT_DIST_DIR=.next
NEXT_BUILD_BUNDLER=${NEXT_BUILD_BUNDLER:-webpack}
case "$NEXT_BUILD_BUNDLER" in
  webpack|turbopack) ;;
  *) echo 'NEXT_BUILD_BUNDLER must be webpack or turbopack.' >&2; exit 1 ;;
esac
for binary in "$PHP_BINARY" "$COMPOSER_BINARY" node npm curl; do
  command -v "$binary" >/dev/null || { echo "Required command is unavailable: $binary" >&2; exit 1; }
done
[[ -f api/.env ]] || { echo 'Configure api/.env on the server before deployment.' >&2; exit 1; }
[[ -f shared/templates.json && -f shared/fonts.json && -d shared/fonts ]] || { echo 'Deploy the complete shared directory beside api and web.' >&2; exit 1; }
"$PHP_BINARY" -r '$required = ["mbstring", "gd", "intl", "pdo_mysql", "fileinfo", "zip"]; $missing = array_filter($required, fn ($extension) => !extension_loaded($extension)); if (PHP_VERSION_ID < 80300 || $missing) { fwrite(STDERR, "PHP 8.3+ is required. Missing extensions: ".implode(", ", $missing)."\n"); exit(1); }'

cd -- "$app_root/api"
mkdir -p storage/framework/cache/data storage/framework/sessions storage/framework/views storage/logs bootstrap/cache
[[ -w storage && -w bootstrap/cache ]] || { echo 'The server user needs write access to api/storage and api/bootstrap/cache.' >&2; exit 1; }
dependency_hash=$("$PHP_BINARY" -r 'echo hash("sha256", file_get_contents("composer.json")."\n".file_get_contents("composer.lock"));')
dependency_state=vendor/composer/.macertificate-dependency-hash
installed_hash=''
if [[ -f "$dependency_state" ]]; then installed_hash=$(cat "$dependency_state"); fi
if [[ -f vendor/autoload.php && "$installed_hash" == "$dependency_hash" ]]; then
  echo 'Backend dependencies unchanged; skipping Composer.'
else
  rm -f -- "$dependency_state" "$dependency_state.tmp"
  "$COMPOSER_BINARY" install --no-dev --prefer-dist --no-interaction --no-progress --optimize-autoloader
  printf '%s\n' "$dependency_hash" > "$dependency_state.tmp"
  mv -- "$dependency_state.tmp" "$dependency_state"
fi

cd -- "$app_root/web"
npm ci --include=dev --no-audit --no-fund
echo "Building the frontend with $NEXT_BUILD_BUNDLER."
npm run build -- "--$NEXT_BUILD_BUNDLER"
node "$app_root/scripts/package-standalone.cjs"

cd -- "$app_root/api"
"$PHP_BINARY" artisan optimize:clear --no-interaction
"$PHP_BINARY" artisan migrate --force --no-interaction
# Never regenerate APP_KEY or reseed an existing catalog during updates.
"$PHP_BINARY" artisan optimize --no-interaction

cd -- "$app_root"
if [[ -n "${FRONTEND_RESTART_COMMAND:-}" ]]; then
  bash -lc "$FRONTEND_RESTART_COMMAND"
else
  # Support existing repository-root apps as well as apps registered at web.
  mkdir -p tmp web/tmp
  touch tmp/restart.txt web/tmp/restart.txt
fi
check_url() {
  local attempt
  for attempt in 1 2 3 4 5 6; do
    if curl --fail --silent --show-error --location --connect-timeout 10 --max-time 30 "$1" --output /dev/null; then return 0; fi
    if [[ "$attempt" != 6 ]]; then sleep 5; fi
  done
  echo "Health check failed: $1" >&2
  return 1
}
check_url "${API_HEALTH_URL:-${API_ORIGIN%/}/up}"
check_url "${API_ORIGIN%/}/api/v1/templates"
check_url "${SITE_URL%/}/"
printf 'Deployed commit %s successfully.\n' "$(git rev-parse --short HEAD)"
