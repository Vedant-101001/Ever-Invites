# EverInvites — Marketing Website

The official EverInvites website. Plain HTML, CSS and JavaScript — no frameworks,
no build step, nothing to install.

**Built so far:** the sticky navbar, the hero, the "coming soon" ticker, and the
template cards. Everything below that is an empty placeholder waiting to be
filled in.

---

## 1. How to run it

**The simple way:** double-click `index.html`. It opens in your browser and works.

**The slightly better way:** if you have Python installed, open a terminal in this
folder and run:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000` in your browser. This behaves a bit more like
the real live website. Either way works — there is nothing to compile.

**To put it online:** drag this whole folder onto
[Netlify Drop](https://app.netlify.com/drop), or connect it to Vercel or
GitHub Pages. No settings to configure.

---

---

## 1b. ⚠ After you edit a CSS or JS file: bump `?v=`

Hostinger caches these files hard. A visitor who already has the old ones keeps
using them for days — the new HTML arrives, the stylesheet and scripts it needs
do not, and the page renders wrong in a way that is very hard to work out.

In `index.html` every stylesheet and script address ends with `?v=3`:

```
<link rel="stylesheet" href="css/05-hero.css?v=3">
<script defer src="js/nav.js?v=3"></script>
```

**Whenever you change anything in `css/` or `js/`, change every one of those to
`?v=4`** — then `?v=5` the time after that. The number means nothing; it only
has to be different from last time. Editing just the one file you changed is not
enough to remember reliably, so change them all.

**This does not apply to the favicons.** Leave those addresses exactly as they
are: Google remembers where it found your icon, and a new address starts that
clock over.

## 2. Where everything lives

```
index.html                  the page itself
css/
  01-tokens.css             ← EVERY colour, size and speed. Start here.
  02-reset.css              browser defaults, tidied up
  03-layout.css             page width, spacing, the eyebrow label, reveals
  04-nav.css                the navbar and the slide-in menu
  05-hero.css               the first screen
  06-buttons.css            both buttons, used by every section
  07-marquee.css            the coming-soon ticker
  08-templates.css          the template cards
  09-process.css            the How It Works steps
  10-features.css           the Why EverInvites cards
  11-faq.css                the questions and answers
  12-footer.css             the footer
  99-responsive.css         what changes on smaller/bigger screens
js/
  data/site-config.js       ← ALL the words, links and templates. Edit this one.
  icons.js                  every picture on the site, defined once
  nav.js                    makes the navbar and menu work
  templates.js              builds the ticker and the template cards
  process.js                builds the How It Works steps and draws its line
  faq.js                    builds the questions, and the summary Google reads
  footer.js                 builds the footer and runs the subscribe form
  animations.js             fades things in as you scroll
assets/
  logo/                     put the two logo PNGs here
  favicon/                  put the browser-tab icon here
  templates/                put the template screenshots here
```

**The two files you will actually edit are marked with an arrow.**
Everything else you can leave alone.

---

## 3. How to change the words or the links

Open `js/data/site-config.js`. Change the text between the quote marks. Save.
Refresh the browser. That's it.

For example, to change the button label, find this line:

```js
ctaLabel: 'Choose template',
```

and change it to:

```js
ctaLabel: 'Browse designs',
```

The same file holds the brand name, the tagline, the hero paragraph, the three
links in the top bar, the six links in the menu, and the three social links.

**Rules to avoid breaking it:**
- Only change what is inside the `'single quotes'`.
- Leave every comma and every quote mark exactly where it is.
- If something goes wrong, undo your change and save again.

---

## 4. How to change a colour

Open `css/01-tokens.css`. Every colour on the site is listed near the top with a
plain-English note beside it. Change the six-character code and the whole site
updates — you never have to hunt through other files.

For example, to make the brand orange slightly redder, find:

```css
--orange: #F26A21;   /* primary brand orange */
```

and change `#F26A21` to your new colour.

The same file also controls text sizes, spacing, corner roundness and how fast
animations run. **No colour or font size is written down anywhere else in the
project**, so this file is always the single place to look.

Two colours worth knowing about:

