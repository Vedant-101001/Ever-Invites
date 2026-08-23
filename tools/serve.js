/* ==========================================================================
   SERVE.JS  —  view the site on a real web server
   --------------------------------------------------------------------------
   You do not need this to work on the site. Double-clicking index.html opens
   it perfectly well.

   It is here for the two jobs opening the file directly cannot do:

     - viewing the site on your PHONE, over the same Wi-Fi. Run this, then
       visit http://<your-laptop-ip>:8080 on the phone.
     - anything that needs a real web address rather than a file path.

   Run it from the project folder with:

       node tools/serve.js .

   and stop it with Ctrl+C. Add a port on the end to use a different one.

   Note: the README suggests `python -m http.server` for this. That does NOT
   work on this machine — the `python` on the PATH is the Microsoft Store
   placeholder, not a real install. This needs only Node, which is installed.

   Nothing on the website refers to this file. It is a convenience, not a
   dependency, and deleting it breaks nothing.
   ========================================================================== */
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(process.argv[2] || ".");
const PORT = Number(process.argv[3] || 8080);

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

http.createServer((req, res) => {
  let rel = decodeURIComponent(req.url.split('?')[0]);
  if (rel === '/') rel = '/index.html';
  const file = path.join(ROOT, rel);
  if (!file.startsWith(ROOT)) { res.writeHead(403).end('forbidden'); return; }
  fs.readFile(file, (err, buf) => {
    if (err) { console.log('404 ' + rel); res.writeHead(404).end('not found'); return; }
    res.writeHead(200, {
      'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-store'
    });
    res.end(buf);
  });
}).listen(PORT, () => console.log('serving ' + ROOT + ' on http://localhost:' + PORT));
