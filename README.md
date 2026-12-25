# battlelabs.co

The live site. Everything in `public/` is served as is. There is no build step.

**Do not move or delete these two files. Live apps depend on them.**

- `public/wordpop/privacy.html`: the privacy policy linked from Word Pop's Google Play listing.
- `public/app-ads.txt`: authorizes AdMob ads in the apps.

`src/worker.js` runs the site on Cloudflare (settings in `wrangler.jsonc`). It serves video in pieces so iPhones can play it, and takes a class seat request from the form and files it in Casey's Google Form, "New Project Inquiry". The page only says it was sent when Google confirms it.

The previous web design site is on the branch `old-site-before-dec-2026`.