| Token | What it does |
|---|---|
| `--cream` | The page background. Deliberately a warm off-white, never pure white. |
| `--orange` | The brand accent. Used on the hero wordmark, the button, and hover lines only. |

---

## 5. How to add a template

**This changed.** Templates used to be a list in `js/data/site-config.js`, and
the cards were drawn by JavaScript when the page opened. They are now written
out in `index.html` instead, so **adding a template means editing the HTML.**

Why the change: a card that only exists after JavaScript has run is invisible to
anything that does not run JavaScript — and WhatsApp, Facebook and most other
link-preview services never do. Neither does anyone whose connection drops the
script. The names and the prices were there for you and missing for them.

### What to do

1. Open `index.html` and find the comment that says **THE TEMPLATE CARDS**.
2. Copy one whole `<article class="template"> … </article>` block, from the
   opening tag to the closing one, and paste it after the last one.
3. Change these, and nothing else:

| What | Where in the block |
|---|---|
| The name | `<h3 class="card__title">` — it also appears twice in the `aria-label`s at the bottom, and once in `data-wa-template` |
| The old price | `<s class="card__price-was">` |
| The price now | `<span class="card__price-now">` |
| The offer line | the `<span>` inside `<p class="card__offer">` |
| The two picture files | `srcset` on the `<source>`, and `src` on the `<img>` |
| The picture description | `alt` on the `<img>` |
| The preview address | the `href` on **both** the phone link and the Preview button |
| Its turn in the sequence | `data-reveal-delay` — 0, then 120, then 240, and so on |

4. Put the pictures in `assets/templates/`. Save, refresh.

**The name has to match in all four places.** The heading is what people read;
the two `aria-label`s are what a screen reader announces; and `data-wa-template`
is what puts the template's name into the WhatsApp message. Miss one and the
card still looks right but says the wrong thing.

**If the pictures are a different size** from the existing ones, change `width`
and `height` on the `<img>` to match. Those numbers stop the page jumping about
as the pictures arrive.

### The Buy now button

There is still no "buy" address to fill in. The button opens a WhatsApp chat
with the message already written out.

The address is written into the HTML **and** rebuilt from `site-config.js` when
the page loads. Two copies, on purpose: the written-out one means the button
still works if the JavaScript never arrives, and the rebuilt one means
`whatsapp.number` is still the one place you change your number.

**If you change your number,** change it in `js/data/site-config.js` as before —
that is what everyone with working JavaScript will use. Then search `index.html`
for `wa.me` and update those addresses too, so the fallback is not left pointing
at the old number.

### What still lives in `js/data/site-config.js`

Everything that is a *contact detail* rather than *words on the page*:

- `whatsapp.number` and the two message templates
- the five `social` addresses and your email
- `subscribe.endpoint`

Those appear in several places at once, so they stay in one file. The wording of
the site now lives in `index.html`, where you can see it.

### Going live — your WhatsApp number

**To go live, put your WhatsApp Business number in `whatsapp.number` in
`js/data/site-config.js`.**

Digits only, with the country code, no `+` and no spaces — for an Indian number
that is `91` followed by the ten digits, e.g. `'919876543210'`.

Until you do, every **Buy now** button and the WhatsApp icon in the menu are
deliberately dead: clicking does nothing, and each is drawn with a dashed orange
outline so a missing number is impossible to overlook. The outlines disappear on
their own the moment a real number is in place.

**To change the message customers send you,** edit `whatsapp.buyMessage` in the
same place. Leave `{{template}}` where it is — that gets swapped for whichever
template they tapped.

### Going live — the `#TODO` preview links

Each template's `previewUrl` still starts with `#TODO`. Replace it with the live
demo address and its dashed outline disappears too.

### Screenshot sizes

Both shapes work — the card adapts to whichever you give it:

| Your screenshot | Export at | What happens |
|---|---|---|
| Landscape | **1600 × 1000px** JPG | Fills the card's picture area edge to edge, anchored to the top |
| Portrait (phone) | **800 × 1400px** JPG | Shown complete and centred, with cream margins either side, so nothing is cut off |

Aim for under 250KB each (JPG quality around 80) so the page stays fast.

