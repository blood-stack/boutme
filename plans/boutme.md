# Build Kevin Mok’s portfolio in Blood

This plan implements the approved boutme desktop. Build the independent site, verify the public work and compare it with the existing portfolio in Chrome. Serve the result locally and on the tailnet.

## Scope and references

The target directory started empty with no Git repository or upstream. Initialize local main only. Never modify, run builds in or publish from the source checkouts. Preserve the résumé selector, PDFs, project routes, blog and contact services on kevin-mok.com. No domain, hosting or backend changes. Roll back by stopping this separate static preview.

Read committed objects on main. All three worktrees have pre-existing changes. No root license at these pins. Reuse the owner's material for this portfolio and retain the MIT notice for Anomaly's fluid and the font license.

| Source | Revision | Behaviour to retain |
|---|---|---|
| portfolio-site | bb3107c57525d2bac0503f857eb9a85f63756b3b | LayoutManager 68/32 split, six tiles, 1024px breakpoint, keyboard focus, profile and hiring links |
| bloodstack | 57611baa65bb9387e03c49525649bfae3c20eb48 | plans/prototype/background.js, fluid.wasm and LICENSE-blood, 55% default and 0–85% range |
| bitty | d530c8453f6dde344732c974af791cb94f4e987d | app/layout.blood and sibling tests govern rounding, alternating splits and 24-column, 8-row stacking |

## Design and decisions

Use JetBrains Mono, opaque text and ruby-accented black terminals over a separate canvas. The main pane starts with a readable applied AI bio, portrait, availability, résumé, Upwork and selected work. The other five windows show neofetch, contents, fluid, Beam and bps. Keep keyboard traversal accessible, route local screens by fragment and stack the desktop on small screens. Store only validated preferences. Use synthetic session data. No shells, account credentials, private project data, telemetry or runtime GitHub requests.

Build core and app pinned to Blood 0.0.25 with wasm-ld-19. Use browser APIs for events, DOM, graphics, storage and timing. Copy web/ into dist/ at build time, compile boutme.wasm alongside and serve only dist/. Use the existing serve-web wrapper for automatic port selection. Baseline the live site separately from the pinned source, as the production build can differ.

## Progress

- [x] Inspect frozen source, protected state, skill templates, command availability and current Chrome baseline.
- [x] Bootstrap the workspace, card checks, serve-web and this plan. The current directory pre-existed, so generate the template in a temporary parent and take only required files.
- [x] Exercise the contracts below in RED, then pass sibling and integration tests. Run three independent Astra workers in isolated worktrees after writing this plan.
- [x] Build the shell, portfolio, Bitty, Beam, bps and reactive fluid. Integrate each verified card with the final plan.
- [x] Verify accessible keyboard, pointer, resize, motion preferences, hidden tabs, WebGL fallback, storage, links, privacy, PDFs and performance.
- [x] Capture final screenshots and measurements, document build and manual checks, and verify local and tailnet HTTP. Review scoped changes and commit locally.

## Worker cards

Run the named checks and record RED before implementation. Only the coordinator integrates, edits this file, touches shared config, serves previews or delivers. Each worker owns only its row. See [worker prompt](../prompts/boutme-card.md).

