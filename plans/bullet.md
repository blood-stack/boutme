# Feature Bullet and Bloodstack

Use the game served by Bloodstack in the lower left of About. Keep a single direct Bloodstack promotion and preserve search for the remaining catalog.

- [x] Check the featured list, removed entries and 16:9 frame before implementation.
- [x] Replace the cards and remove both projects from search and the release.
- [x] Verify desktop and phone layouts, game controls and static builds.

The game requires network access and WebGL2. Keep the Bloodstack link independent of the frame. Revert this change to restore the previous cards.

Chrome showed the opening impact on page load and the game reported 1 FPS under software rendering. Revise the embed to start in place on demand using Bullet’s valley screenshot. Unload it when leaving About.

The Chrome desktop, accessibility, touch and explorer checks passed. Sizing passed at eight desktop sizes and 390px. The game accepted a mouse click and an emulated touch. The local build and Vercel isolation test passed. Verify the pushed revision and homepage after the automatic deployment.
