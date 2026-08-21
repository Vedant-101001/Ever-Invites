# EverInvites — Session Notes

A handover record of how this site was built, what has actually been verified,
what is still outstanding, and the decisions made along the way — including the
ones worth questioning if you are picking this up cold.

Written in plain English. You do not need a coding background to read it.

---

## 1. What this is

A marketing website for EverInvites, a digital invitation studio. Plain HTML,
CSS and vanilla JavaScript. **No frameworks, no build step, no dependencies.**
It runs by opening `index.html`, and deploys to any static host by dragging the
folder onto it.

The guiding principle throughout: **all content lives in one file**,
`js/data/site-config.js`. Adding a template, changing a price, editing a
question, swapping a social link — every one of those is an edit to that single
file. The HTML, CSS and JavaScript never need touching.

---

## 2. The page, section by section

| # | Section | What it does |
|---|---------|--------------|
| 1 | Navbar + hero | Sticky glass bar with a slide-in menu. The hero wordmark gets one slow "ribbon light" sweep on load — fired once, never repeated |
| 2 | Coming-soon ticker | Endless horizontal scroll of upcoming occasions. Pauses on hover |
| 2 | Template previews | Each template shown on a phone mockup, with name, price, offer line and two buttons |
| 3 | How It Works | Three numbered steps; a vertical line draws itself downward as you scroll and lights each circle as it reaches it |
| 4 | Why EverInvites | Seven feature cards with hand-drawn icons, the seventh spanning the full row |
| 5 | FAQ | Twelve-row accordion, one open at a time, plus invisible structured data so Google can show the questions in search results |
| — | Footer | Brand, six social icons, mailing-list form, bottom bar |

### File layout

```
index.html
css/    01-tokens · 02-reset · 03-layout · 04-nav · 05-hero · 06-buttons
        07-marquee · 08-templates · 09-process · 10-features · 11-faq
        12-footer · 99-responsive
js/     safety · data/site-config · icons · nav · templates · process
        features · faq · footer · animations
tools/  one-off image utilities, not part of the site
assets/ favicon · logo · templates · originals
```

Two files matter more than the rest:

- **`js/data/site-config.js`** — every word, link, price and template.
- **`css/01-tokens.css`** — every colour, size, spacing step and animation speed.
  No other stylesheet contains a raw hex code.

---

## 3. Confirmed working

Everything below was checked by measuring the live page, not by assuming.

**Structure and content**

- All sections render from the config. Adding one object to `templates`,
  `features.items`, `faq.items` or `process.steps` adds a card, row or step and
  nothing else needs editing — tested by actually adding a third template, an
  eighth feature, a fourth step and a thirteenth question, then removing them.
- The FAQ's structured data is generated from the same list as the visible
  questions, so the two can never drift apart. Verified as valid JSON with all
  twelve entries matching the page exactly.

**Layout**

- Zero horizontal scroll at 360, 390, 480, 720, 768, 860, 900, 1280 and 1920px.
- Template grid: two templates give two columns, three give three, four wrap to
  3 + 1 rather than squeezing thinner.
- Feature grid: the seventh card spans the full row and switches to a horizontal
  layout; an eighth would make a clean 4x2 with no spanning card.

**Behaviour**

- Menu opens, and closes on the close button, the backdrop, `Esc` and any link.
  Body scroll locks, focus is trapped inside and returns to the hamburger.
- Navbar switches state exactly when the hero's bottom edge passes behind it.
- FAQ opens one row at a time; clicking an open row closes it; all start closed.
- Closed FAQ answers are genuinely hidden from screen readers, not merely
  collapsed — the keyboard cannot land inside one.
- Subscribe form handles empty, invalid, sending, success, error and
  not-configured states. The honeypot catches bots without sending anything.

**Accessibility**

- Body text contrast 9.35:1, headings 18.17:1, muted text 5.35:1.
- Every interactive element is keyboard reachable with a visible orange ring.
- Phone mockups are clickable but deliberately skipped by the keyboard, since
  the Preview button beneath goes to the same place.

**Links**

- WhatsApp number `918369415211` drives every Buy now button, the FAQ chat
  button, the menu icon and the footer icon — all from one setting.
- Instagram, YouTube, Pinterest and Facebook open in new tabs with
  `rel="noopener noreferrer"`. Email is a `mailto:` in the same tab.