If a screenshot is missing, the card shows a tidy cream panel with an orange star
and the template name — never a broken image. While you are waiting on artwork
you can set `thumbnail: ''` to use that placeholder deliberately and keep the
browser's error log clean.

---

## 6. The "How It Works" steps

The three numbered steps live in the `process` block of
`js/data/site-config.js` — the eyebrow, the heading, the line underneath it,
each step's title and words, and the button at the bottom.

**The numbers 1, 2, 3 are not written down anywhere.** They come from the order
of the list. If you add a fourth step, it numbers itself 4, gets its own circle,
and the connecting line grows to reach it — with nothing else to change.

---

## 7. The "Why EverInvites" notebook

**This changed twice, so ignore anything you remember.** These six rows are no
longer cards in a grid, and they are no longer in `js/data/site-config.js`. They
are written out in `index.html`, on the sheet of notebook paper.

They moved out of the config for the same reason the templates did: a row that
only exists after JavaScript has run is invisible to link previews, to search
crawlers on their first pass, and to anyone whose connection dropped the script.
The notebook was a blank sheet of paper to all of them.

### To change the words

Open `index.html`, find the comment that says **THE SIX ROWS**, and edit the
`<h3 class="note__title">` or the `<p class="note__body">` you want. That is all.

### To add a row

Copy one whole `<li class="note"> … </li>` block, paste it before the closing
`</ul>`, and change the drawing and the words.

Nothing else needs touching. The spiral binding is a repeating background
pattern in `css/10-features.css`, not a counted-out set of rings, so the page
simply gets taller and the rings keep their spacing. There is no grid to
rebalance and no odd-number special case any more — the rows are a single
column down the page.

**Leave `data-reveal` on the new `<li>`, and do not add `data-reveal-delay`.**
The delay is what makes things arrive in a queue, and these six are not a
sequence — they are six separate things that happen to be true, so each fades up
the moment it is scrolled to.

### The drawings

Each row's picture is inline SVG, sitting in `<span class="note__icon">`. It is
`aria-hidden` on purpose: the title next to it says the same thing, and a screen
reader that read both would announce every row twice.

`js/icons.js` still holds the original set — `envelope-check`, `calendar-range`,
`door-ajar`, `tag-rupee`, `phone-chat`, `language-toggle` and others. To use a
different one, copy its `<svg>` out of that file and paste it in place of the
one you are replacing. The icons used to be looked up from there by name, and
that lookup is exactly what needed JavaScript.

---

## 8. The questions and answers

**This changed, and this one needs care.** The twelve questions are no longer in
`js/data/site-config.js`. They are written out in `index.html` — **twice**, and
you have to keep both copies saying the same thing.

### The two copies

| Where | What it is |
|---|---|
| The FAQ section, marked **THE TWELVE QUESTIONS** | What visitors read |
| A `<script type="application/ld+json">` block in `<head>` | What Google reads |

They used to be built from one list by `js/faq.js`, which meant they could not
possibly disagree. Now that the rows are written out — so that crawlers and
anyone with failed JavaScript can actually see them — that safety net is gone.

> ⚠ **If you change a question or an answer, change it in both places, word for
> word.** Google treats structured data that disagrees with the visible page as
> a reason to distrust the page, and can withdraw the rich result over it. This
> is the one place in this project where the same words are typed twice, and it
> is worth being careful about.

### To add a thirteenth question

1. In the FAQ section, copy one whole `<div class="faq__item"> … </div>` block
   and paste it before the closing `</div>` of the list.
2. Change **all four** occurrences of the number: `faq-question-13` twice and
   `faq-answer-13` twice. Those ids are what tie a question to its answer for
   screen readers — get them wrong and the accordion still looks fine but reads
   wrongly aloud.
3. Leave `aria-expanded="false"` as it is. Every row starts closed.
4. Add the same question and answer to the JSON-LD block in `<head>`, at the
   end of the list, copying the shape of the entries already there.

### The Chat on WhatsApp button

Still uses the same one number as every Buy now button, and its message is
`whatsapp.askMessage` in `js/data/site-config.js`.

