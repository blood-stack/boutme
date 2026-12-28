# Chrome measurements

Compare the existing portfolio with the separate preview using the same Chrome version, window size and interaction sequence. These numbers describe this machine and these two origins. The network paths differ, so the load times cannot predict production performance.

## Results

On 2026-12-28, we ran Google Chrome 159.0.8154.112 headless at 1440×900. Values are medians across three alternating cold loads per site. Each p95 column reports the median of three per-run p95s.

| Measure | Live kevin-mok.com | Local boutme |
|---|---:|---:|
| Load event | 282.0 ms | 67.2 ms |
| Transferred | 1,254,790 bytes | 399,570 bytes |
| Layout shift score before input | 0.134 | 0 |
| Average frames per second | 8.0 | 60.0 |
| Frame interval, median / p95 | 116.7 / 216.6 ms | 16.7 / 16.7 ms |
| Tab focus, median / p95 | 117.8 / 149.3 ms | 16.8 / 20.0 ms |
| About and Portfolio switch, median / p95 | No equivalent local view | 20.0 / 26.4 ms |
| Search, median / p95 | No equivalent local filter | 16.9 / 19.1 ms |

| Run | Origin | Load ms | Bytes | CLS | FPS | Tab p95 ms | Switch p95 ms | Filter p95 ms |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| 1 | Live | 314.3 | 1,254,790 | 0.072 | 8.1 | 134.5 | – | – |
| 1 | Local | 55.7 | 399,570 | 0 | 59.3 | 20.0 | 30.5 | 17.4 |
| 2 | Live | 282.0 | 1,254,799 | 0.135 | 8.0 | 149.3 | – | – |
| 2 | Local | 105.6 | 399,570 | 0 | 60.0 | 25.3 | 26.4 | 19.1 |
| 3 | Live | 278.0 | 1,254,781 | 0.134 | 8.0 | 151.8 | – | – |
| 3 | Local | 67.2 | 399,570 | 0 | 60.0 | 18.6 | 22.4 | 22.8 |

Each local run had the WebGL2 fluid active at 896×416. All three reached the local interaction target of under 100 ms. Frame rate depends on Chrome’s graphics backend and system load. These historical timings predate the viewport-sized renderer.

## About fluid

The canvas follows the visible viewport and device pixel ratio up to 3840×2160, rotated in portrait. The shader crops the pool and resolves its edge in screen pixels. The simulation still uses Blood’s 224×104 density field. The output dimensions describe the rendering buffer.

Every 30 frames, four or more intervals over 20 ms lower resolution and particle count one step. The levels are 100%, 75% and 50% on each axis. Five consecutive windows with at most one slow interval each restore one step. The bps panel reports actual page frame intervals, including stalls. Expand it for the current drawing size.

On a GTX 1070, two five-second 4K pointer samples averaged 51.3 and 50.2 FPS, with 33.4 ms p95 intervals. Both scaled down to 1920×1080. At 1440×900 the samples averaged 56.6 and 52.8 FPS. See the [before and after check](postmortem/2026-12-28-fluid.md).

## Repeat

Start the preview, use the Playwright setup in [smoke tests](smoke-tests.md), set the actual port and alternate origins. The script outputs one JSON record per navigation.

```sh
live=https://kevin-mok.com/
local=http://127.0.0.1:3006/
node tests/benchmark.mjs "$live" "$local" "$live" "$local" "$live" "$local"
```

Each sample starts a new browser context with caching disabled. Count CDP encoded transfer lengths up to 1.4 seconds after load. Observe layout shifts until the first interaction. Sample 90 consecutive animation frame intervals. For each interaction type, dispatch 12 synthetic events and time through the next animation frame with the expected DOM change. Tab moves through windows. Local tests alternate the About and Portfolio links, then filter for Fondly and clear (the original runs used the former quota dashboard). These timings include rendering opportunities but exclude human input and physical display latency.

## Screenshots

| Width | Existing site | boutme |
|---|---|---|
| 1440px | Kept local for privacy | [After](../assets/boutme.png) |
| 390px | [Before, first viewport](../assets/portfolio-phone.png) | [After, full stack](../assets/boutme-phone.png) |

The live site was captured before implementation. The portfolio images show the later public build. Measurements refer to the original benchmark build. The local phone capture uses reduced motion. Chrome emulation and a successful tailnet HTTP probe do not establish performance on a physical phone.
