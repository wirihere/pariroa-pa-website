# Pariroa Pā Website — the site's own home

purpose: the Pariroa Pā marae website — build, preview, deploy to pariroapa.nz via Cloudflare Pages.
created: 2026-10-01 (site moved here from `pariroa pa\04-website\site`, which remains the content/kaupapa record)
kind: repo — website
status: deployed

## Deploy state (2026-10-01)

- **LIVE: https://pariroa-pa.pages.dev** (95 files, Cloudflare Pages project `pariroa-pa`, first deploy 1 Oct)
- **pariroapa.nz + www.pariroapa.nz: LIVE** (1 Jan 2027; www had been added misspelt as `www.parioapa.nz`, now deactivated and harmless).
- Deploy token: `PARIROA_PAGES_TOKEN` is gone from automation-template .env; deploy.ps1 falls back to `CLOUDFLARE_API_TOKEN` (can read/write this Pages project). DNS edits need `CLOUDFLARE_DNS_TOKEN`.
- deploy.ps1 publishes a clean copy without `_*` files.

## Google search (LIVE 1 Jan 2027)

- Added: `site/sitemap.xml`, `site/robots.txt`, `site/404.html` (before this every wrong address returned the home page), canonical + share-preview tags on every public page, marae details (JSON-LD) on index.
- `/photos` is open to Google and in the sitemap: Wiri's decision, 1 Jan 2027. The sign-off FLAG comments in photos.html are still there.
- Domain verified (TXT record at Cloudflare, keep it) and added to Search Console as `sc-domain:pariroapa.nz`; sitemap submitted. Owner is the service account in automation-template .env (`GOOGLE_APPLICATION_CREDENTIALS`) plus Wiri's own Google login (added 1 Jan 2027). `gsc-push.py` looks for keys in old paths: pass the DNS token as CLOUDFLARE_API_TOKEN.
- Trap: a leftover local `wrangler pages dev` locks the temp publish folder and stops deploy.ps1. Close it first.
- Trap: local `wrangler pages dev` 4.59.2 ignores the R2 bindings in wrangler.toml, so /api/gallery returns 500 unless you add `--r2 PHOTOS --r2 SIGNUPS`.

## Contact + booking forms (LIVE 1 Jan 2027)

