# Website hosting and deployment

**Status: Decided** (2026-12-11) for Phase 1. Server hosting is decided in Phase 3.

## Decisions

1. **S3 + CloudFront** in the existing AWS account (`ap-south-1`). Phase 1 is static files built by Nuxt.
2. **Branches and environments:**
   - The rebuild lives on **`main`**. The old app is frozen: tagged `legacy-v1`, no further updates.
   - **Staging:** every push to `main` deploys automatically to a staging address (reusing the existing `rock-and-scroll-staging` bucket, or a fresh `wallwriting-staging` one).
   - **Production:** deploys when a **GitHub release** is published (tag `vX.Y.Z`). Publishing the release is the approval. The old app stays in production until the first release, `v2.0.0`, when Phase 1 is at least as good.
3. **EC2 is stopped at the switch.** The old app needed it only to generate PPTs; the new app does that in the browser. Server hosting returns in Phase 3.
4. **Deploys run in GitHub Actions on GitHub's own machines**, with AWS access through **OIDC** (no AWS keys stored in GitHub). Staging deploys on push to `main`; production on a published release.
5. **Caching:** files with a version code in their name (built files, fonts) cached for a year; HTML never cached.
6. **Old files aren't deleted on deploy**, so a page open during a service can still load parts of the version it started with. They're cleaned up after a few weeks.

## Domain

- Today (old app): `church.man-behind.com`.
- **`wallwriting.app`** (decided 2026-12-14) for the rebuild. Share links and app links (QR codes opening the phone app) are tied to the domain, so it shouldn't change after links are shared.
