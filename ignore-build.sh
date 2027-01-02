#!/bin/bash
# Vercel «Ignored Build Step»: exit 0 skips the build, exit 1 builds.
# Skip when only scripts, photos, docs or raw supplier data changed; skip commits «budpostach: перевірено» (data-check only).
git log -1 --pretty=%s | grep -q '^budpostach: перевірено' && exit 0
prev=${VERCEL_GIT_PREVIOUS_SHA:-HEAD^}
# the clone is shallow: after a push of several commits the previous deploy's commit may be missing, so build
git cat-file -e "$prev^{commit}" 2>/dev/null || exit 1
git diff --quiet "$prev" HEAD -- . ':(exclude)scripts' ':(exclude)photos' ':(exclude)*.md' ':(exclude).vercelignore' ':(exclude)public/data/bp-raw.json' ':(exclude)ignore-build.sh'
