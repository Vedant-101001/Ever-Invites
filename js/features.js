/* ==========================================================================
   FEATURES.JS  —  builds the "Why EverInvites" cards
   --------------------------------------------------------------------------
   Every card on this section comes from the `features.items` list in
   js/data/site-config.js. Add an entry there and a card appears here,
   already styled, already animated, already in the right place.

   Each card's picture is looked up from js/icons.js by the short name given
   in the config, so changing a picture never means touching the wording.
   ========================================================================== */

(function () {
  'use strict';

  if (typeof SITE_CONFIG === 'undefined') {
    console.warn('site-config.js did not load — check the script tags in index.html');
    return;
  }

  var cfg = SITE_CONFIG.features;
  var grid = document.querySelector('[data-features-grid]');
  if (!cfg || !grid || !Array.isArray(cfg.items)) { return; }

  var icons = (typeof ICONS !== 'undefined') ? ICONS : {};

  /* How far behind the left-hand card its right-hand neighbour arrives.

     Deliberately a row-pair stagger rather than a running one. If every card
     waited a little longer than the one before it, the seventh would sit
     blank for half a second after it was already on screen — which reads as
     the page being slow, not as choreography. Pairing keeps every card
     feeling immediate while still arriving in order. */
  var ROW_STAGGER_MS = 110;


  function setText(selector, value) {
    var el = document.querySelector(selector);
    if (el && typeof value === 'string') {
      el.textContent = value;
    }
  }

  /* Builds one card.

     THE FULL-WIDTH RULE, in plain English:
     the cards sit in two columns, so an odd number of them always leaves the
     last one alone on its own row with a gap beside it. When that happens,
     that last card is widened to fill the row and laid out sideways instead.

     With seven features that is card seven. If an eighth is ever added the
     count becomes even, the rows fill up neatly four-by-two, and no card is
     widened at all — this works itself out, with nothing to remember. */
  function buildCard(item, index, total) {
    var isLast = (index === total - 1);
    var leavesAnOrphan = (total % 2 === 1);
    var spansFullWidth = isLast && leavesAnOrphan;

    var card = document.createElement('article');
    card.className = 'card feature' + (spansFullWidth ? ' feature--wide' : '');

    /* Hands the card to the shared reveal system in js/animations.js.
       A card in the left column arrives immediately; its neighbour on the
       right follows 110ms later. A full-width card has no neighbour, so it
       arrives immediately too. */
    card.setAttribute('data-reveal', '');
    card.setAttribute('data-reveal-delay',
      String(spansFullWidth ? 0 : (index % 2) * ROW_STAGGER_MS));

    var tile = document.createElement('div');
    tile.className = 'feature__icon';
    tile.innerHTML = icons[item.icon] || '';

    var text = document.createElement('div');
    text.className = 'feature__text';

    var title = document.createElement('h3');
    title.className = 'feature__title';
    title.textContent = item.title;

    var body = document.createElement('p');
    body.className = 'feature__body';
    body.textContent = item.body;

    text.appendChild(title);
    text.appendChild(body);

    card.appendChild(tile);
    card.appendChild(text);
    return card;
  }

  function render() {
    setText('[data-features-eyebrow]', cfg.eyebrow);
    setText('[data-features-heading]', cfg.heading);
    setText('[data-features-lead]', cfg.lead);
    setText('[data-features-cta-label]', cfg.cta.label);

    var cta = document.querySelector('[data-features-cta]');
    if (cta) { cta.setAttribute('href', cfg.cta.href); }

    grid.innerHTML = '';

    var total = cfg.items.length;
    cfg.items.forEach(function (item, index) {
      grid.appendChild(buildCard(item, index, total));
    });
  }

  runSection('the Why EverInvites cards', render);

}());
