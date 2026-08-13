/* ==========================================================================
   ICONS.JS  —  every drawing on the site, in one place
   --------------------------------------------------------------------------
   No icon library, no font, no downloads. Every picture is simply text in
   this file, so it costs nothing to load and can never fail to appear.

   There are three groups:
     1. the seven feature drawings   (Why EverInvites)
     2. the six social marks         (the footer, and the menu)
     3. two small interface marks    (the FAQ's + and the menu's close)

   Everything on the site reads from here, so each glyph is defined exactly
   once. Change a drawing and it changes everywhere it appears.

   HOW TO USE ONE
     iconSVG('instagram', 'footer')

   The second argument only matters for Instagram, which contains a gradient.
   A gradient needs a name of its own, and two things on the same page can't
   share a name — so pass something short describing where it's being drawn
   ('menu', 'footer') and each copy gets its own.

   HOUSE RULES for the seven feature drawings, so they read as one family:
     - the same 24 x 24 grid, outline only, 1.5 stroke, rounded ends
     - colour comes from `currentColor`, so they recolour from
       css/01-tokens.css and never from here

   The social marks are a different thing: they are other companies' logos,
   so they are drawn as solid shapes exactly as those companies draw them.
   ========================================================================== */

var ICONS = (function () {
  'use strict';

  /* Shared attributes for the seven feature drawings — written once so no
     icon can drift out of step with the others. */
  var LINE = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
             'stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" ' +
             'aria-hidden="true" focusable="false"';

  /* ...and for the solid brand marks. */
  var SOLID = 'viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"';

  function line(paths) { return '<svg ' + LINE + '>' + paths + '</svg>'; }
  function solid(paths) { return '<svg ' + SOLID + '>' + paths + '</svg>'; }

  return {

    /* ==================================================================
       1. THE SEVEN FEATURE DRAWINGS
       ================================================================== */

    /* Done For You — an envelope with a check mark resting on it. The
       envelope's lower-right corner is left open so the tick sits on it
       rather than floating alongside. */
    'envelope-check': line(
      '<path d="M21 11.5V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h8"/>' +
      '<path d="m2.6 7.2 8.3 5.6a2 2 0 0 0 2.2 0L21.4 7.2"/>' +
      '<path d="m15.8 18.2 2 2 4.2-4.2"/>'
    ),

    /* Ready in 2-4 Days — a calendar page with a short run of days marked.
       The marker's rounded ends make it read as a span, not a crossing-out. */
    'calendar-range': line(
      '<path d="M4 6.5A1.5 1.5 0 0 1 5.5 5h13A1.5 1.5 0 0 1 20 6.5v12a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5z"/>' +
      '<path d="M4 9.5h16"/>' +
      '<path d="M8.5 3v3.4"/>' +
      '<path d="M15.5 3v3.4"/>' +
      '<path d="M7.8 14.6h6.6"/>'
    ),

    /* Interactive & Alive — a door standing ajar with a sparkle at its edge.
       The leaf is narrower top and bottom so it reads as swinging towards
       you rather than as a second rectangle. */
    'door-ajar': line(
      '<path d="M3.2 21h17.6"/>' +
      '<path d="M9 21V4.6a1 1 0 0 1 1-1h7.4a1 1 0 0 1 1 1V21"/>' +
      '<path d="M9 5.6 4.6 8v10.6L9 20.4"/>' +
      '<path d="M21 4.4v3"/>' +
      '<path d="M19.5 5.9h3"/>'
    ),

    /* Rooted in Tradition — a temple arch with a finial on top. The lightest
       drawing of the set, on purpose: it sits between two busier ones. */
    'temple-arch': line(
      '<path d="M4.4 20.6h15.2"/>' +
      '<path d="M6.6 20.6v-7.4a5.4 5.4 0 0 1 10.8 0v7.4"/>' +
      '<path d="M12 7.8V5.2"/>' +
      '<path d="m12 2.2 1.3 1.5L12 5.2 10.7 3.7z"/>'
    ),

    /* Affordable — a price tag with a rupee mark inside. The rupee is
       deliberately simplified to two bars and a leg; a fully drawn one turns
       to mud at this size. */
    'tag-rupee': line(
      '<path d="M20.7 12.9 12.9 20.7a1.7 1.7 0 0 1-2.4 0l-7-7a1.7 1.7 0 0 1-.5-1.2V4.7A1.7 1.7 0 0 1 4.7 3h7.8c.5 0 .9.2 1.2.5l7 7a1.7 1.7 0 0 1 0 2.4z"/>' +
      '<path d="M7.4 7.4h.01"/>' +
      '<path d="M10.6 9.4h4.2"/>' +
      '<path d="M10.6 11.7h4.2"/>' +
      '<path d="m11.2 11.7 3.4 3.6"/>'
    ),

    /* WhatsApp-Ready, Mobile-First — a plain phone with a chat bubble on it.
       Deliberately NOT the WhatsApp logo. That trademark is only used where
       a link genuinely opens WhatsApp; using it as decoration would be a
       different thing entirely. */
    'phone-chat': line(
      '<path d="M7 2.6h10a2 2 0 0 1 2 2v14.8a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4.6a2 2 0 0 1 2-2z"/>' +
      '<path d="M10.4 18.6h3.2"/>' +
      '<path d="M8.6 7.2h6.8a1 1 0 0 1 1 1v3.6a1 1 0 0 1-1 1h-3.1L9.6 15.3v-2.5H8.6a1 1 0 0 1-1-1V8.2a1 1 0 0 1 1-1z"/>'
    ),

    /* Available in Your Native Language — two overlapping speech bubbles:
       the same message, said twice, in two languages.

       Deliberately NOT a globe, which says "international" rather than
       "your own language", and deliberately with nothing written inside
       them — letterforms turn to mush at 22px, and any script chosen would
       be picking a favourite among the languages this is meant to serve. */
    'language-toggle': line(
      /* The front bubble, drawn whole, with its tail bottom-right. */
      '<path d="M11 9h8a2.4 2.4 0 0 1 2.4 2.4v4.2A2.4 2.4 0 0 1 19 18h-.4v3l-3.4-3H11a2.4 2.4 0 0 1-2.4-2.4v-4.2A2.4 2.4 0 0 1 11 9Z"/>' +
      /* The one behind it, drawn only where it is not hidden — it starts and
         finishes exactly on the front bubble's edges, so it reads as tucking
         behind rather than crossing over. */
      '<path d="M15 9V5.4A2.4 2.4 0 0 0 12.6 3H5A2.4 2.4 0 0 0 2.6 5.4v4.2A2.4 2.4 0 0 0 5 12h.6v3l3-3"/>'
    ),

    /* Multiple Designs — three cards stacked and offset. Only the front one
       is drawn whole; the two behind show as corners.
       No longer used on the page, but kept here in case it is wanted again. */
    'layers': line(
      '<path d="M2.6 11a2 2 0 0 1 2-2h7.8a2 2 0 0 1 2 2v7.4a2 2 0 0 1-2 2H4.6a2 2 0 0 1-2-2z"/>' +
      '<path d="M6.3 8.4V7.2a2 2 0 0 1 2-2H16a2 2 0 0 1 2 2v7.4a2 2 0 0 1-2 2h-1.2"/>' +
      '<path d="M10 4.8V3.6a2 2 0 0 1 2-2h7.4a2 2 0 0 1 2 2V11a2 2 0 0 1-2 2h-1.2"/>'
    ),


    /* ==================================================================
       2. THE SIX SOCIAL MARKS
       Other companies' logos, drawn the way those companies draw them.
       Each takes its colour from whatever it sits in, except Instagram,
       which carries its own four-colour gradient.
       ================================================================== */

    /* Facebook — the bare "f". Not the blue disc: a filled circle would
       swamp the tile next to Instagram's fine outline. */
    facebook: solid(
      '<path d="M14.2 22V13.2h2.95l.44-3.42H14.2V7.6c0-.99.28-1.66 1.7-1.66h1.8V2.87c-.31-.04-1.39-.14-2.64-.14-2.6 0-4.39 1.59-4.39 4.51v2.54H7.7v3.42h2.97V22z"/>'
    ),

    /* Instagram — the camera outline with the official 45-degree gradient.
       {{uid}} is replaced with a unique name each time it is drawn, because
       two gradients on one page may not share a name. */
    instagram:
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">' +
      '<defs><linearGradient id="ig-{{uid}}" x1="0%" y1="100%" x2="100%" y2="0%">' +
      '<stop class="ig-stop-1" offset="0%"/>' +
      '<stop class="ig-stop-2" offset="45%"/>' +
      '<stop class="ig-stop-3" offset="70%"/>' +
      '<stop class="ig-stop-4" offset="100%"/>' +
      '</linearGradient></defs>' +
      '<path fill="url(#ig-{{uid}})" d="M12 0C8.74 0 8.333.015 7.053.072 5.775.132 4.905.333 4.14.63c-.789.306-1.459.717-2.126 1.384S.935 3.35.63 4.14C.333 4.905.131 5.775.072 7.053.012 8.333 0 8.74 0 12s.015 3.667.072 4.947c.06 1.277.261 2.148.558 2.913.306.788.717 1.459 1.384 2.126.667.666 1.336 1.079 2.126 1.384.766.296 1.636.499 2.913.558C8.333 23.988 8.74 24 12 24s3.667-.015 4.947-.072c1.277-.06 2.148-.262 2.913-.558.788-.306 1.459-.718 2.126-1.384.666-.667 1.079-1.335 1.384-2.126.296-.765.499-1.636.558-2.913.06-1.28.072-1.687.072-4.947s-.015-3.667-.072-4.947c-.06-1.277-.262-2.149-.558-2.913-.306-.789-.718-1.459-1.384-2.126C21.319 1.347 20.651.935 19.86.63c-.765-.297-1.636-.499-2.913-.558C15.667.012 15.26 0 12 0zm0 2.16c3.203 0 3.585.016 4.85.071 1.17.055 1.805.249 2.227.415.562.217.96.477 1.382.896.419.42.679.819.896 1.381.164.422.36 1.057.413 2.227.057 1.266.07 1.646.07 4.85s-.015 3.585-.074 4.85c-.061 1.17-.256 1.805-.421 2.227-.224.562-.479.96-.899 1.382-.419.419-.824.679-1.38.896-.42.164-1.065.36-2.235.413-1.274.057-1.649.07-4.859.07-3.211 0-3.586-.015-4.859-.074-1.171-.061-1.816-.256-2.236-.421-.569-.224-.96-.479-1.379-.899-.421-.419-.69-.824-.9-1.38-.165-.42-.359-1.065-.42-2.235-.045-1.26-.061-1.649-.061-4.844 0-3.196.016-3.586.061-4.861.061-1.17.255-1.814.42-2.234.21-.57.479-.96.9-1.381.419-.419.81-.689 1.379-.898.42-.166 1.051-.361 2.221-.421 1.275-.045 1.65-.06 4.859-.06zm0 3.678a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm7.846-10.405a1.441 1.441 0 0 1-2.88 0 1.44 1.44 0 0 1 2.88 0z"/>' +
      '</svg>',

    /* YouTube — the rounded play button. evenodd is what keeps the triangle
       a real hole rather than a white shape painted on top, which matters
       because the tile behind it is not pure white. */
    youtube:
      '<svg viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd" aria-hidden="true" focusable="false">' +
      '<path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>' +
      '</svg>',

    /* Pinterest — the bare "P" with its tail, without the enclosing circle. */
    pinterest: solid(
      '<path d="M12.32 2.4C6.98 2.4 4.3 6.02 4.3 9.05c0 1.83.72 3.46 2.26 4.07.25.1.48 0 .55-.28.05-.19.17-.66.22-.86.07-.27.04-.36-.16-.6-.44-.52-.72-1.19-.72-2.14 0-2.76 2.13-5.23 5.54-5.23 3.02 0 4.68 1.79 4.68 4.18 0 3.14-1.44 5.8-3.58 5.8-1.18 0-2.06-.94-1.78-2.1.34-1.38.99-2.87.99-3.86 0-.89-.49-1.63-1.5-1.63-1.19 0-2.15 1.19-2.15 2.79 0 1.02.36 1.71.36 1.71l-1.44 5.9c-.43 1.75-.06 3.9-.03 4.11.02.13.19.16.27.06.11-.14 1.5-1.83 1.97-3.53.13-.48.77-2.94.77-2.94.38.71 1.5 1.34 2.69 1.34 3.54 0 5.94-3.14 5.94-7.35 0-3.18-2.77-6.19-6.96-6.19z"/>'
    ),

    /* WhatsApp — the real trademark. Only ever used where a link genuinely
       opens WhatsApp: the menu, the FAQ button, and the footer. */
    whatsapp: solid(
      '<path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884a9.82 9.82 0 0 1 6.988 2.896 9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.886-9.885 9.886m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/>'
    ),

    /* Email — a plain envelope. */
    email: solid(
      '<path d="M2 5.5A2.5 2.5 0 0 1 4.5 3h15A2.5 2.5 0 0 1 22 5.5v13a2.5 2.5 0 0 1-2.5 2.5h-15A2.5 2.5 0 0 1 2 18.5v-13Zm2.9-.5L12 10.75 19.1 5H4.9ZM20 7.13l-7.38 5.98a1 1 0 0 1-1.24 0L4 7.13V18.5a.5.5 0 0 0 .5.5h15a.5.5 0 0 0 .5-.5V7.13Z"/>'
    ),


    /* ==================================================================
       3. SMALL INTERFACE MARKS
       ================================================================== */

    /* The + at the end of an FAQ row. On open, only the upright stroke
       turns, so the plus quietly becomes a minus. */
    plus:
      '<svg class="faq__icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" ' +
      'stroke-width="1.5" stroke-linecap="round" aria-hidden="true" focusable="false">' +
      '<path d="M3.5 10h13"/>' +
      '<path class="faq__icon-bar" d="M10 3.5v13"/>' +
      '</svg>',

    /* The × that closes the menu. */
    close:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" ' +
      'stroke-linecap="round" aria-hidden="true" focusable="false">' +
      '<path d="M6 6l12 12M18 6L6 18"/></svg>',

    /* The four-pointed sparkle from the logo mark. Used between the ticker
       items, on a template card's offer line, and on the placeholder shown
       when a template has no screenshot yet. Drawn with curved sides so the
       points taper, rather than being a plus sign with straight edges. */
    star:
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">' +
      '<path d="M12 0C12.5 6.2 17.8 11.5 24 12 17.8 12.5 12.5 17.8 12 24 ' +
      '11.5 17.8 6.2 12.5 0 12 6.2 11.5 11.5 6.2 12 0Z"/></svg>',

    /* A small check, for the "you're on the list" message. */
    check:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      '<path d="m4 12.5 5.2 5.2L20 7"/></svg>'
  };

}());


