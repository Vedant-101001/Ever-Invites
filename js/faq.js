/* ==========================================================================
   FAQ.JS  —  opens and closes the accordion, and points the WhatsApp button
   --------------------------------------------------------------------------
   THIS FILE NO LONGER WRITES THE QUESTIONS. All twelve rows are in index.html
   now, and so is the FAQPage summary Google reads, which used to be generated
   from the same list. Both had to move: an accordion that only exists once
   JavaScript has run is an empty box to a link preview, to a search crawler on
   its first pass, and to anyone whose connection dropped the script.

   ⚠ THE TWO COPIES CAN NOW DRIFT. The visible rows and the JSON-LD block in
   <head> used to be built from one list, so they could not disagree. They are
   separate now. If you edit a question or an answer, edit it in BOTH places —
   there is a note above each of them saying so.

   WHAT IS LEFT HERE:

     1. OPENING AND CLOSING ROWS. One at a time: opening a row closes whichever
        was open, and clicking an open row closes it.

     2. THE CHAT ON WHATSAPP BUTTON. It already carries a working address in
        the HTML; this rewrites it from whatsapp.number in site-config.js so
        that file stays the one place the number is edited.

   ONE CLICK LISTENER, NOT TWELVE. Each row used to get its own listener as it
   was built. Nothing builds the rows any more, so there is nothing to hang a
   listener on at build time — instead a single listener sits on the list and
   works out which row was clicked. That is not a workaround; it is better. It
   costs one listener instead of twelve, and it keeps working if a row is ever
   added to the HTML by hand.
   ========================================================================== */

(function () {
  'use strict';

  var list = document.querySelector('[data-faq-list]');
  var OPEN = 'is-open';

  /* Which row is open at the moment, if any. Only ever one. */
  var openRow = null;


  /* ======================================================================
     PART 1 — OPENING AND CLOSING

     Deliberately does NOT read SITE_CONFIG. This used to stop dead if the
     config file had not loaded, which was fine when it needed the wording
     from it. It would not be fine now: the rows are on the page either way,
     and bailing out early would leave twelve questions that cannot be opened.
     ====================================================================== */

  function closeRow(row) {
    row.classList.remove(OPEN);
    var button = row.querySelector('.faq__question');
    if (button) { button.setAttribute('aria-expanded', 'false'); }
  }

  function openRowNow(row) {
    row.classList.add(OPEN);
    var button = row.querySelector('.faq__question');
    if (button) { button.setAttribute('aria-expanded', 'true'); }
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

  if (list) {
    /* The click may land on the button, on the question text inside it, or on
       one of the two lines of the + sign. closest() walks up from wherever it
       landed to the button, and then to the row that owns it. */
    list.addEventListener('click', function (event) {
      var button = event.target.closest('.faq__question');
      if (!button || !list.contains(button)) { return; }

      var row = button.closest('.faq__item');
      if (row) { toggle(row); }
    });

    /* A real <button>, so Enter and Space already fire a click. Nothing to
       intercept and no keyboard handling to write. */
  }


  /* ======================================================================
     PART 2 — THE CHAT ON WHATSAPP BUTTON
     Built from the same one number as the Buy now buttons, so there is still
     only one place the number is written down.
     ====================================================================== */
  function pointWhatsAppButton() {
    var cta = document.querySelector('[data-faq-cta]');
    if (!cta || typeof SITE_CONFIG === 'undefined') { return; }

    var wa = SITE_CONFIG.whatsapp || {};
    var ready = !!(wa.number && wa.number !== 'TODO');

    if (ready) {
      cta.href = 'https://wa.me/' + wa.number +
                 '?text=' + encodeURIComponent(wa.askMessage || '');
      return;
    }

    /* No real number yet: block the click and mark it, exactly like the Buy
       now buttons, rather than opening a chat with nobody. */
    cta.classList.add('link--pending');
    cta.setAttribute('aria-disabled', 'true');
    cta.addEventListener('click', function (event) {
      event.preventDefault();
    });
  }

  runSection('the FAQ WhatsApp button', pointWhatsAppButton);

}());
