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
  features.js               builds the Why EverInvites cards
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

Adding a template means editing **one file** — `js/data/site-config.js`. Nothing
else. Not the HTML, not the CSS, not the JavaScript.

Near the bottom of that file is the `templates:` list. Copy one of the existing
blocks, paste it below the last one, and change the details:

```js
{
  id:           'marigold',
  name:         'Marigold',
  occasion:     'Wedding',
  thumbnail:    'assets/templates/marigold.jpg',
  thumbnailAlt: 'Marigold digital invitation template',
  previewUrl:   'https://demo.everinvites.com/marigold',
  isAvailable:  true
}
```

Put the screenshot in `assets/templates/`, save, refresh. A new card appears,
styled and working, in the same order as the list.

Notice there is no "buy" address to fill in. The **Buy now** button opens a
WhatsApp chat with the message already written out — that is built for you from
your number, so a new template needs nothing extra.

**Watch the commas.** Every block except the last one needs a comma after its
closing `}`. If the cards vanish, a missing or extra comma is almost always why —
undo your change and try again.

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

## 7. The "Why EverInvites" cards

The seven cards live in the `features` block of `js/data/site-config.js` — the
heading, the line beneath it, and each card's title and words.

Each card's `icon` is the short name of a drawing in `js/icons.js`. To change a
picture, change that one word; the wording stays untouched.

**The last card goes full width automatically, but only when it needs to.** The
cards sit in two columns, so an odd number always leaves the last one alone with
a gap beside it — when that happens it widens to fill the row and turns
sideways. Add an eighth feature and the count becomes even, the rows fill neatly
four-by-two, and no card is widened at all. Nothing to remember either way.

---

## 8. The questions and answers

The twelve questions live in the `faq` block of `js/data/site-config.js`. Each
one is a `q` (the question) and an `a` (the answer).

To add a thirteenth, copy one of the blocks and change the words. It appears on
the page **and** in the hidden summary Google reads — the two are built from the
same list, so they can never end up saying different things.

The **Chat on WhatsApp** button at the bottom uses the same one number as every
Buy now button. Its message is `whatsapp.askMessage`, just above the questions in
the same file.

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
- **Do not add a `robots.txt` that blocks `assets/`.** There is no
  `robots.txt` in this project at the moment, which is exactly right —
  everything is crawlable. If one is ever added, the favicon folder has to
  stay reachable or the icon is invisible to Google again.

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
