/* ==========================================================================
   FAQ.JS  —  builds the accordion, and the summary Google reads
   --------------------------------------------------------------------------
   Two jobs, both from the same list:

     1. Build the twelve rows from `faq.items` in js/data/site-config.js.
        Add a thirteenth question there and a row appears here.

     2. Write that same list into the page in the format Google understands,
        so these questions can appear directly in search results.

   THE POINT OF DOING BOTH FROM ONE LIST: if the answers were typed out a
   second time for Google, the two copies would drift apart the first time
   you edited one, and the search result would start showing wording that no
   longer matches the site. Built this way, that cannot happen.
   ========================================================================== */

(function () {
  'use strict';

  if (typeof SITE_CONFIG === 'undefined') {
    console.warn('site-config.js did not load — check the script tags in index.html');
    return;
  }

  var cfg = SITE_CONFIG.faq;
  var list = document.querySelector('[data-faq-list]');
  if (!cfg || !list || !Array.isArray(cfg.items)) { return; }

  var icons = (typeof ICONS !== 'undefined') ? ICONS : {};
  var OPEN = 'is-open';

  /* Which row is open at the moment, if any. Only ever one. */
  var openRow = null;


  function setText(selector, value) {
    var el = document.querySelector(selector);
    if (el && typeof value === 'string') {
      el.textContent = value;
    }
  }


  /* ======================================================================
     PART 1 — THE ROWS
     ====================================================================== */

  function closeRow(row) {
    row.classList.remove(OPEN);
    row.querySelector('.faq__question').setAttribute('aria-expanded', 'false');
  }

  function openRowNow(row) {
    row.classList.add(OPEN);
    row.querySelector('.faq__question').setAttribute('aria-expanded', 'true');
  }

  /* One at a time: opening a row closes whichever was open, and clicking
     the open row closes it and leaves none open. */
  function toggle(row) {
    var wasOpen = row.classList.contains(OPEN);

    if (openRow && openRow !== row) {
      closeRow(openRow);
    }

    if (wasOpen) {
      closeRow(row);
      openRow = null;
    } else {
      openRowNow(row);
      openRow = row;
    }
  }

  function buildRow(item, index) {
    /* Used to tie the question and its answer together for screen readers */
    var id = index + 1;
    var questionId = 'faq-question-' + id;
    var answerId = 'faq-answer-' + id;

    var row = document.createElement('div');
    row.className = 'faq__item';
    row.setAttribute('data-reveal', '');

    /* --- the question ------------------------------------------------- */
    /* The heading is here so the questions sit properly in the page's
       structure; all the styling and behaviour belong to the button. */
    var heading = document.createElement('h3');
    heading.className = 'faq__question-wrap';

    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'faq__question';
    button.id = questionId;
    button.setAttribute('aria-expanded', 'false');   /* every row starts closed */
    button.setAttribute('aria-controls', answerId);

    var label = document.createElement('span');
    label.className = 'faq__question-text';
    label.textContent = item.q;
    button.appendChild(label);

    /* The + is decoration only — aria-expanded above already tells assistive
       technology whether the row is open. */
    button.insertAdjacentHTML('beforeend', icons.plus || '');

    heading.appendChild(button);

    /* --- the answer ---------------------------------------------------- */
    var answer = document.createElement('div');
    answer.className = 'faq__answer';
    answer.id = answerId;
    answer.setAttribute('role', 'region');
    answer.setAttribute('aria-labelledby', questionId);

    var clip = document.createElement('div');
    clip.className = 'faq__answer-clip';

    var text = document.createElement('p');
    text.className = 'faq__answer-text';
    text.textContent = item.a;

    clip.appendChild(text);
    answer.appendChild(clip);

    row.appendChild(heading);
    row.appendChild(answer);

    /* A plain button, so Enter and Space already work. Nothing to intercept. */
    button.addEventListener('click', function () {
      toggle(row);
    });

    return row;
  }


  /* ======================================================================
     PART 2 — THE "CHAT ON WHATSAPP" BUTTON
     Built from the same one number as the Buy now buttons, so there is
     still only one place the number is written down.
     ====================================================================== */
  function buildClosing() {
    setText('[data-faq-closing-heading]', cfg.closing.heading);
    setText('[data-faq-cta-label]', cfg.closing.ctaLabel);

    var glyph = document.querySelector('[data-faq-cta-glyph]');
    if (glyph) { glyph.innerHTML = iconSVG('whatsapp', 'faq'); }

    var cta = document.querySelector('[data-faq-cta]');
    if (!cta) { return; }

    var wa = SITE_CONFIG.whatsapp || {};
    var ready = !!(wa.number && wa.number !== 'TODO');
    var message = wa.askMessage || '';

    cta.href = 'https://wa.me/' + (wa.number || '') + '?text=' + encodeURIComponent(message);
    cta.target = '_blank';
    cta.rel = 'noopener noreferrer';
    cta.setAttribute('aria-label', cfg.closing.ctaLabel + ' about your invitations');

    /* No number yet: block the click and mark it, exactly like the Buy now
       buttons, rather than opening a broken chat. */
    if (!ready) {
      cta.classList.add('link--pending');
      cta.setAttribute('aria-disabled', 'true');
      cta.addEventListener('click', function (event) {
        event.preventDefault();
      });
    }
  }


  /* ======================================================================
     PART 3 — THE SUMMARY GOOGLE READS
     A small block of machine-readable text describing every question and
     answer, added to the page invisibly. It is what allows these questions
     to show up directly in search results.
     ====================================================================== */

  /* Removes any HTML from an answer, so only the words go into the summary */
  function plainText(value) {
    return String(value).replace(/<[^>]*>/g, '').trim();
  }

  function addSearchSummary() {
    var data = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: cfg.items.map(function (item) {
        return {
          '@type': 'Question',
          name: plainText(item.q),
          acceptedAnswer: {
            '@type': 'Answer',
            text: plainText(item.a)
          }
        };
      })
    };

    var script = document.createElement('script');
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(data);
    document.head.appendChild(script);
  }


  /* ======================================================================
     BUILD IT
     ====================================================================== */
  /* Three separate safety nets: a broken question cannot stop the WhatsApp
     button appearing, and neither can stop Google's summary being written. */
  runSection('the FAQ questions', function () {
    setText('[data-faq-eyebrow]', cfg.eyebrow);
    setText('[data-faq-heading]', cfg.heading);

    list.innerHTML = '';
    cfg.items.forEach(function (item, index) {
      list.appendChild(buildRow(item, index));
    });
  });

  runSection('the FAQ WhatsApp button', buildClosing);
  runSection('the FAQ search summary', addSearchSummary);

}());
