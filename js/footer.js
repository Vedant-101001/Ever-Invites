/* ==========================================================================
   FOOTER.JS  —  the social marks, the subscribe form, and the year
   --------------------------------------------------------------------------
   Everything here reads from js/data/site-config.js:
     - the six social addresses come from the `social` list, and WhatsApp
       from the one `whatsapp.number` the whole site shares
     - the subscribe form hands the address to whatever form service is set
       in `subscribe.endpoint`
     - the copyright year is taken from today's date, so it can never go
       stale

   A NOTE ON SECRETS: there is no password, key or token anywhere in this
   file, and there must never be one. Everything in this folder can be read
   by anyone who opens the page. Only a plain form address belongs here.
   ========================================================================== */

(function () {
  'use strict';

  if (typeof SITE_CONFIG === 'undefined') {
    console.warn('site-config.js did not load — check the script tags in index.html');
    return;
  }

  var cfg = SITE_CONFIG;
  var footerCfg = cfg.footer || {};
  var subCfg = cfg.subscribe || {};


  function $(selector) { return document.querySelector(selector); }

  function setText(selector, value) {
    var el = $(selector);
    if (el && typeof value === 'string') { el.textContent = value; }
  }

  /* Is this address actually filled in, or still a placeholder? */
  function isSet(value) {
    return !!(value && value !== 'TODO');
  }


  /* ======================================================================
     THE SIX SOCIAL MARKS ARE IN THE HTML NOW.

     Both rows — Follow us and Contact us — are written out in index.html,
     icons and addresses included, so the footer is not an empty pair of
     headings when the JavaScript does not arrive.

     Keeping their addresses in step with site-config.js is handled in one
     place for the whole page, by refreshSocialLinks in js/nav.js. It walks
     every social-link-- and social-tile-- on the document, so it covers the
     menu and both footer rows at once, and there is no second copy of that
     logic here to drift out of step with it.
     ====================================================================== */


  /* WHATSAPP, FOR THE SUBSCRIBE FORM'S FAILURE MESSAGE ONLY.

     These two used to serve all six social marks. Those are written out in
     index.html now and kept in step by refreshSocialLinks in js/nav.js, so all
     that is left needing them here is showError below — the message shown when
     the mailing list cannot be reached, which ends with a live WhatsApp link so
     that someone who hits a wall still has a way to get in touch.

     That message is built at the moment it is needed and does not exist on the
     page beforehand, so it cannot be written out in the HTML. */
  function urlFor(id) {
    if (id !== 'whatsapp') { return ''; }
    var wa = cfg.whatsapp || {};
    return 'https://wa.me/' + (wa.number || '') +
           (wa.askMessage ? '?text=' + encodeURIComponent(wa.askMessage) : '');
  }

  function isReady(id) {
    if (id !== 'whatsapp') { return false; }
    return isSet(cfg.whatsapp && cfg.whatsapp.number);
  }


  /* ======================================================================
     PART 2 — THE SUBSCRIBE FORM
     ====================================================================== */

  var form = $('[data-subscribe-form]');
  var input = $('[data-subscribe-input]');
  var button = $('[data-subscribe-button]');
  var status = $('[data-subscribe-status]');
  var trap = $('[data-subscribe-trap]');

  /* A real check, not just "does it contain an @". Rejects spaces, a
     missing name, a missing domain, and a domain with no dot in it. */
  function looksLikeEmail(value) {
    return /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(value.trim());
  }

  function showMessage(kind, node) {
    if (!status) { return; }
    status.className = 'subscribe__status subscribe__status--' + kind;
    status.innerHTML = '';
    if (typeof node === 'string') {
      status.textContent = node;
    } else if (node) {
      status.appendChild(node);
    }
  }

  function clearMessage() {
    if (!status) { return; }
    status.className = 'subscribe__status';
    status.textContent = '';
  }

  function setSending(sending) {
    if (!button || !input) { return; }
    button.disabled = sending;
    input.disabled = sending;
    button.textContent = sending
      ? (subCfg.sendingLabel || 'Sending…')
      : (subCfg.buttonLabel || 'Subscribe');
  }

  /* The whole form is replaced, so there is no empty box sitting there
     inviting a second go. */
  function showSuccess() {
    var wrap = document.createElement('p');
    wrap.className = 'subscribe__status subscribe__status--success';
    wrap.innerHTML = '<span class="subscribe__check">' + iconSVG('check') + '</span>';

    var words = document.createElement('span');
    words.textContent = subCfg.successMessage || "Thanks — you're on the list.";
    wrap.appendChild(words);

    if (form) { form.remove(); }
    var note = $('[data-subscribe-note]');
    if (note) { note.remove(); }
    if (status) {
      status.replaceWith(wrap);
    }
  }

  /* The failure message ends with a live WhatsApp link, so someone who
     hits a wall still has a way to reach us. */
  function showError() {
    var wrap = document.createDocumentFragment();
    wrap.appendChild(document.createTextNode(
      subCfg.errorMessage || 'Something went wrong. Please try again, or message us on '
    ));

    var link = document.createElement('a');
    link.textContent = 'WhatsApp';
    link.href = urlFor('whatsapp');
    if (isReady('whatsapp')) {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    } else {
      link.classList.add('link--pending');
      link.addEventListener('click', function (e) { e.preventDefault(); });
    }
    wrap.appendChild(link);
    wrap.appendChild(document.createTextNode('.'));

    var holder = document.createElement('span');
    holder.appendChild(wrap);
    showMessage('error', holder);
  }

  function onSubmit(event) {
    /* Always stop the browser doing its own thing — the page must never
       reload out from under the visitor. */
    event.preventDefault();

    /* The spam trap. A person never sees this box, so if it has anything in
       it, a machine filled it in. Show the same thank-you a person would
       get and quietly send nothing. */
    if (trap && trap.value !== '') {
      showSuccess();
      return;
    }

    var email = (input.value || '').trim();

    if (!looksLikeEmail(email)) {
      showMessage('error', subCfg.invalidMessage || 'Enter a valid email address');
      input.focus();          /* keep what they typed — do not clear it */
      return;
    }

    /* The address is fine, so any complaint about the last one must go —
       otherwise "Enter a valid email address" would sit there contradicting
       a perfectly good address. */
    clearMessage();

    if (!isSet(subCfg.endpoint)) {
      console.warn(
        'Subscribe form is not connected yet. Set `subscribe.endpoint` in ' +
        'js/data/site-config.js to your form service address.'
      );
      return;
    }

    setSending(true);

    fetch(subCfg.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({ email: email })
    })
      .then(function (response) {
        if (!response.ok) { throw new Error('Request failed'); }
        showSuccess();
      })
      .catch(function () {
        setSending(false);
        showError();
      });
  }

  function setUpSubscribe() {
    /* The heading, the note, the button label and the placeholder are all in
       index.html and were being overwritten here with the identical strings
       from the config — no visible change, and one more way for the two copies
       to drift. Only the form's behaviour is set up from here now. */
    if (!form) { return; }

    /* No form service set up yet: mark the button and block the send, but
       leave everything else working so the layout can still be checked. */
    if (!isSet(subCfg.endpoint) && button) {
      button.classList.add('link--pending');
    }

    form.addEventListener('submit', onSubmit);
  }


  /* ======================================================================
     PART 3 — THE REST
     ====================================================================== */
  /* WHAT IS LEFT OF renderRest.

     The blurb, the two column headings, the tagline, the brand name and the
     footer links were all in index.html already, and this function was
     overwriting each of them with the identical string from the config. That
     bought nothing and risked the two copies disagreeing, so those setText
     calls have gone.

     Two things genuinely belong here:

       - THE YEAR, taken from the clock so the copyright line is right every
         January without anyone remembering. The HTML carries a year too, so
         the line is never missing one; this keeps it current.

       - THE LOGO, swapped from the hand-drawn placeholder to the real
         picture only once the browser confirms it loaded — so a missing or
         slow file leaves the placeholder rather than a broken image. */
  function renderRest() {
    if (typeof applyBrandMark === 'function') {
      /* alt is empty on purpose: the words "Ever Invites" sit right beside
         it, and announcing the brand twice in a row is just noise. */
      applyBrandMark(document.querySelector('[data-footer-logo]'), 'footer__mark', '');
    }

    setText('[data-footer-year]',
      '© ' + new Date().getFullYear() + ' ' +
      (cfg.brand.legalName || cfg.brand.name) + '. All rights reserved.');
  }


  /* Three separate safety nets: a bad social address cannot stop the
     subscribe form working, and neither can stop the copyright appearing. */
  runSection('the copyright year and logo', renderRest);
  runSection('the subscribe form', setUpSubscribe);

}());
