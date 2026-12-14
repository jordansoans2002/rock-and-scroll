#!/usr/bin/env bash
# Upload a built site to its S3 bucket (docs/tech/hosting.md, decisions 5–7).
#
#   scripts/deploy.sh <site folder> <bucket>
#
# 1. Versioned files (_nuxt/, _i18n/) first, cached for a year.
# 2. Everything else (HTML, fonts…) after, never cached without checking.
#    Files no longer in the build are deleted here: nothing loads them by name
#    once the new HTML is live.
# 3. Versioned files not in this build and older than 4 weeks are deleted.
#    Every deploy re-uploads the current build's files, so "older than 4 weeks"
#    means "left out of every build for 4 weeks"; a page left open during a
#    service can still load the files it started with.
#
# Runs in GitHub Actions (GNU date, jq, AWS CLI v2).
set -euo pipefail

SITE=${1:?site folder, e.g. apps/web/.output/public}
BUCKET=${2:?bucket name}
KEEP_DAYS=28
VERSIONED=(_nuxt _i18n)

[[ -f "$SITE/index.html" ]] || { echo "No index.html in $SITE: build first." >&2; exit 1; }

# `aws s3 sync` skips files whose copy in the bucket is newer. Files unzipped from
# an earlier release (a rollback) keep their old dates, so mark them all as new.
find "$SITE" -type f -exec touch {} +

for dir in "${VERSIONED[@]}"; do
  [[ -d "$SITE/$dir" ]] || continue
  echo "Uploading $dir/ (cached for a year)"
  aws s3 sync "$SITE/$dir" "s3://$BUCKET/$dir" \
    --no-progress --cache-control 'public, max-age=31536000, immutable'
done

echo 'Uploading the rest (no-cache)'
excludes=()
for dir in "${VERSIONED[@]}"; do excludes+=(--exclude "$dir/*"); done
aws s3 sync "$SITE" "s3://$BUCKET" \
  --no-progress --delete --cache-control 'no-cache' "${excludes[@]}"

cutoff=$(date -u -d "-$KEEP_DAYS days" +%Y-%m-%dT%H:%M:%S)
echo "Deleting versioned files last uploaded before $cutoff"
for dir in "${VERSIONED[@]}"; do
  aws s3api list-objects-v2 --bucket "$BUCKET" --prefix "$dir/" --output json |
    jq -r --arg cutoff "$cutoff" '(.Contents // [])[] | select(.LastModified < $cutoff) | .Key' |
    while IFS= read -r key; do
      aws s3 rm --only-show-errors "s3://$BUCKET/$key"
      echo "  deleted $key"
    done
done

echo "Deployed $SITE to s3://$BUCKET"