---

## 4. Still pending

| What | Where | Effect right now |
|------|-------|------------------|
| Live demo links | `templates[].previewUrl` (x2) | Preview buttons are dashed-orange and click-blocked |
| Mailing list | `subscribe.endpoint` | Subscribe button dashed, sends nothing, logs one clear warning |
| Sharing preview | `index.html` — `og:image`, `og:url` | Pasting a link into WhatsApp shows no picture yet |

Anything still set to `TODO` is deliberately dead: blocked from opening and drawn
with a dashed orange outline, so unfinished settings are visible on the page
rather than silently broken.

---

## 5. Open questions and things I am not certain about

The items worth resolving before calling the site finished.

### 5.1 The Buy now button fails a contrast check

White text on the orange gradient measures **3.06:1**. For 16px semibold text the
accessibility standard wants 4.5:1. Everything else on the site passes
comfortably; this one button does not.

Left unchanged, because it is the brand gradient on the most visible element —
a design decision, not a technical one. Three options:

1. Darken `--orange-deep` to about `#C74A1B` — reaches 4.74:1, barely
   perceptible as a colour change.
2. Make the label 19px, which counts as "large text" where the bar drops to 3:1.
3. Leave it. Legible for most people; would fail a formal audit.

### 5.2 Facebook: live or pending?

The instructions said Facebook should stay `TODO` because there is no page yet,
but the block supplied to paste in contained a real URL. The URL was used, so
**Facebook is currently live**, pointing at `facebook.com/share/1DAU6kQCik/`.
One line to switch back to `'TODO'` if that was wrong.

### 5.3 The PNG fallback is heavy

The phone mockups are served as WebP (**165 KB for both**) with a PNG fallback
(**2.7 MB for both**). Because of how `<picture>` works, only browsers too old
for WebP — roughly 3% — ever download the PNG. So this costs almost no real
visitor anything, but it does put 2.7 MB into the repository, and it grows again
each time the mockups are re-exported.

If that becomes annoying, serve a smaller PNG fallback (say 400px wide). Browsers
that old are very unlikely to be on high-resolution screens anyway.

### 5.4 What was never verified by eye

Worth knowing, because it shapes how much to trust the rest:

- **The preview browser stopped rendering** for long stretches, returning blank
  frames. Large parts of Sections 3, 4 and 5 were verified by measuring the page
  programmatically — geometry, computed styles, class state, text comparison —
  rather than by looking at them. Solid evidence for correctness and layout, but
  not the same as seeing it.
- **Animation smoothness was never observed.** The preview ran at roughly 0.2
  frames per second, so the How It Works line drawing itself, the FAQ rows
  sliding open and the card reveals were confirmed by their maths and end states,
  not by watching them move. Scroll through these in a normal browser.
- **Reduced motion could not be switched on.** Verified by applying the same
  rules manually and by reading the code, not by toggling the real setting.
- **The subscribe form's success and error paths used a fake network call**,
  since no form service is connected yet. Once one is, send a real test
  subscription.

### 5.5 The favicon turns to mush at 32px

The 180px version is crisp. At 32px the thin white gaps between the ribbon's
folds smear together, so it reads as an orange shape rather than a folded ribbon.
Normal for an intricate logo. Sharpening it needs a simplified 32px mark — a
bolder silhouette, or just the sparkle on its own.

---

## 6. Decisions made, and why

### 6.1 A copy of the whole conversation was sitting in the project folder

While preparing the GitHub push, the folder was found to contain
`Building EverInvites website with clean design - Claude.html` plus a matching
`_files` folder — **about 4.3 MB of the 5.6 MB total**, and a complete saved copy
of the build conversation.

**Decision: excluded from git** via `.gitignore`, with a comment explaining why.

Reasoning: it is not project source, and pushing it to a *public* repository
would publish the entire conversation permanently — git keeps history even if the
file is deleted later. Excluding is reversible; publishing is not. Delete the
first two lines of `.gitignore` if it should be public after all.

### 6.2 Every drawing is defined exactly once

Icons started out scattered — the WhatsApp glyph existed separately in the menu
and again for the FAQ button, and the sparkle existed in two files. All of them
now live in `js/icons.js` and everything reads from there. Confirmed by searching
the whole project for duplicate path data; there is none.

