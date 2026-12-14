#!/bin/sh
# Copies the built site from the work folder and adds review-only headers.
set -e
W=/c/dev/hamakom-work
rm -rf dist && cp -r $W/dist dist
cp $W/content.json netlify/functions/content.json
node -e "
const fs=require('fs');
const list=[...fs.readdirSync('dist/uploads').map(f=>'/uploads/'+f),...fs.readdirSync('dist/media').map(f=>'/media/'+f)];
fs.writeFileSync('netlify/functions/static-media.json',JSON.stringify(list));
let h=fs.readFileSync('dist/index.html','utf8');
if(!h.includes('name=\"robots\"')) h=h.replace('<head>','<head>\n    <meta name=\"robots\" content=\"noindex, nofollow\" />');
fs.writeFileSync('dist/index.html',h);"
printf 'User-agent: *\nDisallow: /\n' > dist/robots.txt
cat > dist/_headers <<'H'
/*
  X-Robots-Tag: noindex, nofollow
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Content-Security-Policy: default-src 'self'; img-src 'self' data: blob: https:; media-src 'self' blob: https:; style-src 'self' 'unsafe-inline'; font-src 'self' data:; object-src 'none'; base-uri 'self'; frame-ancestors 'self'

/uploads/*
  Cache-Control: public, max-age=31536000, immutable
H
echo prepared
