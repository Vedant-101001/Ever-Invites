/* ==========================================================================
   SAFETY.JS  —  stops one small mistake taking the whole site down
   --------------------------------------------------------------------------
   site-config.js is the file you are meant to edit, so it is the file most
   likely to get a typo in it. This file does two things about that:

     1. runSection() — each part of the page is built inside its own safety
        net. If the FAQ breaks, the footer still appears, and the console
        says in plain words which part failed and why. Before this, one
        stray character could leave the whole page blank.

     2. checkSettings() — reads through your settings once when the page
        loads and points out anything that looks wrong: a phone number with
        a space in it, a web address missing its https://, something still
        left as TODO. These are notes, never blockers. The page always
        loads; the console just tells you what to look at.

   This file must load BEFORE site-config.js, so that its safety net is
   already in place even if the settings file itself has a typo.
   ========================================================================== */

/* Runs one part of the page inside a safety net.

   `label` is what a person would call that part — "the menu", "the FAQ" —
   so the console message names something recognisable rather than a
   function name. */
function runSection(label, build) {
  try {
    build();
  } catch (error) {
    console.error(
      'EverInvites: ' + label + ' could not be built, so that part of the ' +
      'page is missing. Everything else still works.\n' +
      'The reason given was: ' + error.message + '\n' +
      'This is almost always a typo in js/data/site-config.js.'
    );
  }
}


(function () {
  'use strict';

  /* ======================================================================
     THE CHECKS
     Each one takes a value, decides whether it looks wrong, and if so says
     so in words rather than in code.
     ====================================================================== */

  var notes = [];

  function note(key, message) {
    notes.push('  • ' + key + ' — ' + message);
  }

  function checkNumber(number) {
    if (number === undefined || number === null) { return; }
    if (number === 'TODO') {
      note('whatsapp.number', 'still says TODO, so every WhatsApp button is switched off');
      return;
    }
    if (!/^[0-9]+$/.test(String(number))) {
      note('whatsapp.number',
        'has something in it that is not a digit ("' + number + '"). ' +
        'It needs the country code and the number run together, with no ' +
        'plus sign, no spaces and no dashes — like 918369415211');
    }
  }

  function checkAddress(key, value) {
    if (typeof value !== 'string' || value === '') { return; }
    if (value === 'TODO' || value.indexOf('#TODO') === 0) {
      note(key, 'is still a placeholder, so that link is switched off on the page');
      return;
    }
    if (value.indexOf('https://') !== 0) {
      note(key,
        'does not start with https:// — paste the whole web address, ' +
        'including the https:// at the front (currently "' + value + '")');
    }
  }

  function checkEmail(value) {
    if (typeof value !== 'string' || value === '') { return; }
    if (value === 'TODO') {
      note('social.email', 'still says TODO, so the email icon is switched off');
      return;
    }
    if (value.indexOf('mailto:') !== -1) {
      note('social.email',
        'has "mailto:" in it. Leave that off — just the address on its ' +
        'own, like hello.everinvites@gmail.com. The site adds the rest.');
    }
    if (value.indexOf('@') === -1) {
      note('social.email', 'does not have an @ in it, so it is not a valid email address');
    }
  }


  /* ======================================================================
     READ THROUGH THE SETTINGS ONCE
     ====================================================================== */
  function checkSettings() {

    /* The worst case first: the settings file did not load at all. That
       means a typo somewhere in it — a missing comma, a curly quote, an
       apostrophe inside a single-quoted word. */
    if (typeof SITE_CONFIG === 'undefined') {
      console.error(
        'EverInvites: js/data/site-config.js did not load, so nothing on the ' +
        'page can be built.\n' +
        'There is a typo somewhere in that file. To find it, open a terminal ' +
        'in the project folder and run:\n\n' +
        '    node --check js/data/site-config.js\n\n' +
        'It will name the exact line. Look at that line and the two above it.'
      );
      return;
    }

    var cfg = SITE_CONFIG;
    notes = [];

    if (cfg.whatsapp) { checkNumber(cfg.whatsapp.number); }

    if (cfg.social) {
      ['instagram', 'facebook', 'youtube', 'pinterest'].forEach(function (key) {
        checkAddress('social.' + key, cfg.social[key]);
      });
      checkEmail(cfg.social.email);
    }

    if (cfg.subscribe) {
      checkAddress('subscribe.endpoint', cfg.subscribe.endpoint);
    }

    if (Array.isArray(cfg.templates)) {
      cfg.templates.forEach(function (template, i) {
        checkAddress('templates[' + i + '].previewUrl', template.previewUrl);
      });
    }

    if (notes.length) {
      console.warn(
        'EverInvites — ' + notes.length + ' thing' + (notes.length === 1 ? '' : 's') +
        ' to look at in js/data/site-config.js:\n' + notes.join('\n') +
        '\n\nNone of these stop the site working. They are just settings ' +
        'that are not finished yet.'
      );
    } else {
      console.log('EverInvites: all settings look complete and correctly formatted.');
    }
  }

  /* Deferred scripts all finish before this fires, so by now the settings
     have been read and every section has had its turn. */
  document.addEventListener('DOMContentLoaded', checkSettings);

}());
