# Manually deploy to ec2

Temporary process (instead of the GitHub runner) until the rebuild ships.
Copy each code block as a whole; run the steps in order.

## 1. Build locally (repo root)

```sh
pnpm install --frozen-lockfile && pnpm build:backend
```

## 2. Upload with sftp (repo root)

```sh
sftp -b infra/sftp_upload.batch ec2-user@<ec2-host>
```

Use the same host/key you normally connect with (e.g. add `-i ~/.ssh/<key>.pem`).
The batch file creates the folders and uploads everything, stopping if an upload fails.

<details>
<summary>Or type the commands in an interactive sftp session</summary>

```
lcd Projects/church/rock-and-scroll
-mkdir deploy
-mkdir deploy/shared
-mkdir deploy/shared/dist
-mkdir deploy/backend
-mkdir deploy/backend/dist
put -r shared/dist deploy/shared/
put shared/package.json deploy/shared/package.json
put -r backend/dist deploy/backend/
put backend/package.json deploy/backend/package.json
put package.json deploy/package.json
put pnpm-lock.yaml deploy/pnpm-lock.yaml
put pnpm-workspace.yaml deploy/pnpm-workspace.yaml
bye
```

</details>

## 3. Install on ec2 (ssh in)

Back up the current version (for rollback):

```sh
sudo rm -rf /opt/rock-and-scroll.prev
sudo cp -a /opt/rock-and-scroll /opt/rock-and-scroll.prev
```

Copy the upload into place, install, restart:

```sh
cd /home/ec2-user/deploy

sudo rsync -av --delete \
  --exclude='node_modules' --exclude='src' --exclude='.git' --exclude='*.ts' --exclude='tsconfig.json' \
  ./shared/dist/ /opt/rock-and-scroll/shared/dist/
sudo rsync -av ./shared/package.json /opt/rock-and-scroll/shared/

sudo rsync -av --delete \
  --exclude='node_modules' --exclude='src' --exclude='.git' --exclude='*.ts' --exclude='tsconfig.json' \
  ./backend/dist/ /opt/rock-and-scroll/backend/dist/
sudo rsync -av ./backend/package.json /opt/rock-and-scroll/backend/

sudo rsync -av ./package.json ./pnpm-lock.yaml ./pnpm-workspace.yaml /opt/rock-and-scroll/

cd /opt/rock-and-scroll
pnpm install --prod --frozen-lockfile
sudo systemctl restart rock-and-scroll-backend

# clear the upload folder so old files can't end up in the next deploy
rm -rf /home/ec2-user/deploy
```

## 4. Check it works (on ec2)

7777 is the `PORT` in `/etc/rock-and-scroll/.env`.

```sh
# expect 200
curl -s -o /dev/null -w "%{http_code}\n" -X POST localhost:7777/api/v1/presentations/create \
  -H 'Content-Type: application/json' \
  -d '{"songs":[{"id":"t","title":"t","lang1":null,"text1":"a","lang2":null,"text2":null}]}'

# expect {"success":false,"message":"Invalid request: songs: At least one song is required"}
curl -s -X POST localhost:7777/api/v1/presentations/create -H 'Content-Type: application/json' -d '{"songs":[]}'; echo
```

If something is wrong:

```sh
sudo journalctl -u rock-and-scroll-backend -n 50 --no-pager
```

Rollback (only if the new version is broken):

```sh
sudo rsync -a --delete /opt/rock-and-scroll.prev/ /opt/rock-and-scroll/
sudo systemctl restart rock-and-scroll-backend
```

## One-time server setup (per-user rate limiting)

Do once. Without it everything still works, but all users share one rate-limit bucket.

Tell the backend it is behind CloudFront + nginx (2 proxies):

```sh
grep -q '^TRUST_PROXY=' /etc/rock-and-scroll/.env || echo 'TRUST_PROXY=2' | sudo tee -a /etc/rock-and-scroll/.env
sudo systemctl restart rock-and-scroll-backend
```

Make nginx pass the client IP. In `location / { ... }`, under `proxy_set_header Host $host;`, add:

```nginx
proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
proxy_set_header X-Forwarded-Proto $scheme;
```

```sh
sudo cp /etc/nginx/nginx.conf /etc/nginx/nginx.conf.bak
sudo nano /etc/nginx/nginx.conf
sudo nginx -t && sudo systemctl reload nginx
```

Only set `TRUST_PROXY` on a server that is actually behind proxies. If clients reach the backend directly (e.g. staging on :8080 with no nginx), leave it unset.

## Frontend (S3), from your machine

Needs the AWS CLI with access to the bucket. Same commands as the GitHub workflow.

```sh
pnpm build:frontend --mode production

aws s3 sync frontend/dist/ s3://rock-and-scroll/ \
  --delete \
  --cache-control "public,max-age=31536000,immutable" \
  --exclude "index.html"

aws s3 cp frontend/dist/index.html s3://rock-and-scroll/index.html \
  --cache-control "no-cache,no-store,must-revalidate" \
  --content-type "text/html"
```

If CloudFront caches `index.html`, invalidate it (replace `<distribution-id>`):

```sh
aws cloudfront create-invalidation --distribution-id <distribution-id> --paths "/index.html"
```
