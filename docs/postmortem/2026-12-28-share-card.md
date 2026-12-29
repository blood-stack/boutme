# The homepage share card has no image

**Date:** 2026-12-28
**Status:** fix pushed, verifying the deployment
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

## Next steps

- Verify the deployed page and image, then rerun the Blink audit.
