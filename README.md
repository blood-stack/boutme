# boutme

**Kevin Mok's portfolio as a tiling desktop: six windows written in [Blood](https://github.com/anomalyco/blood) and WebAssembly, where every window runs a real Blood project instead of a screenshot of one.**

[Open it](https://kevin-mok.com/) · [Run locally](#build-and-run) · [Catalog](docs/catalog.md) · [Performance](docs/performance.md) · [Plan](plans/boutme.md)

![Kevin Mok's six-window desktop with the Bullet demo, a Bloodstack project card, appearance controls and a live frame graph](assets/boutme.png)

*A browser capture of the desktop at 1440 × 900.*

The projects on this desktop help run it. Split a terminal to see how Bitty
assigns space, drag across the wallpaper to stir the fluid, then watch the frame
graph respond. If you build browser interfaces, you can trace each interaction
from a DOM event into a tested Blood function. The original
[desktop benchmark](docs/performance.md) measured 60 FPS and zero layout shift
across three local Chrome runs at 1440 × 900, using median results. The
[phone layout](assets/boutme-phone.png) stacks the windows below 1024 px.

## What you can do in it

| Window | Try this | What it proves |
|---|---|---|
| **About** | **Play Bullet** in its 16:9 frame | A real WebGL2 game embedded; leaving the window stops it. |
| **Portfolio** | Split the miniature panes, open the collection, search with **/** | Every card is a reviewed project with a live interaction or a sample. |
| **Bitty** | Split panes, add up to 12, close down to one | The layout algorithm is Blood, tested on odd dimensions and its exact cutoffs. |
| **bps** | Expand the frame graph; look for downward spikes | The page measures itself: paint timing, renderer state, drawing size. |
| **Fluid / Beam** | Drag the wallpaper; change opacity, shadows, corners | Preferences stay in local storage for the origin; errors fall back to memory. |

Keyboard: **Tab** and **Shift+Tab** cycle desktop windows, Enter moves into a
window, **h j k l** moves outside text fields, Escape leaves a maximized window.
Below 1024 px the windows stack and the page scrolls.

Window details worth knowing:

- **About** embeds [Bullet](https://bloodstack.dev/bullet/) in a 16:9 frame; **Play Bullet** starts it
  in place and leaving About stops it. The game needs WebGL2 and a connection to Bloodstack. Expect
  stylized gore and a brief flash.
- **Portfolio** features only [Bloodstack](https://bloodstack.dev/). Use the arrow keys and Enter in
  the list, Escape to clear a search or exit a detail, and share its fragment such as
  `#portfolio/fondly`.
- **Bitty** opens three sample terminals. Use left and right arrows on a tab. Alt+W, Alt+Q and
  Alt+P/N work where the browser and desktop pass them through.
- **bps** plots the latest 48 frame intervals, with stalls as downward spikes. Hidden tabs suspend
  sampling; reduced motion holds the fluid still. Fluid targets device resolution up to 4K.
- **Fluid / Beam** resets affect only that window; storage errors fall back to in-memory choices.

## Tech stack and why we chose it

| Layer | Evidence in this repo | Why chosen |
|---|---|---|
| Blood 0.0.25 | [Core](core/state.blood), [Bitty port](core/layout.blood), [exports](app/abi.blood) | Test navigation, filtering, preferences, frame calculations and pane geometry outside a browser. |
| WebAssembly and WebGL2 | [Binding](web/state.js), [renderer](web/fluid.js), [fluid](web/fluid.wasm) | Reuse Bloodstack's real simulation, adapt the workload and keep the canvas separate from text. |
| HTML, CSS and browser APIs | [Homepage](web/index.html), [desktop](web/desktop.css), [events](web/desktop.js) | Show the bio and hiring links immediately. Keep focus, URLs and native controls accessible. |

## Build and run

Install Blood 0.0.25, wasm-ld-19, Node 22, pnpm and Bash. Build the WebAssembly
module, stage the public assets and serve the result from this directory.

```sh
pnpm dev
```

Both `pnpm dev` and `pnpm start` rebuild and serve only `dist/`. The wrapper
scans for a free port from 3000, binds to all interfaces and probes the Tailscale
URL when connected. Use `pnpm dev --host 127.0.0.1` for loopback only. Run
`pnpm build` after source changes and refresh the page. The build has no npm
dependencies or network step.

![Bitty running sample sessions in alternating horizontal and vertical splits with overflow tabs](assets/bitty.png)

*The Bitty window with its three sample sessions; no command is executed.*

Bitty halves the available space clockwise. When another split would leave fewer
than 24 columns or eight rows, the next session shares a pane. The
[layout tests](core/layout_tests.blood) cover odd dimensions and the exact cutoff.

## Verify

Run these checks from the repository root. The first two gates run type checking,
lint and each file's sibling tests.

```sh
scripts/check core/layout.blood 9
scripts/check core/state.blood 6
blood check && blood lint && blood test
pnpm build
node --test tests/*.test.mjs
```

See [Chrome and link checks](docs/smoke-tests.md) for browser prerequisites and
[performance](docs/performance.md) for the comparison. The [plan](plans/boutme.md)
records the reference commits and review decisions.

## Limits and credits

- The résumé and email contact details stay on the existing site; this desktop
  does not collect them. The [résumé selector](https://kevin-mok.com/resume),
  [blog](https://kevin-mok.com/blog) and
  [project archive](https://kevin-mok.com/projects) stay on the existing site.
- The profile uses the live site's optimized portrait.
- WebAssembly is required for desktop controls. Without WebGL2, a static
  wallpaper remains.
- Bitty uses sample data and never runs commands.
- The [reviewed catalog](docs/catalog.md) covers Codex session analysis, alongside
  Linux, web and teaching projects. No GitHub requests run during normal browsing.

This repository has no project-wide license. JetBrains Mono ships with its
[OFL notice](web/fonts/OFL.txt). The fluid module and renderer derive from
Bloodstack and Anomaly's Airlock under the [MIT license](web/LICENSE-blood).

## Publishing

[kevin-mok.com](https://kevin-mok.com/) serves the homepage and `/_boutme/` from
the Vercel project. Other routes, including the résumé and project archive, stay
on the existing application. The Vercel project `boutme` tracks
`blood-stack/boutme` on `main`. Verify the deployed revision before relying on an
update.

Local builds compile the core from source. Vercel uses the checked-in WebAssembly
module because its build image lacks the Blood toolchain. After changing Blood
inputs, run `scripts/refresh-wasm` and commit both files in `deploy/`. Run
`node tests/vercel.mjs` to build the production layout and check the asset paths.
A stale checksum stops the build. Run `pnpm build` to restore the local layout.

`node scripts/social-preview.mjs` rebuilds, screenshots the desktop and composes
the 1280 × 640 [social card](assets/social-preview.png) with the wordmark. It
needs Playwright, so pass `PLAYWRIGHT_FROM` as in the smoke checks. The build
stages that PNG as `/_boutme/social-preview.png`, and the homepage declares it
as its `og:image` and Twitter card image. GitHub does not update its social
preview from a commit: upload the refreshed PNG under **Settings → General →
Social preview → Edit**.
