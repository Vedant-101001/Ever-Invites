/* ==========================================================================
   SITE-CONFIG.JS  —  THE ONLY FILE YOU NEED TO EDIT TO CHANGE WORDS OR LINKS
   --------------------------------------------------------------------------
   Everything a non-technical person might want to change lives in here:
   the brand name, the tagline, the hero wording, the button label, the menu
   links, the social links, and (later) the list of templates.

   ⚠  OPEN THIS FILE IN A PLAIN-TEXT EDITOR — VS Code, Notepad, Notepad++.
      NEVER in Word, Google Docs, WhatsApp, Notes or any chat app.

      Those apps silently "improve" your quote marks, turning straight ones
      (' and ") into curly ones (' ' and " "). They look almost identical on
      screen, but the site cannot read curly quotes, and one of them stops
      this entire file loading — which blanks every section of the page at
      once. The same goes for pasting text THROUGH one of those apps on its
      way here.

   HOW TO EDIT SAFELY
   - Only change the text INSIDE the quote marks: 'like this'.
     The words go between the quotes. Never in front of the name.
         RIGHT:  instagram: 'https://instagram.com/everinvites7/',
         WRONG:  https://instagram.com/everinvites7/ instagram: 'TODO',
   - Keep every comma and every quote mark exactly where it is.
   - Save the file and refresh the page in the browser. That is the whole
     process — there is nothing to build, compile or upload first.

   IF THE PAGE GOES BLANK after you edit this file, you have a typo. Open a
   terminal in the project folder and run:

       node --check js/data/site-config.js

   It names the exact line. Check that line and the two above it. The
   browser console will tell you the same thing in plainer words.

   Note on the format: this is a plain global object rather than a modern
   "ES module" on purpose. It means index.html works when you simply
   double-click it, with no local web server needed.
   ========================================================================== */

