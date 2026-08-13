/* =============================================================================
   make-web-images.js  —  a one-off utility, not part of the website
   -----------------------------------------------------------------------------
   Turns the trimmed phone mockups into the two files the site actually serves:
   a WebP (small, modern browsers) and a PNG (the fallback). Both keep their
   transparent background.

   WHY IT WORKS THIS WAY: this machine has no image tooling installed — no
   Python, no ImageMagick, no cwebp. But every Chromium browser has a very good
   WebP and PNG encoder built in. So this script starts a tiny local server,
   opens a page that does the encoding in the browser, and catches the finished
   files as they are posted back.

   It listens on 127.0.0.1 only, so nothing is exposed to the network, and it
   only ever writes the four filenames listed below.

   HOW TO RUN IT
     node tools/make-web-images.js
   then open http://127.0.0.1:8099 in a browser. It converts, saves, and tells
   you the file sizes. Press Ctrl+C when it says it is done.
   ============================================================================= */

const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const PORT = 8099;
const QUALITY = 0.82;

/* The only files this is allowed to write. Anything else is refused. */
const ALLOWED = [
  'bappas-blessing-phone.webp',
  'bappas-blessing-phone.png',
  'ganesh-utsav-phone.webp',
  'ganesh-utsav-phone.png'
];

const NAMES = ['bappas-blessing-phone', 'ganesh-utsav-phone'];

const PAGE = `<!doctype html><meta charset="utf-8"><title>Converting…</title>
<style>body{font:14px/1.7 system-ui;padding:28px;background:#FDFBF5;color:#4A4341}
pre{background:#fff;border:1px solid #eee;padding:14px;border-radius:8px}</style>
<h3>Encoding phone mockups…</h3><pre id="log">working…</pre>
<script>
const NAMES = ${JSON.stringify(NAMES)};
const Q = ${QUALITY};
const log = [];
function say(s){ log.push(s); document.getElementById('log').textContent = log.join('\\n'); }

function load(src){
  return new Promise((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = () => rej(new Error('could not load ' + src));
    i.src = src;
  });
}
function blobOf(canvas, type, q){
  return new Promise(res => canvas.toBlob(res, type, q));
}

(async () => {
  for (const name of NAMES) {
    const img = await load('/src/' + name + '.png');
    const c = document.createElement('canvas');
    c.width = img.naturalWidth; c.height = img.naturalHeight;
    /* No background fill — the transparency has to survive. */
    c.getContext('2d').drawImage(img, 0, 0);

    for (const [ext, type, q] of [['webp','image/webp',Q], ['png','image/png',undefined]]) {
      const blob = await blobOf(c, type, q);
      if (!blob || blob.type !== type) { say(name + '.' + ext + ' — this browser cannot encode ' + type); continue; }
      const buf = await blob.arrayBuffer();
      const r = await fetch('/save/' + name + '.' + ext, { method:'POST', body: buf });
      say(name + '.' + ext + '  ' + (await r.text()));
    }
  }
  say('');
  say('DONE — you can close this and stop the script.');
})().catch(e => say('FAILED: ' + e.message));
</script>`;

http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);

  if (url === '/' || url === '/index.html') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(PAGE);
    return;
  }

  /* The trimmed source images, served from the same origin as the page so the
     canvas is not tainted and can be read back. */
  if (url.startsWith('/src/')) {
    const file = path.join(ROOT, 'tools', 'trimmed', path.basename(url));
    fs.readFile(file, (err, data) => {
      if (err) { res.writeHead(404).end('not found'); return; }
      res.writeHead(200, { 'Content-Type': 'image/png' }).end(data);
    });
    return;
  }

  if (req.method === 'POST' && url.startsWith('/save/')) {
    const name = path.basename(url);
    if (ALLOWED.indexOf(name) === -1) {
      res.writeHead(403).end('refused: ' + name + ' is not on the allowed list');
      return;
    }
    const chunks = [];
    req.on('data', c => chunks.push(c));
    req.on('end', () => {
      const buf = Buffer.concat(chunks);
      const dest = path.join(ROOT, 'assets', 'templates', name);
      fs.writeFileSync(dest, buf);
      const msg = (buf.length / 1024).toFixed(1) + ' KB  ->  assets/templates/' + name;
      console.log('  ' + name.padEnd(30) + (buf.length / 1024).toFixed(1) + ' KB');
      res.writeHead(200, { 'Content-Type': 'text/plain' }).end(msg);
    });
    return;
  }

  res.writeHead(404).end('not found');
}).listen(PORT, '127.0.0.1', () => {
  console.log('Converter ready at http://127.0.0.1:' + PORT + ' — open it in a browser.');
});
