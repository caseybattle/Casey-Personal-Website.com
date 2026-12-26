# battlelabs.co

The live site. Everything in `public/` is served as is. There is no build step.

**Live since December 25, 2026: Cloudflare, from the `cloudflare` branch.** A push to that branch updates https://www.battlelabs.co in a minute or two. The `main` branch still updates the Vercel copy, which is only the backup. Put page changes on both, and keep `src/worker.js` and `wrangler.jsonc` on `cloudflare` only.

- Cloudflare project: `battlelabs`, test address https://battlelabs.casbattle19.workers.dev
- Two routes on that project (`www.battlelabs.co/*` and `battlelabs.co/*`) connect the domain. They are set in the Cloudflare dashboard, not in this repo.
- The domain is registered at GoDaddy. Its DNS is managed in Cloudflare.
- A new folder page (like `/about`) needs adding to `PAGES` in `src/worker.js` and to `public/sitemap.xml`.
- `/robots` and `/prompts` redirect to `/claude-animation-prompts`. Its pictures and clips are still in `img/robots` and `video/robots`.
- When the class date changes, update `public/index.html`, `public/live-ai-class/index.html` and `src/worker.js`, plus `api/seat.js` on `main`.

**Do not move or delete these two files. Live apps depend on them.**

- `public/wordpop/privacy.html`: the privacy policy linked from Word Pop's Google Play listing.
- `public/app-ads.txt`: authorizes AdMob ads in the apps.

`src/worker.js` runs the site on Cloudflare (settings in `wrangler.jsonc`). It serves video in pieces so iPhones can play it, and takes a class seat request from the form and files it in Casey's Google Form, "New Project Inquiry". The page only says it was sent when Google confirms it.

The previous web design site is on the branch `old-site-before-dec-2026`.