The address is written into the HTML as well, so the button works with no
JavaScript at all — before, it was a dead link with no icon until the scripts
ran. As with the Buy now buttons: **if you change your number, change it in
`site-config.js` and search `index.html` for `wa.me` too.**

---

## 9. The footer and the mailing list

### Your social accounts

The five addresses live in the `social` block of `js/data/site-config.js`.
WhatsApp isn't there — it's built from the one `whatsapp.number` at the top of
the same file. Anything still saying `TODO` is drawn with a dashed orange
outline and refuses to be clicked, so you can see at a glance which accounts
aren't wired up yet.

The **menu and the footer read from the same list**, so an address is only ever
written down once.

### Connecting the subscribe form

There's no server behind this site, so the form hands each address to an outside
form service. Sign up with one — Formspree, Brevo and MailerLite all work — make
a form, and paste the address it gives you into `subscribe.endpoint`.

Until you do, the Subscribe button carries the dashed outline and sends nothing.

> **Never paste an API key, token or password into any file in this folder.**
> Everything here can be read by anyone who opens the page — that's just how
> websites work. Only ever paste a plain form address. If a service asks you for
> a secret key instead, it's the wrong service for a site like this one; tell me
> and I'll suggest another.

### What you promised subscribers — please read before your first campaign

The line under the form says you'll email **when there's a new template**. That's
the agreement people are signing up to, so:

- **Only email about new templates.** Not offers, not reminders, not anything
  else — that's not what they agreed to.
- **Put a working unsubscribe link in every single email.** Every provider
  requires it, and India's DPDP Act does too.
- **Never buy or import a list of addresses** you didn't collect here.

This isn't just paperwork. Providers watch complaint rates and close accounts
over them, and you'd lose the list along with the account.

---

## 10. The "coming soon" ticker

The scrolling strip between the hero and the templates.

**To change what it lists:** edit the `comingSoon` list in
`js/data/site-config.js`. Add, remove or reorder the occasions — the ticker
rebuilds itself.

**To change how fast it scrolls:** open `css/01-tokens.css` and find
`--marquee-duration: 42s`. A **bigger** number is **slower**. There is a second,
shorter value for phones near the bottom of `css/99-responsive.css`, because the
loop is physically shorter on a narrow screen and would otherwise crawl.

**To remove it completely:** open `index.html`, find the line that says
`REMOVABLE: delete this entire section...`, and delete the whole
`<section id="coming-soon">` block below it. Nothing else depends on it.

---

## 10c. ⚠ The Reviews link has nowhere to go yet

**The Reviews link is live in the nav but the section is empty — add content to
`#reviews` before launch, or remove the link from `site-config.js`.**

There is a real `<section id="reviews">` on the page, immediately after the
questions and answers, so the link is not broken and does not throw anyone back
to the top. But it is empty and has no height, so **clicking Reviews scrolls to
roughly where reviews will go and appears to do nothing.**

Two ways to fix it, whichever suits:

- **Add the reviews.** Put the content inside `<section id="reviews">` in
  `index.html`. The link then works with nothing else to change.
- **Take the link down for now.** Open `js/data/site-config.js` and delete
  this line **from both `topNav` and `menuNav`** — Reviews sits in the top
  bar on desktop and in the hamburger menu everywhere, and the two lists are
  separate:

  ```js
  { label: 'Reviews',   href: '#reviews' },
  ```

  You can put it back the day the reviews are ready.

---

## 11. Things still to drop in

### The logo (currently a placeholder)

The site is running on a temporary hand-drawn orange "E" mark so nothing looks
broken. To swap in the real one:

1. Save your artwork as **transparent PNGs**:
   - `assets/logo/everinvites-mark.png` — the ribbon mark on its own, exported
     **84px tall** (three times the 28px it displays at, so it stays crisp on
     phone and retina screens)
   - `assets/logo/everinvites-lockup.png` — the full logo with the words,
     about **900px wide** (not used yet, but will be needed later)
2. Open `index.html` and find the comment that says
   `TEMPORARY LOGO PLACEHOLDER`. The exact line to paste in is written out
   there for you. **The footer has a copy of the same placeholder mark** —
   search for `footer__mark` and swap that one too.

