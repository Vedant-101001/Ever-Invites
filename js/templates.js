/* ==========================================================================
   TEMPLATES.JS  —  the coming-soon ticker, and the Buy now addresses
   --------------------------------------------------------------------------
   THIS FILE NO LONGER DRAWS THE TEMPLATE CARDS. It used to build all of them
   from the `templates` list in js/data/site-config.js, which read nicely but
   meant the cards existed only after JavaScript had run: a crawler fetching
   the page — or a visitor whose connection dropped the script — got the
   heading "Choose your template" with nothing underneath it. WhatsApp and
   Facebook never run JavaScript when they build a link preview, so the names
   and the prices were invisible to them too.

   The cards are written out in index.html now. To add one, copy a card block
   there. Nothing in this file needs to change.

   Two jobs are left, and both have to happen at runtime:

     1. THE TICKER. The scrolling strip needs its list of occasions twice —
        once to read, and once as a spare so the loop has no visible gap. The
        spare is a duplicate by definition, and writing it out by hand would
        mean editing the same words in two places for ever.

     2. THE BUY NOW ADDRESSES. Each button already carries a working wa.me
        address in the HTML, so it works with no JavaScript at all. This file
        rewrites it from whatsapp.number in site-config.js, so that file stays
        the one place the number is edited.
   ========================================================================== */
(function () {
  'use strict';

  if (typeof SITE_CONFIG === 'undefined') {
    console.warn('site-config.js did not load — check the script tags in index.html');
    return;
  }

  var cfg = SITE_CONFIG;

  /* NOTE ON 692 x 1324, which you will find on the card images in index.html:
     that is the real pixel size of the trimmed phone mockups, and it is on the
     img tags so the browser reserves the right space before the picture
     arrives and nothing jumps as the page loads. It used to be a constant here
     because this file wrote those tags. If you swap the mockups for a
     different size, update the width and height in index.html to match.
   */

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
     PART 2 — THE BUY NOW ADDRESSES

     Every Buy now button in index.html carries a complete wa.me address
     already, so the button works even if this file never loads. What it does
     NOT do on its own is follow the number in site-config.js — the address in
     the HTML is whatever was typed there.

     So each button also carries data-wa-template="<the template name>", and
     this rebuilds the address from the config on load. The written-out address
     is the floor; the config is the source of truth whenever the JavaScript is
     running.

     If the number is still the TODO placeholder the button is blocked and
     given the dashed outline, exactly as it was before, so nobody sends a
     message into nowhere.
     ====================================================================== */

  function refreshWhatsAppLinks() {
    var links = document.querySelectorAll('[data-wa-template]');
    if (!links.length || !cfg.whatsapp) { return; }

    var ready = whatsappReady();

    for (var i = 0; i < links.length; i++) {
      var link = links[i];
      var name = link.getAttribute('data-wa-template');
      if (!name) { continue; }

      if (ready) {
        link.href = buildWhatsAppUrl(name);
        continue;
      }

      /* No real number yet: mark it and swallow the click. */
      link.classList.add('link--pending');
      link.setAttribute('aria-disabled', 'true');
      link.addEventListener('click', function (event) {
        event.preventDefault();
      });
    }
  }


  /* ======================================================================
     BUILD IT
     The cards are in the HTML already, so there is nothing here for the
     scroll-reveal system to wait for.
     ====================================================================== */
  /* Two separate safety nets: a problem with the ticker's wording cannot stop
     the Buy now addresses being refreshed, or the other way round. */
  runSection('the coming-soon ticker', renderTicker);
  runSection('the Buy now addresses', refreshWhatsAppLinks);

}());
