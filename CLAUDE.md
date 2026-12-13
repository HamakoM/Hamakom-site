# Hamakom project handoff

Hamakom (״המקום״) is an Israeli nonprofit site for mental health support abroad. The site and visual editor are in Hebrew with RTL layout. Keep the supplied copy, Plinko Fs typography, arch logo, brand colors, and animated hero unless the owner requests changes.

## Start locally

Use Node.js 24.22 or newer and npm. Open this extracted folder in Claude Code. Install dependencies and run the tests and build from the project root.

```sh
npm ci
npm test
npm run build
```

Start the local server with `npm start`. On a private development machine, `ALLOW_SETUP=1 npm start` lets you create your own administrator password on the first visit to `http://localhost:3000/admin`. For a hosted instance, configure `ADMIN_PASSWORD` as an environment secret before first launch and leave `ALLOW_SETUP` disabled. The homepage is at `http://localhost:3000/`.

The starter content is imported from `content.json` the first time a database is created. The archive preserves the current published content, the media library, uploaded assets, and the source for both deployments. The administrator password, active sessions, signing key, and form submissions belong to the existing environment. Each installation creates its own database and credentials. If you need the original site’s earlier content versions, see `handoff/revisions.json`.

## Code and content

| Path | Purpose |
| --- | --- |
| `content.json` | The latest site configuration as published from the admin panel |
| `src/Admin.jsx`, `src/admin.css` | Visual editor, responsive previews, widgets, draft and publish |
| `src/Site.jsx`, `src/site.css`, `src/sections.css`, `src/makom.css` | Website components, layout, brand styling, animation |
| `src/model.js` | Component defaults and starter templates |
| `server.js` | Express routes, authentication, SQLite persistence, uploads and backups |
| `publish.js` | Sync from an authenticated admin publication to the existing Sites deployment |
| `public/media`, `public/uploads` | Brand assets, Plinko font, images and source hero video |
| `sites/elementis-il-review` | Source for the public Sites build, including the Worker and public client |
| `handoff/live-content.json` | Snapshot of the content returned by the public deployment, with its delivery URLs |

The original visual reference was Elementis. The current identity and content are Hamakom’s. The website editor is built in React with an Elementor-style workflow. The donation calculator and contact form are configured for demonstration. Preserve this setting until the owner supplies production integrations and explicitly approves activation.

The active hero video is `public/uploads/4f308a19b2b1bcd19e428e53e1d65a27.mp4`. The public deployment uses a smaller copy of the same video. The menu and page content use the Hamakom pages in `content.json`. The original copy brief is available at the owner’s Google Doc.

- [Copy brief](https://docs.google.com/document/d/1JliH4mksfrscSkMk0-wYrUMk4Lpmem3p3qYMKrb0s3k/edit)
- [Public share link](https://elementis-il-review.yuvalw1991.chatgpt.site/)
- [Existing owner-only admin](https://37f96afcff3881918cbec8462d1c5f74--3000--preview.chatgpt.site/admin)

## Deployment and publication

For a single-server deployment, host the Express app with a persistent writable `DATA_DIR`. Build with `npm run build`. In that setup, the public site and the admin live on the same origin, and publishing updates SQLite and the public `/api/site` response immediately. The same-origin public page checks for new content while it is open. Keep the data directory, uploaded media, and credentials private and back them up together.

The existing two-service deployment uses the Cloud instance for the private admin and ChatGPT Sites for the shared link. The Cloud deployment has a signing key at `data/publish.pem`. The public Worker only has the matching public verification key. On Publish, the server uploads referenced media as needed and sends the content to the Worker. The Worker verifies the signature and checks the revision before writing to its R2 bucket. The server checks the published revision before reporting success. The public client revalidates every four seconds while visible and on return to the tab. Content changes do not require rebuilding the frontend.

To build the Sites source, run `npm --prefix sites/elementis-il-review run build` from the root after `npm ci`. The resulting `dist/server/index.js` and `dist/client` are the deployable Worker and static assets. A fresh two-service deployment requires a new hosting project, persistent media storage with the `BUCKET` binding, a new signing key pair, and the new host in `publish.js`. The project ID in the included hosting manifest identifies the current Sites deployment. Retaining the same public URL requires access through its current owner. Install FFmpeg on the admin host to optimize uploaded video when using the two-service setup.

For future changes, begin with the existing site content and code. Verify both desktop and mobile, preserve edits already made in the admin, and test draft, publish and public refresh separately.
