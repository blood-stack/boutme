# Project catalog

The explorer ships a reviewed list and five screenshots. To change it, review the public project, edit the catalog and its allowlist, then check visibility and demo evidence before building.

## Review a project

1. Check the public README, implementation and demo. Exclude forks, private or administrative repositories. Keep project descriptions free of personal data.
2. Update `web/catalog.js` and the exact repository list in `tests/catalog.test.mjs`. The slug must match the repository name. Use a desktop route, an upstream screenshot or an interactive example based on public behavior.
3. For screenshots, store the original image in `web/projects/<slug>.<extension>`. Set `image` to the upstream path on the default branch, describe the screenshot in `alt` and add it to the copy list in `scripts/build`.
4. Run `node --test tests/catalog.test.mjs` locally. With Node 22 and authenticated GitHub CLI, run `node scripts/verify-projects.mjs` before release. Add `--plain` for ASCII. A nonzero exit means the repository identity, visibility, fork status or screenshot needs review, or the service is unavailable. Resolve it before publishing.

The verifier runs separately from the static site. The browser never reads GitHub metadata. Visibility can change after review, so rerun the verifier before publishing an older build.

## Browse

Open `#portfolio`, choose a category or press / to search. Arrow keys move through matches. Enter opens a result. Escape clears a query or returns from a detail. Copy a detail URL to share it. Search and category choices stay in memory.

The Bloodstack collection links to the complete organization. Bitty, Beam and BPS open portfolio demonstrations. Banger, Bond, BSSH, Fondly and quotarev show public screenshots. The other six entries use interactive, synthetic examples to illustrate the documented behavior without running a shell or connecting any accounts.
