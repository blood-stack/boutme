# Publish the homepage through Vercel

Serve the portfolio at the site root and reserve /_boutme/ for its files. Keep the existing Nginx host, TLS, Next.js server and every other route. Avoid forwarding site cookies and authorization to the static host. Roll back by restoring the original Nginx configuration and reloading after a syntax check.

- [x] Verify DNS, server configuration, GitHub repository, project ownership and current production behavior.
- [x] Validate a Vercel build from the Git tree. Keep the compiled core synchronized with Blood source and preserve the local build.
- [x] Confirm production readiness and routing, then check the homepage, assets, résumé downloads, blog and projects over HTTPS.
- [x] Verify native Git linkage separately from CLI release status.

The first isolation test failed at km.svg. The Vercel build now prefixes static paths, including module-relative image URLs. A compiled copy of the application core is checked against the source list and the binary digest. No private build environment is uploaded. The public GitHub repository had no Vercel App installation at setup. See the [connection report](../docs/postmortem/2026-12-28-vercel-connection.md).
The remote build lacked diff. Reproduced with a restricted PATH, replaced diff with a Bash comparison and reran the same check successfully.

The first successful production deployment was 66bb797. The Nginx configuration passed validation and reloaded. The original configuration was backed up with a guarded rollback script. Homepage HTML, both WASM modules, the entry script and a project image matched the build. Chrome opened 14 project details. All 13 résumé PDFs passed, and the blog and project archive returned 200. A subsequent fluid update on main requires a fresh release. The organization installed the Vercel GitHub App. The project now points to blood-stack/boutme on main. Push f92fbf6 triggered a READY production build for the same SHA. The public Wasm matched the release.
