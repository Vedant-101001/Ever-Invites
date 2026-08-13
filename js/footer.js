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
     PART 1 — THE SIX SOCIAL MARKS
     ====================================================================== */

  /* Which marks go in which column, and what a screen reader should say. */
  var FOLLOW = [
    { id: 'facebook',  label: 'EverInvites on Facebook' },
    { id: 'instagram', label: 'EverInvites on Instagram' },
    { id: 'youtube',   label: 'EverInvites on YouTube' },
    { id: 'pinterest', label: 'EverInvites on Pinterest' }
  ];

  var CONTACT = [
    { id: 'whatsapp', label: 'Message us on WhatsApp' },
    { id: 'email',    label: 'Email EverInvites' }
  ];

  /* Works out where a mark should point. WhatsApp is built from the shared
     number with the same enquiry message the FAQ button uses; email becomes
     a mailto:; the rest come straight from the config. */
  function urlFor(id) {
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

  function isReady(id) {
    if (id === 'whatsapp') {
      return isSet(cfg.whatsapp && cfg.whatsapp.number);
    }
    return isSet((cfg.social || {})[id]);
  }

  function buildTile(item) {
    var link = document.createElement('a');
    link.className = 'social-tile social-tile--' + item.id;
    link.href = urlFor(item.id);
    link.setAttribute('aria-label', item.label);
    link.innerHTML = iconSVG(item.id, 'footer-' + item.id);

    /* Email opens the visitor's own mail app, so it must stay in this tab.
       Everything else goes to another site, so it opens in a new one. */
    if (item.id !== 'email') {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    }

    /* Not set up yet: dead on purpose, and marked so you can see which */
    if (!isReady(item.id)) {
      link.classList.add('link--pending');
      link.setAttribute('aria-disabled', 'true');
      link.addEventListener('click', function (event) {
        event.preventDefault();
      });
    }

    return link;
  }

  function renderSocials() {
    [['[data-follow-row]', FOLLOW], ['[data-contact-row]', CONTACT]].forEach(function (pair) {
      var host = $(pair[0]);
      if (!host) { return; }
      host.innerHTML = '';
      pair[1].forEach(function (item) {
        host.appendChild(buildTile(item));
      });
    });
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
    setText('[data-subscribe-heading]', subCfg.heading);
    setText('[data-subscribe-note]', subCfg.note);
    if (button) { button.textContent = subCfg.buttonLabel || 'Subscribe'; }
    if (input && subCfg.placeholder) { input.placeholder = subCfg.placeholder; }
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
  function renderRest() {
    setText('[data-footer-blurb]', footerCfg.blurb);
    setText('[data-follow-heading]', footerCfg.followHeading);
    setText('[data-contact-heading]', footerCfg.contactHeading);
    setText('[data-footer-tagline]', cfg.brand.tagline);
    setText('[data-footer-brand-name]', cfg.brand.name);

    /* Same logo, same one setting. alt is empty on purpose here: the words
       "Ever Invites" sit right beside it, and a screen reader announcing the
       brand twice in a row is just noise. */
    applyBrandMark(document.querySelector('[data-footer-logo]'), 'footer__mark', '');

    /* Taken from today's date, so it is right every January without anyone
       remembering to change it. */
    setText('[data-footer-year]',
      '© ' + new Date().getFullYear() + ' ' +
      (cfg.brand.legalName || cfg.brand.name) + '. All rights reserved.');

    var host = $('[data-footer-links]');
    if (host && Array.isArray(footerCfg.links)) {
      host.innerHTML = '';
      footerCfg.links.forEach(function (item) {
        var a = document.createElement('a');
        a.className = 'footer__link';
        a.href = item.href;
        a.textContent = item.label;
        host.appendChild(a);
      });
    }
  }


  /* Three separate safety nets: a bad social address cannot stop the
     subscribe form working, and neither can stop the copyright appearing. */
  runSection('the footer wording and links', renderRest);
  runSection('the footer social icons', renderSocials);
  runSection('the subscribe form', setUpSubscribe);

}());
