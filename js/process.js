/* ==========================================================================
   PROCESS.JS  —  builds and animates the "How It Works" steps
   --------------------------------------------------------------------------
   Two jobs:

     1. Build the three steps from the `process` settings in
        js/data/site-config.js. The numbers come from the order of that list,
        so adding a fourth step there adds a fourth circle here, extends the
        connecting line, and numbers it 4 — with no code changes.

     2. Draw the connecting line downward as the visitor scrolls, lighting
        each circle as the line reaches it.

   If the visitor's device asks for less motion, job 2 is skipped entirely —
   no scroll listener is ever attached — and the CSS shows the finished state
   straight away.
   ========================================================================== */

(function () {
  'use strict';

  if (typeof SITE_CONFIG === 'undefined') {
    console.warn('site-config.js did not load — check the script tags in index.html');
    return;
  }

  var cfg = SITE_CONFIG.process;
  if (!cfg) { return; }

  var section = document.querySelector('#process');
  var list = document.querySelector('[data-process-steps]');
  if (!section || !list) { return; }

  var ACTIVE = 'process__step--active';


  /* ======================================================================
     PART 1 — PUT THE WORDS ON THE PAGE
     ====================================================================== */

  function setText(selector, value) {
    var el = document.querySelector(selector);
    if (el && typeof value === 'string') {
      el.textContent = value;
    }
  }

  /* One step: the numbered circle on the left, the words on the right.

     `index` is the step's position in the list, so the visible number is
     simply index + 1. It is marked aria-hidden because the step is already
     inside a numbered list — a screen reader announces "1" from the list
     itself, and would otherwise say it twice. */
  function buildStep(step, index) {
    var li = document.createElement('li');
    li.className = 'process__step';

    var circle = document.createElement('div');
    circle.className = 'process__num';

    var number = document.createElement('span');
    number.className = 'process__num-text';
    number.setAttribute('aria-hidden', 'true');
    number.textContent = String(index + 1);
    circle.appendChild(number);

    var content = document.createElement('div');
    content.className = 'process__content';

    var title = document.createElement('h3');
    title.className = 'process__title';
    title.textContent = step.title;

    var body = document.createElement('p');
    body.className = 'process__body';
    body.textContent = step.body;

    content.appendChild(title);
    content.appendChild(body);

    li.appendChild(circle);
    li.appendChild(content);
    return li;
  }

  function render() {
    setText('[data-process-eyebrow]', cfg.eyebrow);
    setText('[data-process-heading]', cfg.heading);
    setText('[data-process-lead]', cfg.lead);
    setText('[data-process-cta-label]', cfg.cta.label);

    var cta = document.querySelector('[data-process-cta]');
    if (cta) { cta.setAttribute('href', cfg.cta.href); }

    list.innerHTML = '';
    cfg.steps.forEach(function (step, index) {
      list.appendChild(buildStep(step, index));
    });
  }

  runSection('the How It Works steps', render);

  var steps = Array.prototype.slice.call(list.querySelectorAll('.process__step'));
  var rail = document.querySelector('.process__rail');
  if (!steps.length || !rail) { return; }


  /* ======================================================================
     PART 2 — MEASURE THE LINE
     The line has to start at the middle of the first circle and stop at the
     middle of the last one. Those positions depend on how long each step's
     text is, so they are measured rather than guessed. This runs on load and
     whenever the window is resized — never while scrolling.
     ====================================================================== */
  function measureRail() {
    var wrapper = rail.parentNode;
    var firstCircle = steps[0].querySelector('.process__num');
    var lastCircle = steps[steps.length - 1].querySelector('.process__num');
    if (!firstCircle || !lastCircle) { return; }

    var origin = wrapper.getBoundingClientRect().top;
    var a = firstCircle.getBoundingClientRect();
    var b = lastCircle.getBoundingClientRect();

    var top = (a.top + a.height / 2) - origin;
    var bottom = (b.top + b.height / 2) - origin;

    rail.style.top = top + 'px';
    rail.style.height = Math.max(bottom - top, 0) + 'px';
  }

  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Re-measures, and refreshes the drawn amount unless motion is switched
     off (in which case the line is simply always full). */
  function remeasure() {
    measureRail();
    if (!reducedMotion) { updateProgress(); }
  }

  /* The steps get taller or shorter whenever the text rewraps — a window
     resize, a phone turning sideways, or the web fonts finally arriving
     after the first paint. If the line were measured only once, any of
     those would leave it the wrong length.

     So it is re-measured from several angles at once. They overlap on
     purpose: each is cheap, and between them there is no situation where
     the line is left stale. */
  measureRail();

  /* 1. The most direct signal: watch the steps themselves and re-measure
        whenever their size changes, whatever caused it. */
  var sizeWatcher = null;
  if (typeof ResizeObserver !== 'undefined') {
    sizeWatcher = new ResizeObserver(remeasure);
    sizeWatcher.observe(rail.parentNode);
  }

  /* 2. The window changing size, debounced so a slow drag does not thrash. */
  var resizeTimer = null;
  window.addEventListener('resize', function () {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(remeasure, 150);
  });

  /* 3. Everything finished loading — images above may have shifted things. */
  window.addEventListener('load', remeasure);

  /* 4. The web fonts arriving, which changes how tall every paragraph is. */
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(remeasure);
  }


  /* ======================================================================
     STOP HERE IF THE VISITOR PREFERS LESS MOTION
     No scroll listener, no per-frame maths, no watching for the line to
     reach each circle — none of it is attached. The CSS has already drawn
     the line in full and lit every circle, so the section is complete
     without any of that work. Only the measuring above stays, so the line
     is the right length.
     ====================================================================== */
  if (reducedMotion) {
    return;
  }


  /* ======================================================================
     PART 3 — DRAW THE LINE AS THE PAGE SCROLLS
     --progress goes from 0 (nothing drawn) to 1 (fully drawn) depending on
     how far an imaginary trigger line, sitting 60% of the way down the
     screen, has travelled through the rail.
     ====================================================================== */

  var inView = false;      /* is the section anywhere near the screen? */
  var queued = false;      /* is an update already booked for the next frame? */

  function updateProgress() {
    queued = false;
    if (!inView) { return; }

    /* One layout read per frame, and only this one. */
    var rect = rail.getBoundingClientRect();
    if (rect.height === 0) { return; }

    var trigger = window.innerHeight * 0.6;
    var progress = (trigger - rect.top) / rect.height;

    /* Clamped to 0–1 so the line never overshoots at either end */
    if (progress < 0) { progress = 0; }
    if (progress > 1) { progress = 1; }

    rail.style.setProperty('--progress', String(progress));
  }

  /* The scroll listener does almost nothing: it books one update for the
     next animation frame and returns. However fast the visitor scrolls, the
     maths above runs at most once per frame — and not at all when the
     section is off-screen. */
  function onScroll() {
    if (queued || !inView) { return; }
    queued = true;
    window.requestAnimationFrame(updateProgress);
  }

  /* Tells us whether the section is worth watching at all. The 200px margin
     wakes it up just before it appears, so the line is already at the right
     position by the time it is visible. */
  var sectionWatcher = new IntersectionObserver(function (entries) {
    inView = entries[0].isIntersecting;
    if (inView) { onScroll(); }
  }, { rootMargin: '200px 0px 200px 0px' });

  sectionWatcher.observe(section);


  /* ======================================================================
     PART 4 — LIGHT EACH CIRCLE AS THE LINE REACHES IT
     Once a step has been seen it stays lit. Un-lighting it on the way back
     up reads as flickering, not as feedback, so each step is only ever
     switched on once and then stopped being watched.
     ====================================================================== */
  var stepWatcher = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) { return; }
      entry.target.classList.add(ACTIVE);
      stepWatcher.unobserve(entry.target);
    });
  }, {
    threshold: 0.6,
    rootMargin: '0px 0px -35% 0px'
  });

  steps.forEach(function (step) {
    stepWatcher.observe(step);
  });


  /* ======================================================================
     START
     Re-measuring is already taken care of above, by watching the steps for
     any change in size. All that is left is to draw the line for wherever
     the page happens to be sitting right now, and to start listening.
     ====================================================================== */
  updateProgress();

  window.addEventListener('scroll', onScroll, { passive: true });

}());
