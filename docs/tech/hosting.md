# Website hosting and deployment

**Status: Decided** (2026-12-11, updated 2026-12-14) for Phase 1. Server hosting is decided in Phase 3.

The one-time setup in AWS, Cloudflare and GitHub, and how to release, are in [deployment.md](../deployment.md).

## Decisions

1. **S3 + CloudFront** in the existing AWS account (`ap-south-1`). Phase 1 is static files built by Nuxt (`nuxt generate`).
2. **Two sites, each with its own private bucket and CloudFront distribution:**

   | | Address | Bucket |
   |---|---|---|
   | Production | `https://wallwriting.app` | `wallwriting-production` |
   | Staging | `https://staging.wallwriting.app` | `wallwriting-staging` |

   - Buckets are private; only their distribution can read them (Origin Access Control). No S3 website hosting: it has no HTTPS, which the app needs (clipboard, persistent storage, offline files in Phase 2).
   - **Staging is on its own subdomain, not a path** like `/staging`. Browsers keep saved data (recent presentations, settings) per address, so a staging build with a newer data format can never touch what production saved on the same laptop.
   - **Two distributions rather than one shared one**, so a CloudFront change (headers, error pages) can be tried on staging first. They cost the same as one: CloudFront charges for traffic, not per distribution.
3. **Branches and environments:**
   - The rebuild lives on **`main`**. The old app is frozen: tagged `legacy-v1`, no further updates.
   - **Staging:** every push to `main` deploys automatically.
   - **Production:** deploys when a **GitHub release** is published (tag `vX.Y.Z`). Publishing the release is the approval. The old app stays in production until the first release, `v2.0.0`, when Phase 1 is at least as good.
   - **Production is built from the release tag**, never copied from the staging bucket (staging may already be ahead of the tag). The release runs every check first, Playwright included.
   - **The built files are attached to the GitHub release**, and production is deployed from that attachment. Rolling back means deploying an earlier release's attachment again, without rebuilding.
   - Staging deploys from CI's `Deploy staging` job, after the checks pass ([ci.yml](../../.github/workflows/ci.yml)); production from [release.yml](../../.github/workflows/release.yml).
4. **Deploys run in GitHub Actions on GitHub's own machines**, with AWS access through **OIDC** (no AWS keys stored in GitHub). Each deploy job runs in a GitHub environment (`staging` or `production`), and each AWS role trusts only its environment. The `staging` environment accepts only `main`; `production` accepts only `v*` tags, which only the repo admin can create. Pull requests, including ones from forks, can't deploy.
5. **Caching:**
   - Files with a version code in their name (`/_nuxt/…`, `/_i18n/<code>/…`): cached for a year (`public, max-age=31536000, immutable`).
   - Everything else (HTML, and fonts, whose names have no version code yet): `no-cache`, so browsers check for a newer copy each time (a quick "not modified" answer when nothing changed).
   - CloudFront uses the managed *CachingOptimized* policy, which follows these headers. No cache invalidations are needed after a deploy.
6. **Upload order:** versioned files first, then everything else, so a page loaded mid-deploy never points at a file that isn't there yet.
7. **Old files aren't deleted on deploy**, so a page open during a service can still load parts of the version it started with. Each deploy deletes versioned files that have been **left out of every build for 4 weeks**. Unversioned files (HTML, fonts) that are no longer in the build are deleted straight away: nothing loads them by name once the new HTML is live. Done by [scripts/deploy.sh](../../scripts/deploy.sh).
8. **Staging isn't indexed by search engines:** its distribution adds `X-Robots-Tag: noindex, nofollow`. Both sites send the standard security headers (HTTPS only, no framing by other sites, no content-type guessing).
9. **No CloudFront Function for now.** Missing paths show `404.html`. The `/dev/…` test pages are therefore not reachable on the hosted sites; a small function that adds `index.html` to such paths can be added if they're ever needed.
10. **The app shows its version** (release tag, or commit for staging), so it's clear which build was loaded when something goes wrong.
11. **The old app and the switch:**
    - The existing distribution keeps serving the old app at `church.man-behind.com` until `v2.0.0`.
    - At the switch it redirects every visitor to `https://wallwriting.app`: a temporary redirect (302) at first, so going back to the old app only means removing it; a permanent one (301) after a few weeks.
    - **EC2 is stopped at the switch.** The old app needed it only to generate PPTs; the new app does that in the browser. Server hosting returns in Phase 3.
12. **Setup is done by hand**, following [deployment.md](../deployment.md). About ten resources; not worth an infrastructure-as-code tool (such as CloudFormation) at this size.

## Domain

- Today (old app): `church.man-behind.com`.
- **`wallwriting.app`** (decided 2026-12-14) for the rebuild. Share links and app links (QR codes opening the phone app) are tied to the domain, so it shouldn't change after links are shared.
- **DNS stays on Cloudflare**, where the domain is registered. Records point at CloudFront as CNAMEs set to **DNS only** (not proxied), so Cloudflare doesn't sit in front of CloudFront. Cloudflare allows a CNAME on the bare domain ("CNAME flattening"), so Route 53 isn't needed.
- `.app` domains work only over HTTPS; CloudFront provides it with a free certificate from AWS Certificate Manager.

## Cost

Estimated, for Phase 1:

| Item | Monthly |
|---|---|
| CloudFront, both distributions | $0: the always-free tier covers 1 TB and 10 million requests a month |
| S3, both buckets | A few cents |
| Certificate, IAM, OIDC, budget alert, Cloudflare DNS, GitHub Actions (public repo) | $0 |
| Domain | About $14 a year |

A $5 monthly budget alert in AWS catches surprises. For reference, a Phase 3 server (t4g.small in Mumbai, 1-year commitment, with a public IP and 20 GB disk) comes to roughly $11–14 a month; check the AWS pricing calculator before committing.
