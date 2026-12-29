# Verify the portfolio

Build the site, run Chrome against the server’s printed address and test the external destinations separately. Check the mobile layout, keyboard navigation and saved appearance before sharing a preview.

## Automated checks

Use Google Chrome Stable, Node 22, Xvfb and the Playwright and axe-core packages. Set PW_PROJECT to a directory with both packages installed. Run the [build and Blood checks](../README.md#verify), start the preview, then use the actual port in a second Bash session.

```sh
export PLAYWRIGHT_FROM="${PW_PROJECT:?Set PW_PROJECT first}/package.json"
url=http://127.0.0.1:3006/
node tests/chrome.mjs "$url"
node tests/fluid-fps.mjs "$url"
node tests/sizing.mjs "$url"
node tests/explorer.mjs "$url"
xvfb-run -a node tests/visibility.mjs "$url"
node scripts/social-preview.mjs --no-build
node scripts/verify-projects.mjs
node tests/links.mjs
```

The fluid check verifies native allocation at 1440×900 and 3840×2160, then reports five seconds of pointer motion at each size. Check the GPU name, frame intervals, bps samples and active buffer sizes together. The card check screenshots `dist/` itself, waits for a steady frame rate and refuses anything but 1280 × 640 under 1 MB. The verifier and link check need network access. The verifier uses authenticated GitHub CLI metadata and compares the five screenshot files with the reviewed upstream images. The link check selects every résumé variant, fetches each resulting download and checks HTTP status, PDF header and end marker without retaining the PDFs. The Chrome suite writes local captures under `output/playwright/`. The visibility test uses a disposable Chrome profile and leaves the personal profile alone.

## Manual checks

| Action | Expected |
|---|---|
| Open both printed URLs. Visit the phone URL from a connected tailnet device. | Each displays the same desktop. At 1024px the six windows tile. At 1023px they stack. The photo and résumé link remain visible with scripts disabled. |
| Move and drag the pointer, then tap and scroll on mobile. Set opacity to zero and reset. | The fluid reacts without consuming native scrolling. At zero, rendering stops. Reset restores 55%. |
| Toggle the three Beam effects and change transparency. Reload and reset Beam. | Corners, shadows and inactive background change independently. Text remains opaque. Reload restores the choices. Reset returns to 22% transparency without changing fluid. |
| Press Tab, Shift+Tab, h, j, k, l and Enter. Maximize the main window and press Escape. | Focus follows the active outline. Enter reaches controls. Escape restores the other tiles. |
| Select Play Bullet on About. On a phone, try Sound and Fire. Switch to Portfolio and back. | The game runs in the lower-left 16:9 frame. Controls stay separate. The poster returns after navigation. |
| Use /, search for Fondly, then ArrowDown and Enter. Reload, go back and switch categories. Try a nonsense term. | Matching rows open by keyboard, links survive reload and empty searches explain the result. Escape clears the search. |
| Split the Bloodstack preview, open the collection and follow all project rows. | Six lead projects appear. Details include public sources and usable demos or screenshots. |
| In Bitty add terminals to the limit, resize, select a stacked tab and close terminals. | Rectangles halve alternately. Overflow tabs share a pane. The selected sample is visible and the last terminal stays open. |
| Expand bps, watch the values, then press Escape. Switch tabs and return. | The heartbeat trace and timing values update, including a downward spike when the page stalls, and active buffer dimensions appear. Escape restores focus. Hidden rendering stops and resumes on return. |
| Enable reduced motion, then disable WebGL2 and reload. | Reduced motion holds one frame. With WebGL2 unavailable the background is static and the portfolio remains usable. |
| Open the résumé selector, choose variants, download, then check Blog, Project archive, email and Upwork. | Résumés remain on the existing site. Links reach their original destinations. External profiles may require a signed-in interactive browser. |
| Upload `assets/social-preview.png` in GitHub Settings, then paste the repository link into a chat app. | The preview shows the wordmark, `boutme.` and a current desktop shot with Bullet, at 1280 × 640. |

## Production routing

| Action | Expected |
|---|---|
| Load the homepage and open the Bond project from its share URL. | The six windows appear and the project image loads from /_boutme/projects/. |
| Read the homepage head and fetch its declared share image. | `og:image` and `twitter:image` name `https://kevin-mok.com/_boutme/social-preview.png`, which returns 200 as a 1280 × 640 PNG. |
| Check /resume, /blog, /projects and a PDF download. | The original application still serves those routes. |
| Inspect the Vercel production deployment. | The branch is main and the deployed revision matches the reviewed GitHub commit. A CLI deployment alone does not verify the Git integration. |
