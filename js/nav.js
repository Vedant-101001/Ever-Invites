/* ==========================================================================
   NAV.JS  —  everything the navbar and the slide-in menu need to work
   --------------------------------------------------------------------------
   In plain English, this file does four jobs:

     1. Puts the words on the page. All the text and links come from
        js/data/site-config.js, so that file is the only one you edit.
     2. Watches for the hero scrolling out of view, and slims the navbar down
        when it does.
     3. Opens and closes the hamburger menu.
     4. Keeps the keyboard working properly while the menu is open.

   Written as one self-contained block so nothing leaks out into the rest of
   the page.
   ========================================================================== */

(function () {
  'use strict';

  /* Bail out politely if the config file failed to load, rather than
     throwing errors into the browser console. */
  if (typeof SITE_CONFIG === 'undefined') {
    console.warn('site-config.js did not load — check the script tags in index.html');
    return;
  }

  var cfg = SITE_CONFIG;

  /* ======================================================================
     ICONS
     Every drawing on the site lives in js/icons.js, so each one is defined
     exactly once and the menu and the footer can never drift apart.
     ====================================================================== */

  /* ======================================================================
     SMALL HELPERS
     ====================================================================== */
  function $(selector) {
    return document.querySelector(selector);
  }

  /* Writes a piece of text from the config onto the page, if both the
     element and the text exist. */
  /* ======================================================================
     PART 1 — PUT THE CONTENT ON THE PAGE
     Everything below reads from js/data/site-config.js.
     ====================================================================== */

  /* ======================================================================
     THE HERO AND THE LINKS ARE IN THE HTML NOW.

     Everything that used to be built here — the three hero paragraphs, the
     star in the divider, the star before the sign-off, the top navigation,
     the menu links — is written out in index.html. It had to be: none of it
     existed for a link preview, for a search crawler on its first pass, or
     for anyone whose connection dropped the script, and the hero is the very
     first thing any of them read.

     The eyebrow, the wordmark, the headline, the brand name and the tagline
     were ALREADY in the HTML and were simply being overwritten here with the
     identical strings from the config. Those setText calls have gone too —
     they never changed anything a visitor could see, and every one of them
     was a chance for the two copies to disagree.

     The one thing still swapped in is the logo picture. It is deliberately
     left as it was: the hand-drawn placeholder is in the HTML and the real
     picture only replaces it once the browser confirms it has loaded, so a
     missing or slow file shows the placeholder rather than a broken image.
     That is a fallback doing its job, not content waiting on JavaScript.
     ====================================================================== */

  function applyLogo() {
    if (typeof applyBrandMark !== 'function' || !cfg.brand) { return; }
    applyBrandMark($('[data-logo]'), 'nav__mark', cfg.brand.logoAlt);
  }

  /* Has the real WhatsApp number been filled in yet? */
  function whatsappReady() {
    return !!(cfg.whatsapp && cfg.whatsapp.number && cfg.whatsapp.number !== 'TODO');
  }

  /* Works out where a social icon should point.

     WhatsApp is built from the one `whatsapp.number`, the very same number
     the "Buy now" buttons use. Email becomes a mailto:. Everything else is
     taken straight from the `social` list. */
  function socialUrl(id) {
    var social = cfg.social || {};

    if (id === 'whatsapp') {
      var wa = cfg.whatsapp || {};
      return 'https://wa.me/' + (wa.number || '') +
             (wa.askMessage ? '?text=' + encodeURIComponent(wa.askMessage) : '');
    }
    if (id === 'email') {
      return 'mailto:' + (social.email || '');
    }
    return social[id] || '';
  }

  /* Is this one actually set up yet? */
  function socialReady(id) {
    if (id === 'whatsapp') { return whatsappReady(); }
    var value = (cfg.social || {})[id];
    return !!(value && value !== 'TODO');
  }

  /* EVERY SOCIAL LINK ON THE PAGE, POINTED AT THE CONFIG.

     The icons and their addresses are written out in index.html — in the menu,
     and twice more in the footer — so they are there with no JavaScript at
     all. What is written there is a snapshot, though: it does not follow the
     `social` block in site-config.js.

     So this walks every one of them and rewrites the address from the config,
     which keeps that file the single place an address is edited. Same bargain
     as the Buy now buttons: the written-out address is the floor, the config
     wins whenever the JavaScript is running.

     WHICH ICON IS WHICH comes from the modifier class — social-link--whatsapp,
     social-tile--facebook — rather than a separate attribute, because that
     class is already there and already has to be right for the styling.

     If an address is still TODO the link is blocked and marked, exactly as it
     was before, rather than going nowhere. */
  function refreshSocialLinks() {
    var links = document.querySelectorAll('[class*="social-link--"], [class*="social-tile--"]');

    for (var i = 0; i < links.length; i++) {
      (function (link) {
        var match = /social-(?:link|tile)--([a-z]+)/.exec(link.className);
        if (!match) { return; }

        var id = match[1];
        var url = socialUrl(id);

        if (socialReady(id) && url) {
          link.href = url;
          return;
        }

        link.classList.add('link--pending');
        link.setAttribute('aria-disabled', 'true');
        link.addEventListener('click', function (event) {
          event.preventDefault();
        });
      }(links[i]));
    }
  }


  /* ======================================================================
     PART 2 — THE NAVBAR'S TWO SCROLL STATES
     A 1px invisible marker sits at the bottom of the hero. When that marker
     passes up behind the navbar, the bar switches to its "scrolled" look and
     the three inline links step aside.

     This uses IntersectionObserver rather than listening to every scroll
     event, which keeps scrolling smooth.
     ====================================================================== */

  var nav = $('.nav');
  var sentinel = $('[data-nav-sentinel]');
  var scrollObserver = null;

  /* The bar has one scrolled state, and it now changes one thing: the bar
     itself firms up with a hairline and a shadow.

     It used to also hide the inline links and pull them out of the tab order.
     That has gone — the links stay visible and reachable the whole way down
     the page, so there is nothing here to take out of the tab order any more. */
  function setScrolledState(isScrolled) {
    if (!nav) { return; }
    nav.classList.toggle('nav--scrolled', isScrolled);
  }

  function watchScrollPosition() {
    if (!nav || !sentinel || !('IntersectionObserver' in window)) { return; }

    if (scrollObserver) { scrollObserver.disconnect(); }

    var barHeight = nav.offsetHeight;

    scrollObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        /* Comparing the marker's position to the height of the bar is more
           reliable than isIntersecting on its own: it gives the right answer
           whether the marker is above the screen, below it, or on it. */
        setScrolledState(entry.boundingClientRect.top < barHeight);
      });
    }, {
      rootMargin: '-' + barHeight + 'px 0px 0px 0px',
      threshold: 0
    });

    scrollObserver.observe(sentinel);
  }

  /* ======================================================================
     PART 3 — THE SLIDE-IN MENU
     ====================================================================== */

  var menu = $('.menu');
  var panel = $('.menu__panel');
  var burger = $('.hamburger');
  var closeBtn = $('.menu__close');
  var backdrop = $('.menu__backdrop');
  var lastFocused = null;

  /* Everything inside the panel a keyboard can land on */
  function focusableItems() {
    if (!panel) { return []; }
    return Array.prototype.slice.call(
      panel.querySelectorAll('a[href], button:not([disabled])')
    );
  }

  function isOpen() {
    return !!menu && menu.classList.contains('is-open');
  }

  function openMenu() {
    if (!menu || isOpen()) { return; }

    /* Hiding the page's scrollbar would make everything jump sideways, so
       measure how wide it is and pad that same amount back in. */
    var scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    document.documentElement.style.setProperty('--scrollbar-w', scrollbarWidth + 'px');

    lastFocused = document.activeElement;

    menu.classList.add('is-open');
    menu.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-locked');

    if (burger) {
      burger.setAttribute('aria-expanded', 'true');
      burger.setAttribute('aria-label', 'Close menu');
    }

    /* Wait one frame so the panel is actually visible before moving focus
       into it, otherwise the browser refuses the focus. */
    requestAnimationFrame(function () {
      if (closeBtn) { closeBtn.focus(); }
    });

    document.addEventListener('keydown', onKeydown);
  }

  function closeMenu() {
    if (!menu || !isOpen()) { return; }

    menu.classList.remove('is-open');
    menu.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('is-locked');

    if (burger) {
      burger.setAttribute('aria-expanded', 'false');
      burger.setAttribute('aria-label', 'Open menu');
    }

    document.removeEventListener('keydown', onKeydown);

    /* Send the keyboard back where it came from */
    var returnTo = (lastFocused && document.contains(lastFocused)) ? lastFocused : burger;
    if (returnTo) { returnTo.focus(); }
    lastFocused = null;
  }

  function onKeydown(event) {
    if (event.key === 'Escape' || event.key === 'Esc') {
      event.preventDefault();
      closeMenu();
      return;
    }

    /* Focus trap: Tab cycles round and round inside the panel and can never
       wander off onto the page behind it. */
    if (event.key !== 'Tab') { return; }

    var items = focusableItems();
    if (!items.length) { return; }

    var first = items[0];
    var last = items[items.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    } else if (items.indexOf(document.activeElement) === -1) {
      /* Focus somehow escaped — bring it back */
      event.preventDefault();
      first.focus();
    }
  }

  function wireMenu() {
    if (burger) {
      burger.addEventListener('click', function () {
        if (isOpen()) { closeMenu(); } else { openMenu(); }
      });
    }

    if (closeBtn) {
      closeBtn.addEventListener('click', closeMenu);
    }

    if (backdrop) {
      backdrop.addEventListener('click', closeMenu);
    }

    /* Any link inside the panel closes it on the way out */
    if (panel) {
      panel.addEventListener('click', function (event) {
        var link = event.target.closest ? event.target.closest('a[href^="#"]') : null;
        if (link) { closeMenu(); }
      });
    }
  }

  /* ======================================================================
     START EVERYTHING
     ====================================================================== */

  /* Each of these is built inside its own safety net, so a typo affecting
     one of them cannot take the others down with it. See js/safety.js. */
  runSection('the logo picture', applyLogo);
  runSection('the social addresses', refreshSocialLinks);
  runSection('the menu open/close behaviour', wireMenu);
  runSection('the navbar scroll behaviour', watchScrollPosition);

  /* The bar is 60px tall on phones and 72px from tablet up, so if the window
     is resized across that line the marker needs re-measuring. */
  var resizeTimer = null;
  window.addEventListener('resize', function () {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(watchScrollPosition, 200);
  });

}());
