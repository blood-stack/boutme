# Chrome visibility probe stopped before switching tabs

The first visibility probe reached an active WebGL2 canvas. Opening a second page raised `Please use browser.newContext()` at Playwright's BrowserContext.newPage. This left real tab suspension unverified. There was no production effect.

The convenience browser.newPage call creates a context that belongs to a single page. The probe tried to reuse it. A lookup for `Please use browser.newContext Playwright` returned guidance about CSP and browser caches. Neither applies because Chrome already rendered the test page. No registered fix matched. Use an explicit context for the two pages and check what the browser reports before claiming suspension.

An explicit context fixed the second-page error. Both pages still reported visible, even in headed Chrome. The installed Playwright 1.64.1 Chromium adapter enables focus emulation on each main frame by default. The visibility test now launches Chrome with a fresh temporary profile inside Xvfb and connects with `noDefaults: true`. It uses that isolated default context for both tabs, then closes the browser and removes the profile.

Resolved on 2026-12-28. With PLAYWRIGHT_FROM set as in the README, `xvfb-run -a node tests/visibility.mjs http://127.0.0.1:3006/` exited 0 on Chrome 159. The observed states were visible/active, hidden/paused, then visible/active. Keep the visibility assertions when upgrading the harness. This checks tab switching, without simulating phone operating system suspension.
