/* ==========================================================================
   ANIMATIONS.JS  —  the reusable scroll-reveal engine
   --------------------------------------------------------------------------
   HOW TO USE THIS IN EVERY FUTURE SECTION

   Add data-reveal to any element you want to fade up as it scrolls into view:

       <h2 data-reveal>Our templates</h2>

   To stagger a group, add a delay in milliseconds:

       <div data-reveal>                      <!-- arrives first        -->
       <div data-reveal data-reveal-delay="120">   <!-- 120ms later     -->
       <div data-reveal data-reveal-delay="240">   <!-- 240ms later     -->

   That is all. No other setup, no registering anything. This file finds every
   such element on the page automatically, including ones added later.

   Each element reveals ONCE and is then forgotten about, so scrolling back up
   and down again does not replay it and costs nothing in performance.

   The look of the reveal (how far it moves, how long it takes) is set in
   css/03-layout.css, not here.

   NOTE: the hero's opening sequence is deliberately NOT handled by this file.
   It is pure CSS, so it plays even if JavaScript is slow or blocked.
   ========================================================================== */

(function () {
  'use strict';

  var REVEAL_SELECTOR = '[data-reveal]';
  var VISIBLE_CLASS = 'is-visible';

  var observerOptions = {
    /* Fire when 15% of the element has entered the screen... */
    threshold: 0.15,
    /* ...and hold off until it is 60px clear of the bottom edge, so things
       do not animate right on the boundary. */
    rootMargin: '0px 0px -60px 0px'
  };

  /* Marks one element as revealed and applies its optional delay. */
  function reveal(el) {
    var delay = el.getAttribute('data-reveal-delay');
    if (delay) {
      el.style.setProperty('--reveal-delay', delay + 'ms');
    }
    el.classList.add(VISIBLE_CLASS);
  }

  /* If the browser is too old for IntersectionObserver, show everything
     immediately. Content must never depend on an animation to be readable. */
  function revealEverything() {
    var all = document.querySelectorAll(REVEAL_SELECTOR);
    for (var i = 0; i < all.length; i++) {
      reveal(all[i]);
    }
  }

  if (!('IntersectionObserver' in window)) {
    revealEverything();
    return;
  }

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) { return; }
      reveal(entry.target);
      /* Stop watching it — the reveal only ever happens once. */
      observer.unobserve(entry.target);
    });
  }, observerOptions);

  /* Watch everything currently on the page. */
  function observeAll() {
    var items = document.querySelectorAll(REVEAL_SELECTOR + ':not(.' + VISIBLE_CLASS + ')');
    for (var i = 0; i < items.length; i++) {
      observer.observe(items[i]);
    }
  }

  observeAll();

  /* Exposed for later sections that build their content with JavaScript
     (for example the templates grid). Call EverInvites.observeReveals()
     after adding new elements and they will animate like everything else. */
  window.EverInvites = window.EverInvites || {};
  window.EverInvites.observeReveals = observeAll;

}());