One knock-on effect: the Instagram gradient needs a unique name per copy, so the
icon carries a placeholder that is filled in per location.

### 6.3 One colour was changed from the original spec

`--ink-muted` was specified as `#8A817C`, which measures 3.68:1 and fails the
4.5:1 floor. Darkened to `#6F6763` (5.34:1). The original lighter tone survives as
`--ink-faint`, used only for the decorative scroll chevron, which carries no
information.

### 6.4 Shared card styling was extracted

Template and feature cards had to look identical, so the shared appearance —
surface, border, corners, shadow, hover lift — was moved into `03-layout.css`
under `.card`. Verified afterwards that every visual property still matched.

When the template cards later became free-standing phones, the outer element was
renamed from `.card` to `.template` so it stops inheriting that panel, while the
text and buttons underneath kept their original class names.

### 6.5 Safety nets were added after one typo blanked the whole site

A stray paste into `site-config.js` — URLs placed *in front of* the setting names
rather than inside the quotes — stopped the whole file loading and blanked every
section at once.

Two things now prevent a repeat:

- **`js/safety.js`** wraps each section in its own net. If the FAQ breaks, the
  footer still appears, and the console names which part failed in plain words.
- **A settings check on every load** flags a phone number with a space in it, a
  web address missing its `https://`, or anything still set to `TODO`. Warnings
  only — never blocking.

`site-config.js` also carries a warning at the top: edit it in a plain-text
editor, never in Word or a chat app, because those replace straight quote marks
with curly ones and break the file silently.

### 6.6 Tooling had to be improvised

This machine has **no Python** (the `python` on the PATH is the Microsoft Store
placeholder), no ImageMagick, and no WebP encoder.

- Image trimming was done in PowerShell via `System.Drawing`, which reads alpha
  channels natively — `tools/trim-phone-mockups.ps1`.
- WebP conversion was done by the browser's own encoder, driven by a temporary
  localhost-only script — `tools/make-web-images.js`.

Both are one-off utilities. Neither is referenced by the site.

### 6.7 Feature 7 was corrected before it shipped

The original draft described a language toggle "in the navigation menu" of this
site. That was wrong — this site has no language toggle; the EN/Marathi switch
lives inside the Ganesh Chaturthi invitation templates. The copy now describes
the invitation, and **no toggle was added to this site**.

Its icon is two overlapping speech bubbles: deliberately not a globe, which means
"international" rather than "your own language", and with no letters inside,
which would favour one script and turn to mush at small sizes.

### 6.8 Phone mockups were re-exported at higher resolution

The first mockups came through a background-removal service that caps free output
at about 0.25 megapixels, leaving the phone only 235px wide — narrower than the
300px it displays at, so it looked soft. They were re-exported at **692 x 1324**,
which is comfortably sharp on a high-resolution phone.

Two things had to follow that change: the WebP versions were regenerated (they had
been deleted), and the hard-coded pixel dimensions in `js/templates.js` and
`css/01-tokens.css` were updated from 251x480 to 692x1324. Those numbers reserve
the right space on the page while the picture loads — if they are ever stale, the
layout jumps as images arrive.

**If the mockups are re-exported again, both of those must be updated too.**

### 6.9 Known duplication left in place

The heading "mask reveal" effect is written out separately in `09-process.css` and
`10-features.css` — about twelve lines repeated. Merging them means editing an
already-approved section, so it was left alone. Worth folding into one shared
class at the next redesign.

---

## 7. Running it

**Just open `index.html`.** Nothing to install or compile.

To view it on a phone on the same Wi-Fi, run a local static server from the
project folder and visit `http://<your-laptop-ip>:8080`.

Note that the README's `python -m http.server` suggestion **does not work on this
machine** — there is no real Python installed. Use Node instead.

**If the page ever goes blank after editing the config**, there is a typo. Run:

```
node --check js/data/site-config.js
```

It names the exact line. The browser console says the same thing in plainer words.

---

## 8. Suggested next steps

1. Decide the Buy now contrast question (5.1) and the Facebook one (5.2).
2. Fill in the two Preview links and a mailing-list address.
3. Scroll the whole site slowly in a real browser — the animations are the one
   thing never actually watched.
4. Add an `og:image` so shared links show a picture.
5. Consider a simplified 32px favicon.