const SITE_CONFIG = {

  /* ------------------------------------------------------------------
     BRAND
     ------------------------------------------------------------------ */
  brand: {
    name: 'Ever Invites',
    // The one-word form, used in the footer's copyright line
    legalName: 'EverInvites',

    // The ribbon mark that sits to the left of "Ever Invites", in both the
    // navbar and the footer. Written down once here, so changing the logo
    // is a one-line edit. If this file is ever missing or misspelled, the
    // hand-drawn placeholder mark shows instead — never a broken image.
    markSrc: 'assets/logo/logo mark.png',
    // The picture's real size in pixels, used to reserve exactly the right
    // space so nothing on the page jumps as it loads.
    markWidth: 128,
    markHeight: 128,
    // The small letter-spaced line under the logo, and at the bottom of the menu
    tagline: 'Invite · Impress · Inspire',
    logoAlt: 'EverInvites'
  },

  /* ------------------------------------------------------------------
     WHATSAPP — the one place your number is written down
     Used by the "Buy now" button on every template card AND by the
     WhatsApp icon in the menu. Change it here and both update.
     ------------------------------------------------------------------ */
  whatsapp: {
    // Digits only, country code included. No +, no spaces, no dashes.
    number: "918369415211",
    buyMessage: "Hi EverInvites! I'd like to buy the {{template}} template. Could you share the next steps?",
    askMessage: "Hi EverInvites! I have a question about your invitations."
  },

  /* ------------------------------------------------------------------
     HERO — the first screen a visitor sees
     ------------------------------------------------------------------ */
  hero: {
    eyebrow: 'Invite · Impress · Inspire',
    heading: 'Ever Invites',
    description:
      "EverInvites brings India's celebrations online — weddings, birthdays, " +
      'festivals, and every occasion, all beautifully designed and deeply ' +
      'personal. Choose a template that speaks to you, share your details, and ' +
      'we take it from there — no editing, no guesswork, no stress. We ' +
      'personalise it ourselves and deliver it ready to share. Because we ' +
      "believe the best invitations don't just tell people where to be; they " +
      'make them want to be there.',
    ctaLabel: 'Choose template',
    ctaHref: '#templates'
  },

  /* ------------------------------------------------------------------
     TOP NAVBAR LINKS
     The three links that sit inline in the bar on desktop. They disappear
     once you scroll past the hero, leaving the logo and the menu button.
     ------------------------------------------------------------------ */
  topNav: [
    { label: 'Home',       href: '#top' },
    { label: 'Invitation', href: '#templates' },
    { label: 'About',      href: '#about' }
  ],

  /* ------------------------------------------------------------------
     HAMBURGER MENU LINKS
     The full navigation, inside the slide-in panel.
     Add or remove a line here and the menu updates itself.
     ------------------------------------------------------------------ */
  menuNav: [
    { label: 'Home',      href: '#top' },
    { label: 'Templates', href: '#templates' },
    { label: 'Process',   href: '#process' },
    { label: 'Features',  href: '#features' },
    { label: 'FAQ',       href: '#faq' },
    { label: 'About Us',  href: '#about' }
  ],

  /* ------------------------------------------------------------------
     THE "COMING SOON" TICKER
     The scrolling strip below the hero. Add, remove or reorder the items
     here and the ticker updates itself — the HTML never needs touching.
     ------------------------------------------------------------------ */
  comingSoon: {
    label: "We're working on",
    items: [
      'Wedding Invitation',
      'Birthday Invitation',
      'Engagement Invitation',
      'Baby Shower Invitation',
      'Festival Invitation'
    ]
  },

  /* ------------------------------------------------------------------
     THE TEMPLATES SECTION HEADING
     ------------------------------------------------------------------ */
  templatesSection: {
    eyebrow: 'Available now',
    heading: 'Choose your template'
  },

  /* ------------------------------------------------------------------
     HOW IT WORKS — the three steps
     The numbers 1, 2, 3 are NOT written down anywhere. They come from the
     order of this list, so if you ever add a fourth step here, the circle,
     the number and the connecting line all extend by themselves.
     ------------------------------------------------------------------ */
  process: {
    eyebrow: 'Simple Process',
    heading: 'How It Works',
    lead: 'From template to sharable invitation in 3 easy steps',
    steps: [
      {
        title: 'Choose Your Template',
        body: 'Take your time, browse our collection and pick the design that ' +
              'matches your celebration — weddings, birthdays, festivals, and more.'
      },
      {
        title: 'Buy & Share Details',
        body: 'Click "Buy Now" to start a WhatsApp chat, complete your payment, ' +
              'and share your event details directly with our team — no forms, ' +
              'no back-and-forth.'
      },
      {
        title: 'Get Your Invitation',
        body: 'We take care of the rest. We personalize your template with your ' +
              "details, location & photos. You'll get a beautiful, ready-to-share " +
              'link — built to send instantly on WhatsApp, wherever your guests are.'
      }
    ],
    cta: {
      label: 'Choose template',
      href: '#templates'
    }
  },

  /* ------------------------------------------------------------------
     WHY EVERINVITES — the seven feature cards
     Each "icon" below is the short name of a drawing in js/icons.js. To
     change a picture, change that one word — the wording stays put.
     ------------------------------------------------------------------ */
  features: {
    eyebrow: 'Why EverInvites',
    heading: 'Built for Every Celebration',
    lead: 'Everything you need, nothing you have to figure out',
    items: [
      {
        icon: 'envelope-check',
        title: 'Done For You',
        body: 'Choose your favorite template and simply share your event details. ' +
              'We handle all the personalization and deliver it ready to share.'
      },
      {
        icon: 'calendar-range',
        title: 'Ready in 2–4 Days',
        body: 'Your personalized invitation is designed and delivered within ' +
              '2–4 days. Fast, simple, and ready for your celebration.'
      },
      {
        icon: 'door-ajar',
        title: 'Interactive & Alive',
        body: 'From door-swing reveals to scratch cards and live countdowns, every ' +
              "invite feels interactive. It's more than an invitation — it's an " +
              'experience.'
      },
      {
        icon: 'temple-arch',
        title: 'Rooted in Tradition, Made for Today',
        body: 'We blend authentic Indian elements with modern, elegant design. ' +
              'Traditional charm meets a fresh contemporary look.'
      },
      {
        icon: 'tag-rupee',
        title: 'Affordable, No Compromise',
        body: 'Get a beautifully personalized invitation without the premium price ' +
              'tag. Great design should be accessible to every celebration.'
      },
      {
        icon: 'phone-chat',
        title: 'WhatsApp-Ready, Mobile-First',
        body: 'Every invitation is designed to look stunning on mobile screens. ' +
              'Share it instantly on WhatsApp, where your guests already are.'
      },
      {
        icon: 'language-toggle',
        title: 'Available in Your Native Language',
        body: 'Your invitation is built in English and your native language, so ' +
              'every guest reads it in the words that feel like home. A simple ' +
              'toggle lets them switch, right there in the invitation.'
      }
    ],
    cta: {
      label: 'Choose template',
      href: '#templates'
    }
  },

  /* ------------------------------------------------------------------
     FREQUENTLY ASKED QUESTIONS
     One entry here = one row on the page. Add a thirteenth question and it
     appears in the list AND in the hidden summary that Google reads, with
     nothing else to change. The two can never fall out of step, because
     they are both built from this one list.

     "q" is the question, "a" is the answer. Nothing is numbered — an
     accordion is not a sequence, so the order is simply the order below.
     ------------------------------------------------------------------ */
  faq: {
    eyebrow: 'Common Questions',
    heading: 'Frequently Asked Questions',
    items: [
      {
        q: 'Do I need to design or edit anything myself?',
        a: 'No. You choose a template and share your event details with us — our ' +
           'team personalizes everything and delivers it ready to share.'
      },
      {
        q: 'How long does it take to receive my invitation?',
        a: 'Your personalized invitation is delivered as a ready-to-share link ' +
           'within 2–4 days.'
      },
      {
        q: 'Do I or my guests need any software or coding knowledge to use this?',
        a: "None at all. You don't touch any editor — we handle the entire " +
           'personalization process for you.'
      },
      {
        q: 'Will this open like a website?',
        a: 'Yes, your invitation is a fully functional webpage — it opens instantly ' +
           'in any browser, no app or download required.'
      },
      {
        q: 'Can I request changes after I receive my invitation?',
        a: 'Yes, we include up to 1–2 rounds of revisions — perfect for fixing a ' +
           'spelling, date, or small detail.'
      },
      {
        q: 'How long does the invitation link stay live?',
        a: 'Your invitation stays live for 30 days after your event date, giving ' +
           'guests plenty of time to revisit it.'
      },
      {
        q: 'Can I add background music to my invitation?',
        a: "Not yet, due to copyright restrictions on music — but we're actively " +
           'working on offering this soon.'
      },
      {
        q: 'How do I share my invitation with guests?',
        a: 'Simply share the link on WhatsApp, SMS, or any platform — no printing ' +
           'or attachments needed.'
      },
      {
        q: 'Do you make fully custom designs?',
        a: 'Not at the moment — you choose from our existing template collection, ' +
           'and we personalize it fully with your details.'
      },
      {
        q: 'Do I need to buy a domain name for my invitation?',
        a: 'No, your invitation link is hosted by us — no domain purchase needed.'
      },
      {
        q: 'Is this cheaper than paper invitations?',
        a: 'Yes, digital invitations save you on printing, delivery, and last-minute ' +
           'reprint costs — all while looking just as elegant.'
      },
      {
        q: 'What information do I need to share to get started?',
        a: 'Basic event details like names, date, venue, photos and any specific ' +
           'preferences — shared directly with us over WhatsApp.'
      }
    ],
    closing: {
      heading: 'Still have a question?',
      ctaLabel: 'Chat on WhatsApp'
    }
  },

  /* ------------------------------------------------------------------
     SOCIAL LINKS
     One address each. Both the menu and the footer read from this list, so
     an address is only ever written down once.

     WhatsApp is not here — it is built from the `whatsapp.number` at the
     top of this file.

     Anything still saying 'TODO' is deliberately dead: it is blocked from
     opening and drawn with a dashed orange outline on the page, so you can
     see at a glance which accounts are not wired up yet. Replace it with a
     real address and the outline disappears on its own.
     ------------------------------------------------------------------ */
  social: {
    instagram: "https://www.instagram.com/everinvites7/",
    facebook:  "https://www.facebook.com/share/1DAU6kQCik/",
    youtube:   "https://www.youtube.com/channel/UCsuwVNAlBIJDiHATxEypwHQ",
    pinterest: "https://pin.it/3aOawUiYu",
    email:     "hello.everinvites@gmail.com"
  },

  /* ------------------------------------------------------------------
     THE FOOTER
     ------------------------------------------------------------------ */
  footer: {
    blurb: "Digital invitations for India's celebrations, personalised by " +
           'hand and ready to share.',
    followHeading: 'Follow us',
    contactHeading: 'Contact us',
    links: [
      { label: 'Templates', href: '#templates' },
      { label: 'Process',   href: '#process' },
      { label: 'FAQ',       href: '#faq' }
    ]
  },

  /* ------------------------------------------------------------------
     THE SUBSCRIBE BOX
     There is no server behind this site, so the form hands the address to
     an outside form service. Sign up with one (Formspree, Brevo,
     MailerLite...), create a form, and paste the address it gives you into
     `endpoint` below.

     NEVER paste an API key, token or password here. Everything in this
     folder is readable by anyone who opens the page. If a service asks you
     for a secret key rather than a plain form address, it is the wrong
     service for this site — tell me and I will suggest another.
     ------------------------------------------------------------------ */
  subscribe: {
    // TODO: paste the form address from your form service here
    endpoint: 'TODO',
    heading: 'Get new templates in your inbox',
    buttonLabel: 'Subscribe',
    placeholder: 'your@email.com',
    note: "We'll only email when there's a new template. Unsubscribe anytime.",
    invalidMessage: 'Enter a valid email address',
    sendingLabel: 'Sending…',
    successMessage: "Thanks — you're on the list.",
    errorMessage: 'Something went wrong. Please try again, or message us on '
  },

  /* ==================================================================
     TEMPLATES
     ------------------------------------------------------------------
     THIS IS THE LIST THAT BUILDS THE CARDS ON THE PAGE.

     One entry here = one card on the site. To add a new template months
     from now, copy an existing block, paste it below the last one, change
     the details, and save. You never touch the HTML, the CSS or the
     JavaScript — the new card appears, styled and working, by itself.

     What each line means:
       id            a short unique nickname, lowercase, no spaces
       name          the name customers see on the card
       occasion       what it is for (used later for filtering)
       phoneImage     the picture of the invitation on a phone. Put images in
                      assets/templates/. Leave it as '' and a tidy placeholder
                      is shown instead.
       phoneImageWebp the same picture in the smaller WebP format. Modern
                      browsers use this one; the PNG above is the fallback.
       phoneImageAlt  a description of the picture, for screen readers
       previewUrl    where "Preview" goes — the live demo
       isAvailable   true if it is on sale today

     There is no "buy" address to fill in. The "Buy now" button opens a
     WhatsApp chat with the message already written, built automatically
     from the `whatsapp` settings at the top of this file.

     Any address still starting with '#TODO' is deliberately dead: it is
     blocked from opening and drawn with a dashed orange outline on the
     page, so you cannot forget about it. Replace it with the real web
     address and the outline disappears on its own.
     ================================================================== */
  templates: [
    {
      id: 'bappas-blessing',
      name: "Bappa's Blessing",
      occasion: 'Ganesh Chaturthi',
      phoneImage:     'assets/templates/bappas-blessing-phone.png',
      phoneImageWebp: 'assets/templates/bappas-blessing-phone.webp',
      phoneImageAlt:  "Bappa's Blessing invitation shown on a phone",
      // TODO: replace with the live demo web address
      previewUrl: '#TODO-preview-bappas-blessing',
      // What it costs. When the offer ends, delete the priceOriginal and
      // offerLabel lines and the card goes back to showing one clean price
      // with no crossed-out figure and no orange offer line.
      price:         "₹1,000",
      priceOriginal: "₹2,000",
      offerLabel:    "50% off — festive offer",
      isAvailable: true
    },
    {
      id: 'ganesh-utsav',
      name: 'Ganesh Utsav',
      occasion: 'Ganesh Chaturthi',
      phoneImage:     'assets/templates/ganesh-utsav-phone.png',
      phoneImageWebp: 'assets/templates/ganesh-utsav-phone.webp',
      phoneImageAlt:  'Ganesh Utsav invitation shown on a phone',
      // TODO: replace with the live demo web address
      previewUrl: '#TODO-preview-ganesh-utsav',
      price:         "₹1,000",
      priceOriginal: "₹2,000",
      offerLabel:    "50% off — festive offer",
      isAvailable: true
    }
  ]

};