| Card and goal | Owned paths | Done check | Subject |
|---|---|---|---|
| state, pure logic and WASM | core/, app/, web/state.js, scripts/wasm, tests/state.test.mjs, scripts/check, workspace.blood, package.lock | scripts/wasm dist/boutme.wasm then node --test tests/state.test.mjs and scripts/check on each core file | feat: run desktop state and Bitty geometry in Blood |
| catalog, curated project explorer | web/catalog.js, web/explorer.js, web/explorer.css, web/projects/, tests/catalog.test.mjs, scripts/verify-projects.mjs, docs/catalog.md | node --test tests/catalog.test.mjs and node scripts/verify-projects.mjs | feat: explore verified public projects |
| fluid, adaptive renderer | web/fluid.js, web/fluid.wasm, web/LICENSE-blood, web/fluid.css, tests/fluid.test.mjs | node --test tests/fluid.test.mjs and compare pinned WASM bytes | feat: render interactive Bloodstack fluid |
| coordinator, desktop and release | remaining files | pnpm build, blood check, blood lint, blood test, node --test tests/*.test.mjs and Chrome checks | feat: build Kevin Mok’s Blood portfolio |

### Integration contract

- web/state.js exports async loadState() returning an API with synchronous functions. No top-level fetch. Use script scripts/wasm OUTPUT to build from the root.
- api.navigate(tile, key) returns tile index. Order is main, neofetch, contents, fluid, beam, bps (0–5). Keys h j k l follow the actual layout (l enters the right side, h returns), plus next and prev to cycle. api.view(name) returns a valid view name (about, portfolio, bitty, contact) or about. api.cycle(index, delta, count) wraps selection or yields 0 for empty.
- api.matches(text, query, mask, category) does case-insensitive substring and category intersection. Strings, then integer bit masks (0 category accepts all). api.layout(width, height, count, cellWidth, cellHeight) returns {rects:[{x,y,w,h}], stackedFrom} matching Bitty exactly. Up to 12 tabs. api.settings(raw) validates {fluid:55, transparency:22, shadows:true, rounded:true, dim:false}, returns a full object. Range 0–85 and 0–70. api.metrics(frames, elapsedMs) returns {fps, frameMs} rounded to nearest whole fps and tenth of a millisecond, zeros when unavailable.
- web/explorer.js exports createExplorer(root, api) returning a function show(slug) to render the list (empty string), collection or detail. The coordinator calls it on route changes. Links use #portfolio, #portfolio/bloodstack, #portfolio/<repo-slug>, #bitty. Support local filters, search with /, arrow keys, Enter, Escape, back, shareable detail URLs and accessible focus. Load reviewed public entries only. Feature Bloodstack once, then lead with Bitty, Banger, Bond, BSSH, Beam, BPS inside it. Include the eight approved non-Blood seeds where public. Supply real demos or screenshots, technology, purpose, engineering evidence and source. Use scoped CSS and inherit --text, --muted, --accent, --line and --surface. The host is a block inside a scrolling main panel.
- web/fluid.js exports async startFluid(canvas). Canvas id fluid-canvas inside fixed #wallpaper. The coordinator applies opacity to the wrapper via --fluid (0 to .85), and sets canvas.hidden at zero. React to hidden, motion preference and visibility changes. CSS provides a static ruby fallback scoped to the wallpaper. Adapt resolution when sustained frame times exceed the 60 Hz budget. Keep native scrolling.

## Verification and review

Run focused worker gates and all of blood check, blood lint, blood test, pnpm build and node --test tests/*.test.mjs. Compare the same Chrome viewport at 1440×900, cold load event, CDP transferred bytes, layout shift, frame intervals and interaction latency. Target 60 FPS on desktop and local filtering/navigation below 100 ms. Software rendering or a slow host can skew frame times. Check 390, 768, 1023, 1024, 1280 and 1440px, keyboard-only, touch and blocked WebGL. Exercise saved controls, overflow panes, deep links, external links and real PDF signatures. Check payload against the public catalog. Probe the selected port on loopback and the tailnet IP. Inspect git status and staged diff, including the unchanged source checkout status.

Worker checks. All workers started from 1cb1c67. Missing exports failed Blood tests with exit 2. Missing web modules failed Node tests with exit 1. The accented query failed until Unicode folding was handled. The Chrome desktop test failed on the blank shell with 0 instead of 6 tiles, exit 1. scripts/check core/layout.blood 9 and scripts/check core/state.blood 6 printed PASS. Coordinator reran the wasm build, check, lint, all 15 Blood tests and 11 Node tests successfully. The offline allowlist and online verification agreed on 15 public non-forks and five byte-identical screenshots. Fluid WASM and license match the pin via cmp.

Initial Chrome 159 run, 2026-12-28, live site, new contexts, 1.4 s after load. Desktop transferred 1,254,395 bytes, load 293.1 ms, CLS 0.302. Over 90 rAF intervals it averaged 7.95 FPS, median 116.7 ms and p95 166.6 ms. At 390×844, 941,445 bytes, 259.8 ms, CLS 0. The phone baseline is in assets. The desktop baseline stays local. See the paired runs below.

Milestone 1, chore: bootstrap the boutme Blood workspace. Scaffold and plan ready for the three worker checks. No configured upstream or deployment target.

## Integration evidence and handoff

Milestone 2, feat: build Kevin Mok’s Blood portfolio. The three reviewed worker changes were integrated into one application commit with this record. State used 3f10675, fluid ee269f2 and catalog 82e0033 as local inputs. Integration added the shell, active monitor, controls and Bitty playground. The right-hand column follows the reference layout, so h moves to content and l to the right. The reference source had left and right reversed. The visible category and all file paths stay local.

| Check | Observed result |
|---|---|
| `scripts/check core/layout.blood 9`, `scripts/check core/state.blood 6` | PASS 9 and 6 respectively, exit 0. The layout port keeps Bitty’s eight tests and adds odd splits and exact minimums. |
| `blood check`, `blood lint`, `blood test`, `pnpm build` | Exit 0. No lint findings. 15 Blood tests passed. The group-writable cache was ignored by Blood. It used a temporary cache without changing permissions. |
| `node --test tests/*.test.mjs` | Exit 0, 12 tests passed. A synthetic draft file in a disposable source copy first failed the payload check. An explicit build list kept it out on rerun. The slow-frame check first caught unchanged grain uploads. It passed with lower simulation density and lighting resolution. |
| `node tests/chrome.mjs http://127.0.0.1:3006/` | Exit 0. Pointer, keyboard, touch, focus restoration, resize, maximal and minimal opacity, reset, reload, malformed settings, 1–12 sample sessions, disabled scripts, reduced motion and unavailable WebGL2 passed. No detected axe WCAG A/AA violations on the tested screens. |
| `node tests/sizing.mjs http://127.0.0.1:3006/` | Exit 1 before icon and responsive sizing work. Exit 0 after. All eight desktop samples from 1024×700 to 2560×1440 fit. Stacked layouts checked at 320, 390, 768 and 1023px. |
| `node tests/explorer.mjs` with the printed phone URL | The first run failed on the missing split control. The final run exited 0 for split preview, collection filters, empty results, 14 direct routes, five screenshots, six examples and three desktop demos. |
| `xvfb-run -a node tests/visibility.mjs http://127.0.0.1:3006/` | Exit 0. Chrome reported active, paused, active on a real tab switch. See the [harness incident](../docs/postmortem/2026-12-28-chrome-context.md). The targeted ledger check passed for finding ext-playwright-tab-visibility, recorded in linux-config commit 13d64442. |
| `node scripts/verify-projects.mjs` and `node tests/links.mjs` | Both exited 0. All 15 public non-fork sources and their pages, five image comparisons, blog, project archive, Bloodstack site and organization, and 13 distinct complete résumé PDF responses passed. |
| [Three alternating pairs](../docs/performance.md) with `node tests/benchmark.mjs` | Exit 0. Local median 60 FPS, 16.7 ms frames, 67.2 ms cold load, 399,570 transferred bytes, zero layout shift. Median per-run p95 for switching views was 26.4 ms and filtering 19.1 ms. Local versus live hosting affects the comparison. |
| `pnpm start` and HTTP probes | Bound to 0.0.0.0 on free port 3006. GET /, /fluid.wasm, /boutme.wasm and /catalog.js returned HTTP 200 on loopback and the direct Tailscale IP. Each matched its build bytes. Source, plan and Git paths returned 404. Both start scripts selected another available port on dry-run. |

### Review notes

The [font notice check](../docs/postmortem/2026-12-28-font-notice.md) removed one trailing space. A comparison ignoring trailing whitespace confirmed the original wording. The staged whitespace check passed. The separate linux-config ledger recorded this in 1f791b7a.

Exporting the staged files into an empty directory reproduced the served build byte for byte. The two focused gates executed all 15 Blood tests, the combined run reused those results and all 12 Node tests passed. Both preview URLs also returned the corrected notice. The three clean worker checkouts were removed after integration.

Read the [smoke checks](../docs/smoke-tests.md), [catalog review](../docs/catalog.md) and [build instructions](../README.md). The desktop and mobile screenshots are linked in the performance notes. The tested copy serves only the allowlisted output. No private checkout inventory or runtime GitHub query enters it. Six project examples use illustrative data. No command execution, production switch, PDF generation or résumé migration was introduced.

## Refresh the social card

The first card was composed by hand from the real desktop, so it fell behind the About changes that added Bullet and dropped the three-project strip. [`scripts/social-preview.mjs`](../scripts/social-preview.mjs) now rebuilds, screenshots `dist/` at 1440 × 900 with a steady 55+ FPS reading in bps, and lays the wordmark and copy beside that capture. It self-checks 1280 × 640 and the 1 MB limit, and writes the raw capture to `output/social/desktop.png`.

- [x] Replace the stale card: `PLAYWRIGHT_FROM=... node scripts/social-preview.mjs` printed 1280×640 at 325 KB, and the same capture refreshed `assets/boutme.png`.
- [x] Rerun the Blink audit. The live card still answers with GitHub's generated fallback, so the tracked PNG is not the served image yet.
- [ ] Upload `assets/social-preview.png` under **Settings → General → Social preview → Edit** and confirm the saved card. Manual upload needs the owner's signed-in browser.

The existing portfolio status fingerprint was identical before and after. Nine existing project paths responded successfully. The additional /projects/ai-pace-rs path from the pinned source returned 404 on the live origin and is absent from the new catalog. Upwork and LinkedIn rejected automated requests. The public profile URLs match the original site. A physical phone and cellular connection remain untested.

Stop the tmux session named boutme-preview to remove the preview. A clean checkout can rebuild with the documented toolchain. This milestone preceded GitHub publication.

## Publish on GitHub

The owner approved a public repository at [blood-stack/boutme](https://github.com/blood-stack/boutme). Publish the source and documented preview without deploying a site or tagging an unversioned build. Retain the original development history locally because it includes machine paths and contact details.

- [x] Confirm organization, audience and visibility. Prepare a clean initial tree and retain the old desktop baseline locally.
- [x] Link contact details through the live résumé. The privacy test failed on embedded email before the change. All 13 Node tests, Chrome checks, 15 source checks and 13 PDF downloads passed afterward.
- [x] Refresh the desktop, mobile and Bitty captures, review image text, and compose the 1280 × 640 social card from the real desktop.
- [x] Set the About line and ten topics. Verify the public tree and README before the initial push. Check the remote commit afterward.

The social card requires manual upload in GitHub settings. No public demo URL is configured. Keep the local development branch out of all pushes.

## Publish the homepage share card

A link preview of `https://kevin-mok.com/` rendered title and description with no image. The head had no `og:` or `twitter:` tags and the build never staged the card. `web/index.html` now declares the card at `/_boutme/social-preview.png`, `scripts/build` stages it, and `tests/metadata.test.mjs` guards the tags, the 1280 × 640 size and the Vercel upload rule.

- [x] Reproducer failed on the missing metadata and staging copy, then passed 5 of 5.
- [x] Production `2716280` is `● Ready`; Blink reads a 1280 × 640 PNG on the homepage.
- [x] `.vercelignore` no longer hides `assets`; the `!` negation did not work in two deployments.

See [the incident](../docs/postmortem/2026-12-28-share-card.md) for the logs and hashes.
