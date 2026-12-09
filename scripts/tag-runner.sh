#!/usr/bin/env bash
# Creates the local tag runner-v<version> whose root is the runner package exactly as npm
# would publish it, built dist/ included, so a project can install the runner straight from
# git without a registry:
#
#   "@plugwright/runner": "github:MCCitiesNetwork/plugwright#runner-v<version>"
#
# npm cannot install a package from a subdirectory of a git repository, and a git install
# runs no build for a package without a `prepare` script, so neither the repository itself
# nor runner-package/ in it is installable from git. The tag commit has no parent: it holds
# the packed package and nothing else.
#
# Build the runner first (npm ci && npm run build in runner-package). Prints the tag name.
# Pushing is the caller's job, which decides whether an existing tag may move.
set -euo pipefail

cd "$(dirname "$0")/.."

version=$(tr -d '[:space:]' < version.txt)
tag="runner-v$version"
source_commit=$(git rev-parse --short HEAD)

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

# npm pack applies the package's `files` list, so the tag holds what a registry would serve.
(cd runner-package && npm pack --silent --pack-destination "$work" > /dev/null)
mkdir "$work/package"
tar -xzf "$work"/*.tgz -C "$work/package" --strip-components=1

if [[ ! -f "$work/package/dist/cli.js" ]]; then
    echo "runner-package/dist/cli.js is missing: build the runner before tagging it." >&2
    exit 1
fi

# A throwaway index keeps the packed files out of this checkout's own index and work tree.
# --force, because the repository's ignore rules may cover dist/.
export GIT_INDEX_FILE="$work/index"
git -c core.autocrlf=false --work-tree="$work/package" add --force --all .
tree=$(git write-tree)
commit=$(git commit-tree "$tree" -m "@plugwright/runner $version, built from $source_commit")
unset GIT_INDEX_FILE

git tag --force "$tag" "$commit" > /dev/null
echo "$tag"
