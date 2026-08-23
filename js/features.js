/* ==========================================================================
   FEATURES.JS  —  builds the "Why EverInvites" notebook page
   --------------------------------------------------------------------------
   Every row on this section comes from the `features.items` list in
   js/data/site-config.js. Add an entry there and a row appears here, already
   styled, already animated, already in the right place.

   Each row's picture is looked up from js/icons.js by the short name given in
   the config, so changing a picture never means touching the wording.

   THE PAGE ITSELF IS NOT BUILT HERE. The spiral binding and the orange margin
   rule are drawn by 10-features.css as repeating patterns on the page, not as
   a fixed number of hand-placed rings. That is deliberate: the page gets
   taller when an item is added, when a paragraph wraps onto another line, or
   simply when the window is narrow, and anything counted out in advance would
   drift out of step or run out. Nothing in this file knows how tall the page
   is, and nothing needs to.
   ========================================================================== */

(function () {
  'use strict';

  if (typeof SITE_CONFIG === 'undefined') {
    console.warn('site-config.js did not load — check the script tags in index.html');
    return;
  }

  var cfg = SITE_CONFIG.features;
  var list = document.querySelector('[data-features-list]');
  if (!cfg || !list || !Array.isArray(cfg.items)) { return; }

  var icons = (typeof ICONS !== 'undefined') ? ICONS : {};


  function setText(selector, value) {
    var el = document.querySelector(selector);
    if (el && typeof value === 'string') {
      el.textContent = value;
    }
  }

  /* Builds one row: the icon in the left margin, then the title, then the
     body underneath it.

     No number, and no stagger on the way in. These six are not a sequence —
     they are six separate things that happen to be true — so nothing counts
     them off and nothing arrives in a queue. The icons are the markers. */
  function buildItem(item) {
    var row = document.createElement('li');
    row.className = 'note';

    /* Hands the row to the shared reveal system in js/animations.js, which
       fades it up on its own as it comes into view and then stops watching
       it. No data-reveal-delay: a delay is what makes a stagger, and each
       row here should arrive the moment it is reached. */
    row.setAttribute('data-reveal', '');

    /* aria-hidden because the drawing repeats the title beside it. A screen
       reader that announced both would say everything twice. */
    var icon = document.createElement('span');
    icon.className = 'note__icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.innerHTML = icons[item.icon] || '';

    var text = document.createElement('div');
    text.className = 'note__text';

    var title = document.createElement('h3');
    title.className = 'note__title';
    title.textContent = item.title;

    var body = document.createElement('p');
    body.className = 'note__body';
    body.textContent = item.body;

    text.appendChild(title);
    text.appendChild(body);

    row.appendChild(icon);
    row.appendChild(text);
    return row;
  }

  function render() {
    setText('[data-features-eyebrow]', cfg.eyebrow);
    setText('[data-features-heading]', cfg.heading);
    setText('[data-features-lead]', cfg.lead);
    setText('[data-features-cta-label]', cfg.cta.label);

    var cta = document.querySelector('[data-features-cta]');
    if (cta) { cta.setAttribute('href', cfg.cta.href); }

    list.innerHTML = '';

    cfg.items.forEach(function (item) {
      list.appendChild(buildItem(item));
    });
  }

  runSection('the Why EverInvites notebook', render);

}());
