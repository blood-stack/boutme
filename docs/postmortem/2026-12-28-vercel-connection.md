# Vercel repository connection

Vercel CLI 59.1.3 created and linked the project but failed to connect the public blood-stack/boutme repository. The project API returned a null Git link. No production traffic had moved. Check GitHub App access, team eligibility and deployment options before changing the proxy.

The lookup for “vercel git connect github organization project” returned ext-vercel-authentication. This case differs. The authenticated team can create and inspect projects, but the GitHub organization lists zero installed apps. The installed helper also referenced a missing file, so the lookup used the canonical tracked knowledge. Request the Vercel GitHub App for this repository alone. Verify a native Git deployment independently of CLI publication.

The first CLI build of ed2c3f7 failed after downloading 46 files. The local build passed. No Nginx changes had been made. Review the remote build log and compare its inputs to the release manifest.

The “vercel build missing files” lookup returned ext-vercel-generated-backend-packaging. The build log instead reported that diff was unavailable. A minimal PATH reproduced the failure despite matching digests. Compare the checksum manifest using Bash built-ins. The same reduced PATH and production layout test now pass. Keep the build independent of extra system utilities.

Vercel reported Ready for 66bb797. The live project explorer and 13 PDFs passed after routing the root and static assets. A subsequent main update to fdcece7 introduced a new renderer readout. The updated Chrome assertion correctly detected the older deployed UI. The organization still reported zero GitHub Apps, so the CLI release did not follow the push. Deploy the current revision, compare the served bytes and repeat the assertion. Native automatic deployment remains pending repository access.

After GitHub App installation, Vercel linked boutme to blood-stack/boutme on main.
Push f92fbf6 triggered a READY production build for the same SHA. The public
homepage loaded and /_boutme/boutme.wasm matched the release file.
