# Publish the documentation

From the repository root run `npm run docs:build` and `npm run docs:test` after `npm ci`. The static output is in `dist/merchant-tools-docs/public`. The generator reads [the home page](home.md), the repository README and the guides listed in [build.mjs](build.mjs). Register new pages in the navigation groups there. Keep heading links stable. Search uses the local section index. No search account or API is required.

Deploy **only the generated directory** as a separate static site at the origin root. For Vercel run `cd dist/merchant-tools-docs`, then `vercel link` to your dedicated documentation project and `vercel --prod`. Check the linked project before publishing. The generator writes a static hosting configuration with network requests disabled. Other hosts should apply equivalent headers. Never include merchant secrets or a production API in this project.

For forks, update the repository and public site URLs in the builder and Markdown. The demos include the existing catalogue images, shared tax logic, example event generator and simulated dashboard. The demo build replaces the owner wallet module. Keep checks for network isolation in [test-demos.mjs](test-demos.mjs).

Publish only public/ and vercel.json from the generated directory. After the alias switches, run `node site/check-live.mjs` from the exact clean commit used for the build. It compares all deployed pages and assets by SHA-256, including the video, then exercises the byte-matched demos locally without a wallet.
