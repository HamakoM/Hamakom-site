# Netlify review deployment (14.12.2026)

Review copy of Hamakom with the editor: https://hamakom-review.netlify.app (site) and /admin (editor).
Netlify project: hamakom-review (id 546f6665-2c1c-4f58-92dc-6457583dfb14). The older ChatGPT links were not changed.

- netlify/functions/api.mjs: same API as server.js, with Netlify Blobs instead of SQLite (stores "hamakom" and "hamakom-uploads").
- netlify/functions/uploads.mjs: serves files uploaded from the editor.
- prepare.sh: copies the built site, adds noindex, robots.txt, security headers, the starter content and the media list.
- Admin password: Netlify environment variable ADMIN_PASSWORD (functions scope). A copy is kept only in %USERPROFILE%\.secrets\. Never in this folder.
- Limits: uploads up to about 6 MB per file (function body limit); "download source" is not available on this host.
- Deploy (work folder C:\dev\hamakom-netlify, outside the vault): build in the work copy, `sh prepare.sh`, then
  `netlify deploy --prod --dir dist --functions netlify/functions --site 546f6665-2c1c-4f58-92dc-6457583dfb14 --no-build`.
- Form and donation stay demo-only.
