# Deployment

How the website gets to `wallwriting.app`: the one-time setup in AWS, Cloudflare and GitHub, then releasing and rolling back. The decisions behind it are in [tech/hosting.md](tech/hosting.md).

**In short:** every push to `main` builds the site and uploads it to the staging bucket, served at `https://staging.wallwriting.app`. Publishing a GitHub release (tag `vX.Y.Z`) builds that tag, runs every check, and uploads it to the production bucket, served at `https://wallwriting.app`.

## Contents

1. [Before you start](#before-you-start)
2. [AWS](#aws)
3. [Cloudflare](#cloudflare)
4. [GitHub](#github)
5. [Check it works](#check-it-works)
6. [Releasing](#releasing)
7. [Rolling back](#rolling-back)
8. [The switch from the old app (v2.0.0)](#the-switch-from-the-old-app-v200)
9. [Troubleshooting](#troubleshooting)

## Before you start

- Sign in to the AWS console as a user who can create S3 buckets, CloudFront distributions and IAM roles.
- Find your **AWS account ID**: the 12 digits in the account menu, top right. It's written `<ACCOUNT_ID>` below.
- Keep a note of the values in this table as you go. They're not secret, but they don't need to be in the repo either.

| Value | Where it comes from | Example |
|---|---|---|
| Account ID | Account menu | `123456789012` |
| Certificate ARN | [Step 2](#2-certificate) | `arn:aws:acm:us-east-1:…` |
| Staging distribution domain | [Step 5](#5-cloudfront-distributions) | `d1abcd2efgh3ij.cloudfront.net` |
| Production distribution domain | [Step 5](#5-cloudfront-distributions) | `d4klmn5opqr6st.cloudfront.net` |
| Staging role ARN | [Step 7](#7-deploy-roles) | `arn:aws:iam::<ACCOUNT_ID>:role/wallwriting-deploy-staging` |
| Production role ARN | [Step 7](#7-deploy-roles) | `arn:aws:iam::<ACCOUNT_ID>:role/wallwriting-deploy-production` |

**The console changes its screens from time to time.** If a button has moved, look for the setting by name: the values below are what matters.

## AWS

Everything is in **Asia Pacific (Mumbai) `ap-south-1`**, except the certificate, which CloudFront only reads from **US East (N. Virginia) `us-east-1`**. CloudFront and IAM are global: the region picker doesn't matter for them.

### 1. Budget alert

**Billing and Cost Management → Budgets → Create budget**

- Template: **Monthly cost budget**
- Name: `monthly`
- Amount: `5` (USD)
- Email: yours

AWS emails you when actual spend passes 85% and 100%, or forecast spend passes 100%.

### 2. Certificate

Switch the region (top right) to **US East (N. Virginia)**.

**Certificate Manager → Request → Request a public certificate**

- Fully qualified domain names: `wallwriting.app`, then **Add another name**: `*.wallwriting.app`
- Validation method: **DNS validation**
- Key algorithm: **RSA 2048**

After requesting, open the certificate. Under **Domains** it shows a **CNAME name** and **CNAME value** (both names share one record). Add that record in Cloudflare now ([Cloudflare step 1](#1-certificate-record)), then come back: the status turns from *Pending validation* to **Issued**, usually within a few minutes. Note the certificate ARN.

The certificate renews itself as long as the record stays in Cloudflare.

### 3. S3 buckets

Switch the region back to **Asia Pacific (Mumbai)**.

**S3 → Create bucket**, twice:

| Setting | Staging | Production |
|---|---|---|
| Bucket type | General purpose | General purpose |
| Bucket name | `wallwriting-staging` | `wallwriting-production` |
| Object Ownership | ACLs disabled | ACLs disabled |
| Block *all* public access | **On** | **On** |
| Bucket Versioning | Disable | Disable |
| Default encryption | SSE-S3 | SSE-S3 |

Leave everything else as it is. **Don't** turn on *Static website hosting*: CloudFront reads the bucket directly.

Bucket names are shared by everyone on AWS. If one is taken, add something after it (e.g. `wallwriting-staging-ws`) and use your name everywhere this guide says `wallwriting-staging`.

### 4. Staging headers policy

Production uses a policy AWS already provides. Staging needs its own, to add the "don't index" header.

**CloudFront → Policies → Response headers → Create response headers policy**

- Name: `wallwriting-staging-headers`
- **Security headers**, each with *Origin override* ticked:
  - Strict-Transport-Security: on, max-age `31536000`, include subdomains
  - X-Content-Type-Options: on
  - X-Frame-Options: on, `SAMEORIGIN`
  - Referrer-Policy: on, `strict-origin-when-cross-origin`
- **Custom headers → Add header:**
  - Name `X-Robots-Tag`, value `noindex, nofollow`, *Origin override* ticked

### 5. CloudFront distributions

Do staging first, check it works ([Check it works](#check-it-works)), then repeat for production.

**CloudFront → Create distribution**

| Setting | Staging | Production |
|---|---|---|
| Pricing plan (if asked) | **Pay as you go** | **Pay as you go** |
| Origin | S3 bucket `wallwriting-staging` | S3 bucket `wallwriting-production` |
| Origin access | **Origin access control** (the recommended option that lets CloudFront read a private bucket). Let the console **update the bucket policy** for you | Same |
| Viewer protocol policy | **Redirect HTTP to HTTPS** | Same |
| Allowed HTTP methods | GET, HEAD | Same |
| Compress objects automatically | Yes | Yes |
| Cache policy | **CachingOptimized** (managed) | Same |
| Origin request policy | None | None |
| Response headers policy | `wallwriting-staging-headers` | **SecurityHeadersPolicy** (managed) |
| Web application firewall (WAF) / security protections | **Do not enable** (it costs money every month) | Same |
| Alternate domain name (CNAME) | `staging.wallwriting.app` | `wallwriting.app` |
| Custom SSL certificate | The certificate from step 2 | Same |
| Supported HTTP versions | HTTP/2 and HTTP/3 | Same |
| Default root object | `index.html` | `index.html` |
| IPv6 | On | On |

Some of these appear only after creating, under the distribution's **General → Edit** (alternate domain name, certificate, root object) or **Behaviors → Edit** (headers policy).

**After creating, add the error pages:** open the distribution → **Error pages → Create custom error response**, twice:

| HTTP error code | Customize error response | Response page path | HTTP response code | Error caching minimum TTL |
|---|---|---|---|---|
| 403 | Yes | `/404.html` | 404 | 10 |
| 404 | Yes | `/404.html` | 404 | 10 |

A private bucket answers 403 for a file that doesn't exist, so both codes need it.

**Check the bucket policy.** **S3 → the bucket → Permissions → Bucket policy** should allow only CloudFront, only this distribution. If the console didn't add it, paste this, with your account ID and the distribution's ID (shown on its page, e.g. `E2ABCDEF3GHIJK`):

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "AllowCloudFrontRead",
      "Effect": "Allow",
      "Principal": { "Service": "cloudfront.amazonaws.com" },
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::wallwriting-staging/*",
      "Condition": {
        "StringEquals": {
          "AWS:SourceArn": "arn:aws:cloudfront::<ACCOUNT_ID>:distribution/<DISTRIBUTION_ID>"
        }
      }
    }
  ]
}
```

Note the distribution's domain name (`d….cloudfront.net`) for Cloudflare.

### 6. GitHub sign-in for AWS (OIDC)

This lets GitHub Actions sign in to AWS with a short-lived token instead of stored keys. It's added once per AWS account.

**IAM → Identity providers → Add provider**

- Provider type: **OpenID Connect**
- Provider URL: `https://token.actions.githubusercontent.com`
- Audience: `sts.amazonaws.com`

If it's already listed, skip this step.

### 7. Deploy roles

One role per site. Each can only be used by its GitHub environment, and can only write to its own bucket.

**IAM → Roles → Create role → Custom trust policy**, paste the trust policy, then **Next**, skip adding permissions, name the role, create it. Then open it → **Add permissions → Create inline policy → JSON**, paste the permissions policy, name it `deploy`.

**Staging role: `wallwriting-deploy-staging`**

Trust policy:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Federated": "arn:aws:iam::<ACCOUNT_ID>:oidc-provider/token.actions.githubusercontent.com"
      },
      "Action": "sts:AssumeRoleWithWebIdentity",
      "Condition": {
        "StringEquals": {
          "token.actions.githubusercontent.com:aud": "sts.amazonaws.com",
          "token.actions.githubusercontent.com:sub": "repo:jordansoans2002@89215008/wallwriting@1068157144:environment:staging"
        }
      }
    }
  ]
}
```

Permissions policy:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "ListFiles",
      "Effect": "Allow",
      "Action": "s3:ListBucket",
      "Resource": "arn:aws:s3:::wallwriting-staging"
    },
    {
      "Sid": "WriteFiles",
      "Effect": "Allow",
      "Action": ["s3:GetObject", "s3:PutObject", "s3:DeleteObject"],
      "Resource": "arn:aws:s3:::wallwriting-staging/*"
    }
  ]
}
```

**Production role: `wallwriting-deploy-production`**

The same two policies, with `environment:staging` changed to `environment:production`, and `wallwriting-staging` changed to `wallwriting-production` (both places).

Note both role ARNs.

**The `sub` line is what GitHub sends, and must match exactly.** GitHub writes the account and repo with their permanent IDs: `jordansoans2002@89215008/wallwriting@1068157144`. The IDs never change, so a different repo that later takes the same name can't deploy. If the repo is renamed or moved, the names part changes and the trust policies must be updated, or deploys fail with *Not authorized to perform sts:AssumeRoleWithWebIdentity*. To see what GitHub sent, open the failed `AssumeRoleWithWebIdentity` event in **CloudTrail → Event history** (region Mumbai): it's the `subject` field.

## Cloudflare

All records go in **Cloudflare → wallwriting.app → DNS → Records → Add record**, and every one must have **Proxy status: DNS only** (grey cloud). If proxied, Cloudflare sits in front of CloudFront, and certificates and caching break in confusing ways.

### 1. Certificate record

| Type | Name | Target | Proxy status | TTL |
|---|---|---|---|---|
| CNAME | The certificate's CNAME name, e.g. `_3f2a….wallwriting.app` | The certificate's CNAME value, e.g. `_9c1b….acm-validations.aws` | DNS only | Auto |

Copy both without the trailing dot. Keep this record forever: AWS uses it to renew the certificate.

### 2. Site records

After the distributions exist:

| Type | Name | Target | Proxy status | TTL |
|---|---|---|---|---|
| CNAME | `staging` | Staging distribution domain, e.g. `d1abcd2efgh3ij.cloudfront.net` | DNS only | Auto |
| CNAME | `@` | Production distribution domain | DNS only | Auto |

If `@` already has A, AAAA or CNAME records (e.g. from a parking page), delete them first. A CNAME on `@` is allowed on Cloudflare: it answers with CloudFront's addresses ("CNAME flattening").

## GitHub

All in the repo's **Settings**.

### 1. Environments

**Settings → Environments → New environment**, twice:

| | `staging` | `production` |
|---|---|---|
| Required reviewers | None | None (publishing the release is the approval) |
| Deployment branches and tags | **Selected branches and tags** → Add rule → Ref type **Branch**, pattern `main` | **Selected branches and tags** → Add rule → Ref type **Tag**, pattern `v*` |

Then, in each, **Environment variables → Add variable** (variables, not secrets: none of these are secret, and the AWS roles are protected by their trust policies):

| Variable | `staging` | `production` |
|---|---|---|
| `AWS_ROLE_ARN` | Staging role ARN | Production role ARN |
| `S3_BUCKET` | `wallwriting-staging` | `wallwriting-production` |
| `SITE_URL` | `https://staging.wallwriting.app` | `https://wallwriting.app` |

Values shown in a public repo's Actions logs are public. That includes the role ARN and with it the AWS account ID, which AWS doesn't treat as secret.

### 2. Rules for `main`

**Settings → Rules → Rulesets → New ruleset → New branch ruleset**

- Ruleset name: `main`
- Enforcement status: **Active**
- Bypass list: **Add bypass → Repository admin**, mode **Always allow**
- Target branches: **Add target → Include default branch**
- Rules:
  - **Restrict deletions:** on
  - **Block force pushes:** on
  - **Require a pull request before merging:** on, **Required approvals: 0** (you can't approve your own pull request)
  - **Require status checks to pass:** on → **Add checks** → `check` (the CI job; pick the one from GitHub Actions)
  - Require linear history: off (merges use merge commits)
  - Require branches to be up to date: off

Pushing a small docs change straight to `main` still works for the admin; GitHub shows "Bypassed rule violations", which is expected.

### 3. Rules for release tags

**Settings → Rules → Rulesets → New ruleset → New tag ruleset**

- Ruleset name: `release tags`
- Enforcement status: **Active**
- Bypass list: **Repository admin**, **Always allow**
- Target tags: **Add target → Include by pattern** `v*`
- Rules: **Restrict creations**, **Restrict updates**, **Restrict deletions**

Only the admin can then create or move a `v…` tag, and creating one is what deploys to production.

### 4. Pull requests from forks

**Settings → Actions → General → Approval for running fork pull request workflows from contributors → Require approval for all external contributors.**

## Check it works

After `feature/deploy` is merged, the push to `main` runs **Actions → CI**: the checks, then its **Deploy staging** job. Then:

1. Open `https://staging.wallwriting.app`. The editor should load, and the version in the app should match the commit.
2. Check the headers:

   ```sh
   curl -sI https://staging.wallwriting.app/ | grep -iE 'x-robots|cache-control|strict-transport'
   ```

   Expect `x-robots-tag: noindex, nofollow`, `cache-control: no-cache` and a `strict-transport-security` line. A file under `/_nuxt/` should show `max-age=31536000, immutable`.
3. Open `https://staging.wallwriting.app/nothing-here`: it should show the 404 page.
4. Check the bucket can't be read directly: `https://wallwriting-staging.s3.ap-south-1.amazonaws.com/index.html` should answer *AccessDenied*.

For production, do the same once the first release is published, except that there should be **no** `x-robots-tag`.

## Releasing

1. Make sure `main` is what you want to release, and staging looks right.
2. **GitHub → Releases → Draft a new release**
   - **Choose a tag:** type the new version, e.g. `v2.0.0`, then **Create new tag on publish**
   - Target: `main`
   - Title: the version; **Generate release notes** for the list of changes
3. **Publish release.**

**Actions → Release** then runs every check (Playwright included), builds from the tag, attaches the built site to the release as `wallwriting-vX.Y.Z.zip`, and uploads that zip's files to production. If a check fails, nothing is deployed: fix it on `main` and publish a new release.

A release marked **pre-release** deploys too: don't use pre-releases for anything that shouldn't reach production.

**Version numbers:** the first release of the rebuild is `v2.0.0` (the old app was 1.x). After that: `v2.0.1` for fixes only, `v2.1.0` when something new is added, `v3.0.0` for big changes such as a data format that older versions can't read.

## Rolling back

To put an earlier release back without rebuilding it:

**Actions → Release → Run workflow → Use workflow from → Tags → the release to go back to** (e.g. `v2.0.0`) → **Run workflow**.

It uploads that release's attached files to production again. Only releases published after the deploy workflows were added can be rolled back to this way. Fix the problem on `main`, then publish a new release as usual.

## The switch from the old app (v2.0.0)

When Phase 1 is at least as good as the old app:

1. **Publish `v2.0.0`** and check `https://wallwriting.app` ([Check it works](#check-it-works)).
2. **Redirect the old address.** **CloudFront → Functions → Create function**
   - Name `old-app-redirect`, runtime **cloudfront-js-2.0**, code:

     ```js
     function handler(event) {
       return {
         statusCode: 302,
         statusDescription: 'Found',
         headers: { location: { value: 'https://wallwriting.app/' } },
       }
     }
     ```

   - **Save**, then **Publish**.
   - Open the **old app's distribution → Behaviors → Edit** the default behavior → **Function associations → Viewer request**: CloudFront Functions, `old-app-redirect` → **Save**.
   - Check `https://church.man-behind.com` lands on `https://wallwriting.app`.

   **To go back to the old app:** remove the function association. Because 302 is a temporary redirect, browsers don't remember it.
3. **After a few weeks without problems,** change `302` to `301` and `'Found'` to `'Moved Permanently'`, then publish the function again. Browsers then remember the redirect.
4. **Stop the old EC2 instance** (**EC2 → Instances → Instance state → Stop**). If it has an **Elastic IP**, release it (**EC2 → Elastic IPs → Release**): AWS charges for an address that's not attached to a running instance. A stopped instance's disk is still charged; once you're sure the old app won't be needed, terminate the instance and delete its old snapshots.
5. **Keep the old distribution** for the redirect (it costs nothing at this traffic). The old bucket can be emptied and deleted once the 301 is in place, since the function answers before the bucket is read.

## Troubleshooting

| Problem | Fix |
|---|---|
| Certificate stuck on *Pending validation* | Check the Cloudflare record: name and value copied exactly, without trailing dots, **DNS only**. If the zone has CAA records, add `0 issue "amazon.com"` and `0 issuewild "amazon.com"` |
| Can't add the alternate domain name to a distribution | The certificate isn't *Issued* yet, or isn't in **us-east-1** |
| *Not authorized to perform sts:AssumeRoleWithWebIdentity* in a deploy | The job isn't running in the environment the role trusts, or the `sub` line in the trust policy doesn't match what GitHub sent (see [step 7](#7-deploy-roles) for how to find it in CloudTrail) |
| Production deploy waits or is rejected by the environment | The release tag doesn't match `v*`, or the workflow was started from a branch instead of a tag |
| *AccessDenied* on every page of the site | The bucket policy doesn't allow this distribution ([step 5](#5-cloudfront-distributions)) |
| Every page shows the 404 page | Default root object isn't `index.html`, or the deploy didn't upload files (check the workflow log) |
| `ERR_TOO_MANY_REDIRECTS` or Cloudflare error pages | The Cloudflare record is proxied. Set it to **DNS only** |
| Changes don't show after a deploy | HTML is never cached, so reload the page. If a file still looks old, check its `cache-control` header with `curl -sI` |
