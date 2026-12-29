# The homepage share card has no image

**Date:** 2026-12-28
**Status:** resolved and verified in production
**Surface:** kevin-mok.com homepage, served from the `boutme` Vercel project

## Symptom

Setting a preview for `https://kevin-mok.com/` in the Blink-style preview panel
(Slack tab) renders a text-only card: domain, title and description, with no
image. The same blank image area appeared while reviewing the GitHub social
card, so the next check moved from GitHub to the site itself.

## Impact

Every share of the homepage — Slack, X, LinkedIn, Facebook, Google previews and
Blink — collapses to a two-line text card. The desktop, the Bullet demo and the
fluid wallpaper, which are the product, are invisible in the preview. Readers
also cannot tell the homepage apart from the résumé or blog links.

## Evidence

- `curl -s https://kevin-mok.com/ | grep -c "og:\|twitter:"` returned `0`, and
  the head carried only `charset`, `viewport`, `theme-color`, `description`
  and `title`.
- `curl -o /dev/null -w '%{http_code}' https://kevin-mok.com/_boutme/social-preview.png`
  returned `404`.
- The tracked card is real and current: `assets/social-preview.png` is 1280 × 640
  and was regenerated from the built desktop in `37b5736`, but the build never
  staged it and the page never declared it.
- The embedded Bullet does this correctly on its own route
  (`https://bloodstack.dev/bullet/` declares `og:image` and serves the PNG), so
  the comparison isolates the missing metadata and the unstaged file rather than
  the previewer.

## Prior knowledge lookup

`python3 ~/.agents/skills/postmortem-memory-fix/scripts/postmortem_memory.py search`
could not open the tracked ledger: it returned
`Duplicate report hash: 2bdbeb1d8543a3e7d53df65156c519f4e0f3a6390a589df750cef39e95952c15`.
Running the same search against a deduplicated copy of the skill returned no
matching finding for missing `og:image` cards; the closest entries were
unrelated preview and image-attachment issues. Decision: treat this as a fresh
incident, not a stored remedy.

## Deploy failure on the first fix

The first push (`adf9e24`) reached Vercel and the deployment failed in two
seconds. Logs:

```
Removed 33 ignored files defined in .vercelignore
/assets/social-preview.png
cp: cannot stat 'assets/social-preview.png': No such file or directory
Error: [BUILD_UTILS_SPAWN_1] Command "scripts/build --vercel" exited with 1
```

`.vercelignore` listed `assets`, which the build needs for the card the way it
already needs `deploy/` for the wasm.

A negation line, `!assets/social-preview.png`, did not help: the next deployment
(`ee3a51a`) removed the card again and failed with the same `cp` error. Vercel
logs no ignored-file exception, so the wrapper does not honour that re-include.

Resolution: drop `assets` from `.vercelignore`. Assets are source material for
the build and never served from `outputDirectory`, so uploading them changes
neither the public tree nor the site. The regression guard now fails if
`.vercelignore` ignores `assets` without a working re-include.

## Root cause

The homepage head never declared an `og:image`, `twitter:image` or card type,
and the build never staged the card it already had. The tracked PNG was
available but unreachable, so every previewer correctly rendered text only.

A second cause blocked the first fix in production: `.vercelignore` excluded
`assets`, so the uploaded build input lacked the file `scripts/build` copies.
Vercel also ignored the `!assets/social-preview.png` negation.

## Resolution

- `web/index.html` declares `og:type`, `og:site_name`, `og:url`, `og:title`,
  `og:description`, `og:image`, `og:image:width`, `og:image:height`,
  `og:image:alt` and the matching `twitter:` fields. The image is the absolute
  `https://kevin-mok.com/_boutme/social-preview.png`.
- `scripts/build` copies `assets/social-preview.png` into the staged tree, which
  lands at `/_boutme/social-preview.png` in production and `dist/` locally.
- `.vercelignore` no longer excludes `assets`, and `tests/metadata.test.mjs`
  fails if that exclusion returns without a working re-include.
- `tests/payload.test.mjs` accounts for the new staged file and compares it with
  its `assets/` source.

## Verification

- Reproducer: `node --test tests/metadata.test.mjs` failed 3 of 4 assertions
  before the change (`expected 'website'`, `expected 'summary_large_image'`,
  missing staging copy) and passes 5 of 5 after it.
- `BLOOD_TOOLCHAIN=0.0.25 pnpm build` printed
  `ok: built boutme -> .build.Tp6QEv/boutme.wasm`; the local server returned the
  card at `http://127.0.0.1:3098/social-preview.png` with HTTP 200,
  `image/png`, 324677 bytes.
- `node --test tests/*.test.mjs` passed 17 of 17, and
  `BLOOD_TOOLCHAIN=0.0.25 node tests/vercel.mjs` printed
  `PASS Vercel asset isolation`.
- Deployment `2716280` reached production and Vercel reported `● Ready`. The
  live head now carries 9 `og:`/`twitter:` tags, and
  `https://kevin-mok.com/_boutme/social-preview.png` returns 200 as a
  1280 × 640 PNG whose SHA-256
  (`571b7a2353539467005a141abed5df29d9143d35b86d17524742b9d812136d0d`) matches
  `assets/social-preview.png`.
- `blink https://kevin-mok.com/ --all --audit` now reports an
  `image/png 1280x640 324677 bytes` card for Facebook, X and the other clients,
  replacing the earlier text-only output.

## Follow-ups

- The GitHub repository social preview still needs the manual upload described
  in `README.md`; that is a separate surface and unrelated to this homepage fix.
- The tracked `postmortem-memory-fix` ledger carried a duplicate report entry
  during this task, which blocked lookups until a deduplicated copy was used.
