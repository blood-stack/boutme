# Verify the local build and embedded game

Three checks caught problems before release. The local compiler needed explicit selection, the game controls overlapped on phones and the Bloodstack repository had moved.

## Local preview

The Blood launcher rejected the workspace pin 0.0.25 because its minimum automatic pin was 0.0.26. The lookup for “Blood minimum allowed checkout pin” hit a pre-existing duplicate hash in the shared incident ledger. No matching permanent fix appeared in the references. The pinned compiler was installed. `BLOOD_TOOLCHAIN=0.0.25 pnpm dev` built the site and returned HTTP 200 over the tailnet. Keep the override local to this trusted checkout.

## Browser

Autoplay showed the opening impact and reported 1 FPS under software rendering. A frame stability probe and Chrome reload timed out. The game now starts on demand and unloads on navigation. Chrome passed the reload and navigation checks.

On a 390px touch viewport, Fire intercepted a tap on Sound. Bullet’s fixed control offsets exceeded the 188px frame height. The small player now scales a 668×376 game into a 334×188 panel. Playwright’s frame-relative tap reported the transformed control outside the viewport. A tap at its rendered screen coordinates changed Sound from off to on, as did a desktop mouse click. Physical phone performance remains unmeasured.

## Catalog

The verifier rejected the former bloodstack-site path. GitHub identified the canonical repository as blood-stack/bloodstack, public and not a fork. The catalog and allowlist now use that name.