### The browser-tab icon — done, with one thing worth knowing

The real icon is in and wired up. `assets/favicon/` holds five PNGs, all cut
from the same source artwork by `tools/make-favicons.ps1`:

| File | Size | What it is for |
|---|---|---|
| `favicon-32.png`  | 32x32   | the browser tab |
| `favicon-48.png`  | 48x48   | Google search results |
| `favicon-96.png`  | 96x96   | Google search results (the main one) |
| `favicon-144.png` | 144x144 | Google search results, high-density screens |
| `favicon-180.png` | 180x180 | the iOS home-screen icon |

**Why there are three sizes just for Google.** Google will only use a favicon
that is square *and a multiple of 48px*. A browser has no such rule, which is
why the tab icon looked right from day one while search showed nothing. The
32px file on its own could never have appeared in a search result, no matter
how long anyone waited.

**Google's search-result favicon updates only when Google re-crawls the
homepage — expect days to weeks after indexing, not immediately.**

There is nothing to do about that and no change to the site that speeds it
up. Requesting indexing for the homepage in Google Search Console is the only
nudge available, and it is a nudge, not a switch.

Two things to leave alone, because Google remembers them:

- **Do not move or rename the files.** Google remembers the address it found
  the icon at. A new path means it starts over.
- **Do not let `robots.txt` block `assets/`.** There is one now, at the top of
  the project, and it currently blocks nothing — `Allow: /` and no `Disallow`
  lines at all. Keep it that way, or at least keep `assets/favicon/` reachable:
  a favicon Googlebot cannot fetch is a favicon that never appears in a result.

If the artwork ever changes, replace the source image in `assets/favicon/`
and re-run:

```
.	oolsmake-favicons.ps1
```

### Everything marked `TODO:`

Search the project for `TODO:` to find everything still waiting on you:

| Where | What is needed |
|---|---|
| `site-config.js` | Your WhatsApp Business number in `whatsapp.number` — used by every Buy now button, the FAQ button, the menu and the footer |
| `site-config.js` | Your five `social` addresses — Facebook, Instagram, YouTube, Pinterest, email |
| `site-config.js` | Your form service address in `subscribe.endpoint`, to switch the mailing list on |
| `site-config.js` | Both templates' demo links (the two `#TODO` preview addresses) |
| `assets/templates/` | The two template screenshots |
| `index.html` | The real website address and a sharing preview image, for when someone pastes a link into WhatsApp |

---

## 12. A few notes on how it was built

*You don't need this to use the site — it's here for whoever works on it next.*

- **Two navbar states.** At the top of the page the bar is transparent and shows
  three inline links. Once the hero scrolls past, those links fade away and only
  the logo and menu button remain. This is driven by an invisible 1px marker at
  the bottom of the hero, watched by `IntersectionObserver` — not by listening to
  every scroll movement, which would be slower.
- **The one showy moment.** A single band of light sweeps across the "Ever
  Invites" wordmark once, 400ms after the page loads, and then stops for good.
  Everything else on the page is deliberately quiet.
- **Reusable scroll reveals.** For every future section, put `data-reveal` on any
  element and it will fade up when scrolled into view. Add
  `data-reveal-delay="120"` to stagger a group. See the notes at the top of
  `js/animations.js`.
- **How the ticker loops.** The list of occasions is printed twice, side by side.
  The strip slides left by exactly half its own width and snaps back — and
  because the second half is identical to the first, the snap is invisible. No
  JavaScript is involved in the scrolling.
- **Reduced motion.** If a visitor's device asks for less animation, all motion
  switches off. Nothing on the page needs an animation in order to be readable.
  The ticker in particular stops being a ticker: the items re-lay themselves as a
  still, centred, wrapped list rather than freezing halfway through a scroll.
- **Two buttons, defined once.** `06-buttons.css` holds the orange gradient pill
  and the outlined pill. The hero and the template cards use the same two.
  Changing them there changes them everywhere.
- **Keyboard and screen readers.** Every link and button can be reached by
  pressing Tab and shows a clear orange outline. While the menu is open, the
  keyboard is kept inside it and `Esc` closes it.
