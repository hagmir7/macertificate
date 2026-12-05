#!/usr/bin/env bash
# Adapted from hagmir7/mafolder: deploy the checked-out commit, never fetch or merge.
set -euo pipefail

main() {
  local app_root repository_root config_file lock_file state_file attempt_file target previous attempt_sha attempt_time now
  [[ $# -eq 0 || ( $# -eq 1 && "$1" == --force ) ]] || { echo 'Usage: bash scripts/deploy-pull.sh [--force]' >&2; return 1; }
  app_root=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd -P)
  cd -- "$app_root"
  for binary in git flock; do
    command -v "$binary" >/dev/null || { echo "Missing command: $binary" >&2; return 1; }
  done
  repository_root=$(cd -- "$(git rev-parse --show-toplevel)" && pwd -P)
  [[ "$app_root" == "$repository_root" ]] || { echo 'Run this from the production Git checkout.' >&2; return 1; }
  [[ "$(git branch --show-current)" == main ]] || { echo 'Production must be on main.' >&2; return 1; }
  lock_file=$(git rev-parse --git-path macertificate-deploy.lock)
  exec 9>"$lock_file"
  flock -n 9 || { echo 'A deployment is already running; this run was skipped.'; return 0; }
  [[ -z "$(git status --porcelain --untracked-files=no)" ]] || { echo 'Deployment stopped: tracked production files have local edits.' >&2; return 1; }

  config_file=${MACERTIFICATE_DEPLOY_CONFIG:-${HOME:?}/.config/macertificate/deploy.env}
  if [[ -n "${MACERTIFICATE_DEPLOY_CONFIG:-}" && ! -f "$config_file" ]]; then
    echo 'The configured deployment settings file does not exist.' >&2; return 1
  fi
  if [[ -f "$config_file" ]]; then
    set -a
    source "$config_file"
    set +a
  fi

  target=$(git rev-parse HEAD)
  state_file=$(git rev-parse --git-path macertificate-last-deployed)
  attempt_file=$(git rev-parse --git-path macertificate-last-deploy-attempt)
  previous=''
  if [[ -f "$state_file" ]]; then previous=$(cat "$state_file"); fi
  if [[ "$previous" == "$target" && "${1:-}" != --force ]]; then
    echo "Commit ${target:0:12} is already deployed. To rebuild: bash scripts/deploy-pull.sh --force"
    return 0
  fi
  now=$(date +%s)
  if [[ -f "$attempt_file" && "${1:-}" != --force ]]; then
    attempt_sha='' attempt_time=''
    read -r attempt_sha attempt_time < "$attempt_file" || true
    if [[ "$attempt_sha" == "$target" && "$attempt_time" =~ ^[0-9]{1,12}$ ]] && (( now - attempt_time < 300 )); then
      echo 'A recent deployment attempt did not finish successfully. Retry with: bash scripts/deploy-pull.sh --force' >&2
      return 1
    fi
  fi
  printf '%s %s\n' "$target" "$now" > "$attempt_file"
  printf '[%s] Deploying checked-out main commit %s\n' "$(date -u +%FT%TZ)" "$target"
  if ! MACERTIFICATE_DEPLOY_LOCK_HELD=1 bash scripts/deploy-production.sh; then
    echo 'Deployment failed for the checked-out commit. Fix the error, then run: bash scripts/deploy-pull.sh --force' >&2
    return 1
  fi
  if [[ "$(git rev-parse HEAD)" != "$target" ]]; then
    echo 'The checkout changed during deployment. Run bash scripts/deploy-pull.sh --force for the current commit.' >&2
    return 1
  fi
  printf '%s\n' "$target" > "$state_file.tmp"
  mv -- "$state_file.tmp" "$state_file"
  rm -f -- "$attempt_file"
}

main "$@"
