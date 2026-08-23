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
  function setText(selector, value) {
    var el = $(selector);
    if (el && typeof value === 'string') {
      el.textContent = value;
    }
  }

  /* ======================================================================
     PART 1 — PUT THE CONTENT ON THE PAGE
     Everything below reads from js/data/site-config.js.
     ====================================================================== */

  /* The paragraphs under the wordmark.

     One <p> per entry in `hero.paragraphs`, so where the breaks fall is a
     decision made in the config rather than in the markup. The fallback
     paragraph sitting in index.html is thrown away first, which is what makes
     the page still readable with JavaScript switched off. */
  function renderHeroParagraphs() {
    var host = $('[data-hero-paragraphs]');
    if (!host || !Array.isArray(cfg.hero.paragraphs)) { return; }

    host.innerHTML = '';
    cfg.hero.paragraphs.forEach(function (text) {
      var p = document.createElement('p');
      p.textContent = text;
      host.appendChild(p);
    });
  }

  /* The small star before the sign-off line. Decorative — the words next to
     it say everything, so it is hidden from screen readers. */
  function renderHeroSignOff() {
    setText('[data-hero-signoff]', cfg.hero.signOff);

    var wrap = $('[data-hero-signoff-wrap]');
    if (!wrap || typeof iconSVG !== 'function') { return; }
    if (wrap.querySelector('svg')) { return; }

    var star = document.createElement('span');
    star.className = 'hero__signoff-star';
    star.setAttribute('aria-hidden', 'true');
    star.innerHTML = iconSVG('star');
    wrap.insertBefore(star, wrap.firstChild);
  }

  /* The little rule under the wordmark: a hairline, the four-pointed star,
     another hairline.

     The star is the SAME drawing used between the ticker items, on the offer
     pill and on the sign-off line — pulled from js/icons.js rather than being
     a new glyph invented for this one spot. The two rules are drawn by CSS;
     only the star has to be put in from here. */
  function renderHeroDivider() {
    var host = $('[data-hero-divider]');
    if (!host || typeof iconSVG !== 'function') { return; }

    host.innerHTML = '';
    var star = document.createElement('span');
    star.className = 'hero__divider-star';
    star.innerHTML = iconSVG('star');
    host.appendChild(star);
  }

  function renderBrandAndHero() {
    setText('[data-brand-name]', cfg.brand.name);
    setText('[data-tagline]', cfg.brand.tagline);

    setText('[data-hero-eyebrow]', cfg.hero.eyebrow);
    setText('[data-hero-heading]', cfg.hero.heading);
    setText('[data-hero-tagline]', cfg.hero.tagline);

    renderHeroDivider();
    renderHeroParagraphs();
    renderHeroSignOff();

    var cta = $('[data-cta]');
    var ctaLabel = $('[data-cta-label]');
    if (cta) { cta.setAttribute('href', cfg.hero.ctaHref); }
    if (ctaLabel) { ctaLabel.textContent = cfg.hero.ctaLabel; }

    /* Swap the placeholder for the real logo once it has loaded. The navbar
       copy carries the alt text; the footer's is decorative. */
    applyBrandMark($('[data-logo]'), 'nav__mark', cfg.brand.logoAlt);
  }

  /* The three inline links in the bar (desktop only) */
  function renderTopNav() {
    var host = $('[data-top-nav]');
    if (!host) { return; }

    var list = document.createElement('ul');
    list.className = 'nav__list';

    cfg.topNav.forEach(function (item) {
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.className = 'nav__link';
      a.href = item.href;
      a.textContent = item.label;
      li.appendChild(a);
      list.appendChild(li);
    });

    host.innerHTML = '';
    host.appendChild(list);
  }

  /* The six links inside the slide-in panel.
     --i is each link's position, which CSS uses to stagger the fade-up. */
  function renderMenuNav() {
    var host = $('[data-menu-nav]');
    if (!host) { return; }

    var list = document.createElement('ul');
    list.className = 'menu__list';

    cfg.menuNav.forEach(function (item, index) {
      var li = document.createElement('li');
      li.className = 'menu__item';
      li.style.setProperty('--i', String(index));

      var a = document.createElement('a');
      a.className = 'menu__link';
      a.href = item.href;
      a.textContent = item.label;

      li.appendChild(a);
      list.appendChild(li);
    });

    host.innerHTML = '';
    host.appendChild(list);
  }

  /* Has the real WhatsApp number been filled in yet? */
  function whatsappReady() {
    return !!(cfg.whatsapp && cfg.whatsapp.number && cfg.whatsapp.number !== 'TODO');
  }

  /* The three icons the menu shows, and what to call them out loud.
     Their web addresses are NOT here — they come from the `social` list and
     the `whatsapp` number in site-config.js, the same place the footer
     reads from, so an address is only ever written down once. */
  var MENU_SOCIAL = [
    { id: 'whatsapp',  label: 'Message us on WhatsApp',  colorToken: '--social-whatsapp', newTab: true },
    { id: 'instagram', label: 'EverInvites on Instagram', newTab: true },
    { id: 'email',     label: 'Email EverInvites',        colorToken: '--social-email',   newTab: false }
  ];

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

  /* The three social icons, each in its own brand colour */
  function renderSocial() {
    var host = $('[data-social]');
    if (!host) { return; }

    host.innerHTML = '';

    MENU_SOCIAL.forEach(function (item) {
      var icon = iconSVG(item.id, 'menu');
      if (!icon) { return; }

      var a = document.createElement('a');
      a.className = 'social-link social-link--' + item.id;
      a.href = socialUrl(item.id);
      a.setAttribute('aria-label', item.label);

      /* Not set up yet: block the click and mark it, exactly like the
         "Buy now" buttons, rather than opening a broken link. */
      if (!socialReady(item.id)) {
        a.classList.add('link--pending');
        a.setAttribute('aria-disabled', 'true');
        a.addEventListener('click', function (event) {
          event.preventDefault();
        });
      }

      /* mailto: links must stay in the same tab; the others open a new one */
      if (item.newTab) {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      }

      /* Point the icon at its colour token. Instagram skips this because it
         paints itself with a gradient instead of a flat colour. */
      if (item.colorToken) {
        a.style.setProperty('--icon-color', 'var(' + item.colorToken + ')');
      }

      a.innerHTML = icon;
      host.appendChild(a);
    });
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
  runSection('the hero wording', renderBrandAndHero);
  runSection('the top navigation links', renderTopNav);
  runSection('the menu links', renderMenuNav);
  runSection('the menu social icons', renderSocial);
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
