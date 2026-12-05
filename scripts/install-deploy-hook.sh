#!/usr/bin/env bash
set -euo pipefail

app_root=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd -P)
cd -- "$app_root"
git rev-parse --is-inside-work-tree >/dev/null
[[ "$(git branch --show-current)" == main ]] || { echo 'Install this hook in the production main checkout.' >&2; exit 1; }
if [[ -n "$(git config --get core.hooksPath || true)" ]]; then
  echo 'A custom core.hooksPath is configured. Chain scripts/deploy-pull.sh there manually; existing hooks were preserved.' >&2
  exit 1
fi
hook_directory=$(git rev-parse --git-path hooks)
hook="$hook_directory/post-merge"
if [[ -e "$hook" || -L "$hook" ]] && { [[ -L "$hook" ]] || ! grep -Fq '# macertificate.com production deploy hook' "$hook"; }; then
  echo 'An existing post-merge hook was preserved. Chain scripts/deploy-pull.sh from it manually.' >&2
  exit 1
fi
mkdir -p "$hook_directory"
cp -- scripts/git-hooks/post-merge "$hook"
chmod +x "$hook"
git config --local pull.rebase false
git config --local branch.main.rebase false
git config --local pull.ff only
printf 'Installed deployment after pulls into main. Pushes do not deploy.\nHook: %s\n' "$hook"
printf 'Configured this checkout for fast-forward pulls without rebase.\n'
printf 'Next: git pull origin main\n'
printf 'Deploy the current checkout once with: bash scripts/deploy-pull.sh\n'
