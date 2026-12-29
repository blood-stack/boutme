# boutme

Explore Kevin Mok’s portfolio as a tiling desktop built with [Blood](https://github.com/anomalyco/blood) and WebAssembly.

![Kevin Mok’s six-window desktop with the Bullet demo, a Bloodstack project card, appearance controls and a live frame graph](assets/boutme.png)

The projects on this desktop help run it. Split a terminal to see how Bitty assigns space, drag across the wallpaper to stir the fluid, then watch the frame graph respond. If you build browser interfaces, you can trace each interaction from a DOM event into a tested Blood function.

The original [desktop benchmark](docs/performance.md) measured 60 FPS and zero layout shift across three local Chrome runs at 1440 × 900, using median results. The [phone layout](assets/boutme-phone.png) stacks the windows below 1024 px.

## Tech stack and why we chose it

| Layer | Evidence in this repo | Why chosen |
|---|---|---|
| Blood 0.0.25 | [Core](core/state.blood), [Bitty port](core/layout.blood), [exports](app/abi.blood) | Test navigation, filtering, preferences, frame calculations and pane geometry outside a browser. |
| WebAssembly and WebGL2 | [Binding](web/state.js), [renderer](web/fluid.js), [fluid](web/fluid.wasm) | Reuse Bloodstack’s real simulation, adapt the workload and keep the canvas separate from text. |
| HTML, CSS and browser APIs | [Homepage](web/index.html), [desktop](web/desktop.css), [events](web/desktop.js) | Show the bio and hiring links immediately. Keep focus, URLs and native controls accessible. |

## Build and run

Install Blood 0.0.25, wasm-ld-19, Node 22, pnpm and Bash. Build the WebAssembly module, stage the public assets and serve the result from this directory.

```sh
pnpm dev
```

Both `pnpm dev` and `pnpm start` rebuild and serve only `dist/`. The wrapper scans for a free port from 3000, binds to all interfaces and probes the Tailscale URL when connected. Use `pnpm dev --host 127.0.0.1` for loopback only. Run `pnpm build` after source changes and refresh the page. The build has no npm dependencies or network step.

## Use the desktop

![Bitty running sample sessions in alternating horizontal and vertical splits with overflow tabs](assets/bitty.png)

Bitty halves the available space clockwise. When another split would leave fewer than 24 columns or eight rows, the next session shares a pane. The [layout tests](core/layout_tests.blood) cover odd dimensions and the exact cutoff.

- **About** embeds [Bullet](https://bloodstack.dev/bullet/) in a 16:9 frame. Select **Play Bullet** to start in place. Leaving About stops the game. The game needs WebGL2 and a connection to Bloodstack. Expect stylized gore and a brief flash.
- **Portfolio** features only [Bloodstack](https://bloodstack.dev/). Split its miniature panes, open the collection, or search all projects with **/**. In the list, use the arrow keys and Enter. Escape clears a search or exits a detail. Share its fragment, such as `#portfolio/fondly`.
- **Tab** and **Shift+Tab** cycle desktop windows from the desktop or a window frame. Enter moves into a window. Use **h j k l** to move left, down, up and right outside text fields. Escape leaves a maximized window. Below 1024px the windows stack and the page scrolls.
- **Fluid** controls wallpaper opacity. **Beam** controls window transparency, shadows, corners and inactive dimming. Each reset affects only that window. Preferences stay in local storage for the current origin. Storage errors fall back to in-memory choices.
- **Bitty** opens three sample terminals. Select a tab or pane, add up to 12, and close down to one. Use left and right arrows on a tab. Alt+W, Alt+Q and Alt+P/N work where the browser and desktop pass them through.
- **bps** measures this page. A heartbeat trace plots the latest 48 frame intervals, with stalls as downward spikes. Expand for paint timing, renderer state and drawing size. Fluid targets device resolution up to 4K and adjusts to frame load. Hidden tabs suspend sampling and animation. Reduced motion holds the fluid still. Without WebGL2, a static wallpaper remains.

The [reviewed catalog](docs/catalog.md) covers Codex session analysis, alongside Linux, web and teaching projects. Each detail includes a source and either a live interaction, a screenshot or a guided sample. No GitHub requests run during normal browsing. The [résumé selector](https://kevin-mok.com/resume), [blog](https://kevin-mok.com/blog) and [project archive](https://kevin-mok.com/projects) stay on the existing site.

## Verify

Run these checks from the repository root. The first two gates run type checking, lint and each file’s sibling tests.

```sh
scripts/check core/layout.blood 9
scripts/check core/state.blood 6
blood check && blood lint && blood test
pnpm build
node --test tests/*.test.mjs
```

See [Chrome and link checks](docs/smoke-tests.md) for browser prerequisites and [performance](docs/performance.md) for the comparison. The [plan](plans/boutme.md) records the reference commits and review decisions.

## Limits and credits

The résumé and email contact details stay on the existing site. The profile uses the live site's optimized portrait. WebAssembly is required for desktop controls. Bitty uses sample data and never runs commands.

## License

This repository has no project-wide license. JetBrains Mono ships with its [OFL notice](web/fonts/OFL.txt). The fluid module and renderer derive from Bloodstack and Anomaly’s Airlock under the [MIT license](web/LICENSE-blood).

## Publishing

[kevin-mok.com](https://kevin-mok.com/) serves the homepage and `/_boutme/` from the Vercel project. Other routes, including the résumé and project archive, stay on the existing application. The Vercel project `boutme` tracks `blood-stack/boutme` on `main`. Verify the deployed revision before relying on an update.

Local builds compile the core from source. Vercel uses the checked-in WebAssembly module because its build image lacks the Blood toolchain. After changing Blood inputs, run `scripts/refresh-wasm` and commit both files in `deploy/`. Run `node tests/vercel.mjs` to build the production layout and check the asset paths. A stale checksum stops the build. Run `pnpm build` to restore the local layout.

`node scripts/social-preview.mjs` rebuilds, screenshots the desktop and composes the 1280 × 640 [social card](assets/social-preview.png) with the wordmark. It needs Playwright, so pass `PLAYWRIGHT_FROM` as in [the smoke checks](docs/smoke-tests.md). The build stages that PNG as `/_boutme/social-preview.png`, and the homepage declares it as its `og:image` and Twitter card image. GitHub does not update its social preview from a commit: upload the refreshed PNG under **Settings → General → Social preview → Edit**.