- Both forms post to `functions/api/message.js`, which emails Wiri through Brevo (`sendMail` in lib.js). Replies go to the sender when they gave an email address. Nothing is stored. Limit: 10 messages a day per connection.
- Three secrets are set on the Pages project: `BREVO_API_KEY`, `BREVO_SENDER` and `CONTACT_TO` (both Wiri's Gmail, a verified Brevo sender). Without them the forms tell people to phone.
- To change who gets the messages: change `CONTACT_TO` and redeploy.
- Tested on the live site 1 Jan 2027 (both forms accepted). Browsers keep main.js for up to 4 hours; until it refreshes, the form posts directly and shows a plain thank-you page. Tested locally: both forms delivered real emails; bad input, spam trap, daily limit and email-service failure all behave.
- Gmail senders go out as `@...brevosend.com`. Adding pariroapa.nz to Brevo would let them come from the marae's own address.

## What's here

- `site/` — **THE WEBSITE** (pages: index, our-story, our-future, visit, book, panui, support, contact, photos, **share** (photo uploads), **admin** (photo review) + styles.css + main.js + gallery files + images/). The `pariroa pa\04-website\` folder keeps the plans, copy, fact-checks, trustee flags, and the photo pipeline — this folder holds the deployable site.
- `functions/api/` — Pages Functions for the photo gallery (upload, admin, serving). MUST stay at the repo root, sibling of `site/` — wrangler bundles it from there (deploy.ps1's cwd).
- `wrangler.toml` — Pages config: project name, `site/` as assets dir, PHOTOS → `pariroa-photos` R2 bucket binding. Never add a `[vars]` block (drops project secrets on deploy). Secrets: SESSION_SECRET, ADMIN_KEY, ADMIN_EMAILS — set on the Pages project via API.
- `deploy.ps1` — deploy to Cloudflare Pages (`pariroa-pa` project). Reads the API token from `C:\Users\wirih\repos\automation-template\.env` (CLOUDFLARE_API_TOKEN) — never hardcode it.
- Domain: **pariroapa.nz** (Porkbun, wirihere account) → Cloudflare Pages custom domain.
- **GitHub**: [wirihere/pariroa-pa-website](https://github.com/wirihere/pariroa-pa-website) — public repo, this exact folder. After changes: commit, `git push origin main`, run deploy.ps1. (Token can't create private repos; flip it to private on GitHub if you want.)

## Photo gallery (built 2 Oct 2026)

- `/share.html` — open upload page: sender's email + photos, shrunk on their
  device (≤2000px WebP, EXIF/GPS stripped) → waiting area. Nothing public
  until approved.
- `/admin.html` — review desk: sign in with the admin key
  (`PARIROA_GALLERY_ADMIN_KEY` in automation .env), approve/reject/unpublish.
  Every photo gets eyes — no approve-all.
- Build record + admin key + gotchas: `C:\Users\wirih\pariroa-pa\pariroa-pa_execution\pariroa-photo-gallery\` (its front page).

## Design-direction previews (18 Oct 2026 — Wiri's ask, from the Impeccable video)

**Round 2 — LAYOUT worlds** (Wiri: round 1 was "just colours"): `site/_preview-layout-<slug>.html`
+ `site/_layout-<slug>.css`. **editorial** (magazine split-screen hero, numbered values list,
full-bleed images), **immersive** (100vh hero, edge-to-edge image rows, card text overlapping
photos, horizontal values strip), **panel** (quick-actions bar, boxed two-panel grid, value chips —
HTML tweaked by `\_make-layout-worlds.mjs`). Shots `site/_preview-layout-*.png`; builder
`\_make-worlds.mjs` + `\_make-layout-worlds.mjs`; shot/check scripts in `repos\cards-research\`.

Round 1 — colour worlds: `site/_preview-world-<slug>.html` + `site/_world-<slug>.css` (loads after styles.css).

Three alternate looks for the homepage, PREVIEW ONLY — the real site is untouched:
`site/_preview-world-<slug>.html` + `site/_world-<slug>.css` (loads after styles.css).
Worlds: **parininihi** (dark night, gold serif Fraunces), **whenua** (warm cream + clay,
Libre Baskerville), **maunga** (clean blue modern, Inter). Full-page screenshots:
`site/_preview-world-*.png` + `site/_preview-current-baseline.png` (today's look).
Builder `\_make-worlds.mjs`; shots `repos\cards-research\_shot-worlds.mjs` (playwright
lives there) + `_check-worlds.mjs` (computed-style proof each world applied). Files are
`_`-prefixed like the other previews — delete before deploy or ignore (harmless).
Anything adopted goes past the cultural checklist first.

## Deploy

```powershell
& C:\Users\wirih\repos\pariroa-pa-website\deploy.ps1
```
(wrangler pages deploy site --project-name pariroa-pa --branch main; token via env var.)

## Local preview

```powershell
& 'C:\Python314\python.exe' -m http.server 8123 --bind 127.0.0.1 --directory C:\Users\wirih\repos\pariroa-pa-website\site
```
then browse http://127.0.0.1:8123

## Standing rules

- Content changes still get planned/flagged in `pariroa pa\04-website\` (trustee flags, kaumātua review lists live there). This folder is deploy-truth: what's here is what's live.
- Never publish unsighted photos (vision gate) — see `pariroa pa\04-website\phone-photos\` pipeline + the red browser (`repos\jev red browser\`) for harvests.
- Pre-deploy checklist lives in `repos\automation-template\deploy-site.md`.

## Funding hub sub-site (12 Oct 2026)

- NEW Pages project: pariroa-funding -> https://pariroa-funding.pages.dev (source: site-funding\ in this repo). One funding hub; every wish item its own page: orchard\ (5 pages: plan, species, sourcing, funding, wishlist), ablution.html, pa-system.html, hall-kit.html. Deploy: same token, npx wrangler pages deploy site-funding --project-name pariroa-funding --branch main. PLANNED custom domain: funding.pariroapa.nz once pariroapa.nz nameservers switch at Porkbun (still waiting on Wiri). Main site deploy.ps1 untouched.
