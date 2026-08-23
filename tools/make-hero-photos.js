/* =============================================================================
   make-hero-photos.js  —  a one-off utility, not part of the website
   -----------------------------------------------------------------------------
   Turns the two hero photographs into the set of files the page actually
   serves: a WebP and a JPEG at each of several widths, so a phone downloads a
   phone-sized picture and a large monitor downloads a large one.

   WHY IT WORKS THIS WAY: this machine has no image tooling installed — no
   Python, no ImageMagick, no cwebp. But every Chromium browser has a good WebP
   and JPEG encoder built in. So this starts a tiny local server, opens a page
   that does the resizing and encoding in the browser, and catches the finished
   files as they are posted back. It listens on 127.0.0.1 only.

   QUALITY IS DELIBERATELY HIGH HERE. These are the first thing anyone sees, and
   the photograph is the whole impression. WebP is encoded at 0.90 and JPEG at
   0.88, both well above what you would use for an ordinary content image.

   NOTHING IS EVER SCALED UP. A width larger than the source is skipped and
   reported, because enlarging a photograph cannot add detail it never had — it
   only makes a bigger file that looks exactly as soft.

   HOW TO RUN IT
     node tools/make-hero-photos.js
   then open http://127.0.0.1:8098 in a browser. It converts, saves, and prints
   the size of every file. Press Ctrl+C when it says it is done.
   ============================================================================= */

const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const PORT = 8098;
const OUT_DIR = 'assets/hero';

const WEBP_QUALITY = 0.90;
const JPEG_QUALITY = 0.88;

/* The two crops. `widths` are what we WANT; anything wider than the source is
   skipped by the page rather than invented. */
const JOBS = [
  {
    name: 'hero-landscape',
    src: 'assets/Landscape.jpeg',
    widths: [800, 1200, 1600, 2400]
  },
  {
    name: 'hero-portrait',
    src: 'assets/Potrait.jpeg',      // yes, spelled this way in the folder
    widths: [600, 827]
  }
];

const PAGE = `<!doctype html><meta charset="utf-8"><title>Encoding hero photos…</title>
<style>body{font:14px/1.7 system-ui;padding:28px;background:#FDFBF5;color:#4A4341}
pre{background:#fff;border:1px solid #eee;padding:14px;border-radius:8px;white-space:pre-wrap}</style>
<h3>Encoding hero photographs…</h3><pre id="log">working…</pre>
<script>
const JOBS = ${JSON.stringify(JOBS)};
const WQ = ${WEBP_QUALITY}, JQ = ${JPEG_QUALITY};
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
  for (const job of JOBS) {
    const img = await load('/src/' + encodeURIComponent(job.src));
    say(job.name + '  — source ' + img.naturalWidth + ' x ' + img.naturalHeight);

    for (const w of job.widths) {
      if (w > img.naturalWidth) {
        say('   ' + w + 'w  SKIPPED — wider than the source, would only be an upscale');
        continue;
      }
      const h = Math.round(img.naturalHeight * (w / img.naturalWidth));
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const x = c.getContext('2d');
      x.imageSmoothingEnabled = true;
      x.imageSmoothingQuality = 'high';
      /* JPEG has no transparency, so paint the paper colour underneath rather
         than letting a stray transparent pixel come out black. */
      x.fillStyle = '#FDFBF5';
      x.fillRect(0, 0, w, h);
      x.drawImage(img, 0, 0, w, h);

      for (const [ext, type, q] of [['webp','image/webp',WQ], ['jpg','image/jpeg',JQ]]) {
        const blob = await blobOf(c, type, q);
        if (!blob || blob.type !== type) { say('   ' + w + 'w ' + ext + ' — this browser cannot encode ' + type); continue; }
        const buf = await blob.arrayBuffer();
        const file = job.name + '-' + w + '.' + ext;
        const r = await fetch('/save/' + file, { method:'POST', body: buf });
        say('   ' + (w + 'w ' + ext).padEnd(12) + (await r.text()));
      }
    }
    say('');
  }
  say('DONE — you can close this and stop the script.');
})().catch(e => say('FAILED: ' + e.message));
</script>`;

/* Only these names may be written. A width larger than its source never
   reaches here, because the page skips it. */
const ALLOWED = new Set();
JOBS.forEach(j => j.widths.forEach(w => {
  ALLOWED.add(j.name + '-' + w + '.webp');
  ALLOWED.add(j.name + '-' + w + '.jpg');
}));

const SOURCES = new Set(JOBS.map(j => j.src));

http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);

  if (url === '/' || url === '/index.html') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(PAGE);
    return;
  }

  /* The originals, served from the same origin as the page so the canvas is
     not tainted and can be read back. */
  if (url.startsWith('/src/')) {
    const rel = url.slice('/src/'.length);
    if (!SOURCES.has(rel)) { res.writeHead(403).end('refused'); return; }
    fs.readFile(path.join(ROOT, rel), (err, data) => {
      if (err) { res.writeHead(404).end('not found'); return; }
      res.writeHead(200, { 'Content-Type': 'image/jpeg' }).end(data);
    });
    return;
  }

  if (req.method === 'POST' && url.startsWith('/save/')) {
    const name = path.basename(url);
    if (!ALLOWED.has(name)) {
      res.writeHead(403).end('refused: ' + name + ' is not on the allowed list');
      return;
    }
    const chunks = [];
    req.on('data', c => chunks.push(c));
    req.on('end', () => {
      const buf = Buffer.concat(chunks);
      const dir = path.join(ROOT, OUT_DIR);
      if (!fs.existsSync(dir)) { fs.mkdirSync(dir, { recursive: true }); }
      fs.writeFileSync(path.join(dir, name), buf);
      const kb = (buf.length / 1024).toFixed(1) + ' KB';
      console.log('  ' + name.padEnd(26) + kb);
      res.writeHead(200, { 'Content-Type': 'text/plain' }).end(kb + '  ->  ' + OUT_DIR + '/' + name);
    });
    return;
  }

  res.writeHead(404).end('not found');
}).listen(PORT, '127.0.0.1', () => {
  console.log('Hero photo encoder ready at http://127.0.0.1:' + PORT);
});
