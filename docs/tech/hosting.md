# Website hosting and deployment

**Status: Decided** (2026-12-11) for Phase 1. Server hosting is decided in Phase 3.

## Decisions

1. **S3 + CloudFront** in the existing AWS account (`ap-south-1`). Phase 1 is static files built by Nuxt.
2. **Environments:**
   - **Staging:** every push to `rebuild` deploys automatically to a staging address (reusing `rock-and-scroll-staging` or a fresh bucket).
   - **Production:** stays on the old app until Phase 1 is at least as good, then switches to the new files.
3. **EC2 is stopped at the switch.** The old app needed it only to generate PPTs; the new app does that in the browser. Server hosting returns in Phase 3.
4. **Deploys run in GitHub Actions on GitHub's own machines**, with AWS access through **OIDC** (no AWS keys stored in GitHub). Staging deploys automatically; production needs a **manual approval**.
5. **Caching:** files with a version code in their name (built files, fonts) cached for a year; HTML never cached.
6. **Old files aren't deleted on deploy**, so a page open during a service can still load parts of the version it started with. They're cleaned up after a few weeks.

## Domain

- Today: `church.man-behind.com`.
- Planned: **`worship.man-behind.com`**, to be confirmed **before share links (Phase 3)**. Share links and app links (QR codes opening the phone app) are tied to the domain, so it shouldn't change after links are shared.
