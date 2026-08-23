/* ==========================================================================
   TEMPLATES.JS  —  builds Section 2 from the config file
   --------------------------------------------------------------------------
   This file puts two things on the page, both read from
   js/data/site-config.js:

     1. the scrolling "coming soon" ticker
     2. the template cards

   THE IMPORTANT BIT
   The cards are built by looping over the `templates` list in the config.
   One entry in that list = one card. To add a template you add an entry
   there and nothing else — this file already knows how to draw it.
   ========================================================================== */

(function () {
  'use strict';

  if (typeof SITE_CONFIG === 'undefined') {
    console.warn('site-config.js did not load — check the script tags in index.html');
    return;
  }

  var cfg = SITE_CONFIG;

  /* The real pixel size of the trimmed phone pictures. Both mockups measured
     identically, which is expected — they are the same phone frame. Used for
     the img width/height attributes, so the browser reserves exactly the
     right space before the picture arrives and nothing jumps. */
  var PHONE_W = 692;
  var PHONE_H = 1324;

  /* ======================================================================
     THE SPARKLE
     The four-pointed star from the logo mark. Used between ticker items and
     on the placeholder shown when a template has no screenshot yet.
     Drawn with curved sides so the points taper, rather than being a plus
     sign with straight edges.
     ====================================================================== */
  function starSVG(className) {
    /* One definition, in js/icons.js — this just tags it with the class the
       stylesheet needs for whichever size it is being drawn at. */
    return iconSVG('star').replace('<svg ', '<svg class="' + className + '" ');
  }

  function $(selector) {
    return document.querySelector(selector);
  }

  function setText(selector, value) {
    var el = $(selector);
    if (el && typeof value === 'string') {
      el.textContent = value;
    }
  }

  /* A web address that has not been filled in yet */
  function isPending(url) {
    return typeof url === 'string' && url.indexOf('#TODO') === 0;
  }

  /* Has the real WhatsApp number been filled in yet? */
  function whatsappReady() {
    return !!(cfg.whatsapp && cfg.whatsapp.number && cfg.whatsapp.number !== 'TODO');
  }

  /* Builds the "Buy now" address for one template.

     Tapping the button opens a WhatsApp chat with the message already
     written out, so the customer only has to press send. The template's
     name is dropped into the message where {{template}} appears.

     encodeURIComponent is essential here: the message contains spaces and
     an apostrophe, and the link would break without it. */
  function buildWhatsAppUrl(templateName) {
    var message = cfg.whatsapp.buyMessage.replace('{{template}}', templateName);
    return 'https://wa.me/' + cfg.whatsapp.number + '?text=' + encodeURIComponent(message);
  }


  /* ======================================================================
     PART 1 — THE COMING-SOON TICKER
     The list of items is built twice. The first copy is what everyone
     reads; the second is an identical spare that lets the scroll loop
     around without a visible gap. The spare is hidden from screen readers
     so the occasions are not announced twice.
     ====================================================================== */

  function buildTickerSet(isSpare) {
    var set = document.createElement('div');
    set.className = 'marquee__set' + (isSpare ? ' marquee__set--duplicate' : '');

    if (isSpare) {
      set.setAttribute('aria-hidden', 'true');
    }

    cfg.comingSoon.items.forEach(function (text) {
      var item = document.createElement('span');
      item.className = 'marquee__item';
      item.innerHTML = starSVG('marquee__star');

      var label = document.createElement('span');
      label.textContent = text;
      item.appendChild(label);

      set.appendChild(item);
    });

    return set;
  }

  function renderTicker() {
    var track = $('[data-marquee-track]');
    if (!track || !cfg.comingSoon || !cfg.comingSoon.items) { return; }

    setText('[data-coming-soon-label]', cfg.comingSoon.label);

    track.innerHTML = '';
    track.appendChild(buildTickerSet(false));   // the real one
    track.appendChild(buildTickerSet(true));    // the spare, for the loop
  }


  /* ======================================================================
     PART 2 — THE TEMPLATE CARDS
     ====================================================================== */

  /* The tidy panel shown when a template has no picture yet, or the picture
     file cannot be found. A visitor should never see a broken image icon.
     It is shaped like the phone it stands in for, so nothing on the page
     shifts when one card falls back to it. */
  function buildPlaceholder(name) {
    var box = document.createElement('div');
    box.className = 'card__placeholder';
    box.innerHTML = starSVG('card__placeholder-star');

    var caption = document.createElement('span');
    caption.className = 'card__placeholder-name';
    caption.textContent = name;
    box.appendChild(caption);

    return box;
  }

  /* The phone at the top of a card.

     The picture IS the phone — it was cropped to its own edges, so there is
     no frame to fit it into and nothing to crop. It simply sits on the page
     with a soft shadow under it, and the shadow follows the phone's real
     outline rather than a rectangle, because the background is transparent.

     Wrapped in the same link as the Preview button below, because people tap
     the picture instinctively. That link is hidden from the keyboard and from
     screen readers on purpose: it goes to exactly the same place as the
     Preview button, and tabbing through the same destination twice is a
     nuisance rather than a help. */
  function buildPhone(template) {
    var frame = document.createElement('div');
    frame.className = 'card__phone';

    if (!template.phoneImage) {
      frame.appendChild(buildPlaceholder(template.name));
      return frame;
    }

    var link = document.createElement('a');
    link.className = 'card__phone-link';
    link.href = template.previewUrl || '#';
    link.setAttribute('aria-hidden', 'true');
    link.setAttribute('tabindex', '-1');
    if (!isPending(template.previewUrl)) {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    } else {
      link.addEventListener('click', function (event) { event.preventDefault(); });
    }

    /* <picture> lets a modern browser take the small WebP and everything
       else fall back to the PNG, from one tag. */
    var picture = document.createElement('picture');

    if (template.phoneImageWebp) {
      var source = document.createElement('source');
      source.srcset = template.phoneImageWebp;
      source.type = 'image/webp';
      picture.appendChild(source);
    }

    var img = document.createElement('img');
    img.className = 'card__phone-img';
    img.src = template.phoneImage;
    img.alt = template.phoneImageAlt || template.name;
    img.loading = 'lazy';
    img.decoding = 'async';
    /* The real pixel size of the trimmed picture, so the browser reserves
       exactly the right space and the page does not jump as it arrives. */
    img.width = PHONE_W;
    img.height = PHONE_H;

    /* File missing or unreadable — swap in the placeholder instead */
    img.addEventListener('error', function () {
      frame.innerHTML = '';
      frame.appendChild(buildPlaceholder(template.name));
    });

    picture.appendChild(img);
    link.appendChild(picture);
    frame.appendChild(link);
    return frame;
  }

  /* The price, sitting at the right-hand end of the name's row.

     A crossed-out number read aloud is just two figures with no relationship
     between them, so each one gets a hidden word in front of it. A screen
     reader says "Was two thousand rupees, Now one thousand rupees"; on
     screen those two words are invisible.

     If there is no old price in the config, only the current one is drawn
     and there is nothing to cross out. */
  function buildPrice(template) {
    var wrap = document.createElement('div');
    wrap.className = 'card__price';

    if (template.priceOriginal) {
      var wasLabel = document.createElement('span');
      wasLabel.className = 'u-sr-only';
      wasLabel.textContent = 'Was ';
      wrap.appendChild(wasLabel);

      /* <s> so the old price is struck through in meaning, not just in
         appearance — it reads as "no longer applies" either way. */
      var was = document.createElement('s');
      was.className = 'card__price-was';
      was.textContent = template.priceOriginal;
      wrap.appendChild(was);

      var nowLabel = document.createElement('span');
      nowLabel.className = 'u-sr-only';
      nowLabel.textContent = ' Now ';
      wrap.appendChild(nowLabel);
    }

    var now = document.createElement('span');
    now.className = 'card__price-now';
    now.textContent = template.price;
    wrap.appendChild(now);

    return wrap;
  }

  /* The little orange line under the name — a sparkle and the offer. */
  function buildOffer(template) {
    var line = document.createElement('p');
    line.className = 'card__offer';
    line.innerHTML = iconSVG('star');

    var words = document.createElement('span');
    words.textContent = template.offerLabel;
    line.appendChild(words);

    return line;
  }

  /* One button. Both buttons on a card are made by this, they just get a
     different style class. `pending` marks a button whose destination has
     not been set up yet. */
  function buildAction(styleClass, label, url, ariaLabel, pending) {
    var link = document.createElement('a');
    link.className = 'btn ' + styleClass;
    link.href = url;
    link.textContent = label;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.setAttribute('aria-label', ariaLabel);

    /* Address not filled in yet: block the click so the page cannot jump,
       and mark it visibly with the dashed orange outline. */
    if (pending) {
      link.classList.add('link--pending');
      link.setAttribute('aria-disabled', 'true');
      link.addEventListener('click', function (event) {
        event.preventDefault();
      });
    }

    return link;
  }

  /* Builds one complete card: picture, name, two buttons. */
  function buildCard(template, index) {
    /* TWO ELEMENTS, DOING TWO SEPARATE JOBS.

       The outer <article> is the grid cell, and it is what scroll-reveals:
       it fades and rises once as it comes into view.

       The panel inside it is the column of content — the phone, the divider
       and the words. It is a plain element with no look of its own; it exists
       to take the grid cell's full height so that two templates side by side
       finish level and their buttons land on the same line.

       There is no `card` class on it any more. This section used to draw a
       white card here; it does not, and the phone now stands directly on the
       section's background. */
    var card = document.createElement('article');
    card.className = 'template';

    /* Hands the template to the shared scroll-reveal system in animations.js.
       The delay makes the second one arrive just after the first. */
    card.setAttribute('data-reveal', '');
    card.setAttribute('data-reveal-delay', String(index * 120));

    var panel = document.createElement('div');
    panel.className = 'template__panel';
    card.appendChild(panel);

    panel.appendChild(buildPhone(template));

    /* The name, price, offer line and buttons, stacked under the phone and
       filling the card's width so they line up with its padding edge. */
    var body = document.createElement('div');
    body.className = 'card__body';

    /* The name on the left, the price hard right, both sitting on the same
       invisible line. */
    var headline = document.createElement('div');
    headline.className = 'card__headline';

    var title = document.createElement('h3');
    title.className = 'card__title';
    title.textContent = template.name;
    headline.appendChild(title);

    if (template.price) {
      headline.appendChild(buildPrice(template));
    }
    body.appendChild(headline);

    /* The offer line only exists while there is an old price to compare
       against. Remove priceOriginal from the config and this disappears. */
    if (template.priceOriginal && template.offerLabel) {
      body.appendChild(buildOffer(template));
    }

    var actions = document.createElement('div');
    actions.className = 'card__actions';

    /* Preview — waits on a real demo address */
    actions.appendChild(buildAction(
      'btn--secondary', 'Preview', template.previewUrl,
      'Preview the ' + template.name + ' template',
      isPending(template.previewUrl)
    ));

    /* Buy now — opens WhatsApp. Waits on the real number instead of a URL. */
    actions.appendChild(buildAction(
      'btn--primary', 'Buy now', buildWhatsAppUrl(template.name),
      'Buy the ' + template.name + ' template on WhatsApp',
      !whatsappReady()
    ));

    body.appendChild(actions);

    panel.appendChild(body);
    return card;
  }

  /* Goes through the templates list one by one and adds a card for each.
     This loop is the whole reason adding a template needs no code: however
     many entries are in the config, that many cards appear. */
  function renderCards() {
    var list = $('[data-templates]');
    if (!list || !Array.isArray(cfg.templates)) { return; }

    setText('[data-templates-eyebrow]', cfg.templatesSection.eyebrow);
    setText('[data-templates-heading]', cfg.templatesSection.heading);

    list.innerHTML = '';

    cfg.templates.forEach(function (template, index) {
      list.appendChild(buildCard(template, index));
    });
  }


  /* ======================================================================
     BUILD IT
     This runs before animations.js, so every card is already on the page by
     the time the scroll-reveal system goes looking for things to watch.
     ====================================================================== */
  /* Two separate safety nets: a problem with the ticker's wording cannot
     stop the template cards appearing, or the other way round. */
  runSection('the coming-soon ticker', renderTicker);
  runSection('the template cards', renderCards);

}());