/* Fetches a drawing ready to drop into the page.

   `where` is only needed for Instagram: its gradient needs a name of its
   own, and two gradients on the same page may not share one. Pass a short
   word describing where it is being drawn — 'menu', 'footer' — and each
   copy gets its own name. */
function iconSVG(name, where) {
  var svg = ICONS[name];
  if (!svg) { return ''; }
  return svg.replace(/\{\{uid\}\}/g, where || 'a');
}


/* Swaps the hand-drawn placeholder mark for the real logo picture.

   Used by both the navbar and the footer, so the logo is only named in one
   place — brand.markSrc in js/data/site-config.js.

   The order here matters. The placeholder is already on the page, and the
   real picture only replaces it once the browser confirms it has actually
   loaded. So if the file is missing, misspelled, or slow, the placeholder
   simply stays where it is. There is no moment at which a broken-image icon
   can appear, and nothing shifts position while waiting.

     holder    the element currently holding the placeholder
     alt       what a screen reader should say. Pass '' where the words
               "Ever Invites" already sit right next to it, so the brand is
               not announced twice. */
function applyBrandMark(holder, className, alt) {
  if (!holder || typeof SITE_CONFIG === 'undefined') { return; }

  var brand = SITE_CONFIG.brand || {};
  if (!brand.markSrc) { return; }

  var img = new Image();
  img.className = className;
  img.alt = alt || '';
  /* The real pixel size, so the browser reserves the right space up front
     and the wordmark beside it never jumps. */
  if (brand.markWidth) { img.width = brand.markWidth; }
  if (brand.markHeight) { img.height = brand.markHeight; }

  img.onload = function () {
    holder.replaceWith(img);
  };
  /* onerror needs no handler: doing nothing leaves the placeholder showing,
     which is exactly what should happen. */

  img.src = brand.markSrc;
}
