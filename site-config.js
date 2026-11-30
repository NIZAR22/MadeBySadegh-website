/**
 * site-config.js
 *
 * Single source of truth for one client's site. Every client project created
 * from this template edits ONLY this file (plus the images in public/images/)
 * for business details. That keeps template upgrades easy (components never
 * change per client) and stops one client's details leaking into another
 * client's site.
 *
 * This copy is Made By Sadegh's own site (madebysadegh.work): websites,
 * automation, AI and care plans for small businesses, nothing else. The
 * gallery doubles as the portfolio of live client sites.
 *
 * Rules for this file:
 * - Every value still waiting for real client data carries a to-do marker
 *   (one of the two capitalised marker words listed in scripts/check-site.ps1),
 *   in the value itself or in a comment on the same line, so the check script
 *   can list anything that was missed. Remove the marker comment once the
 *   value is real.
 * - Review text is pasted verbatim from the review site. Never invent or
 *   paraphrase reviews.
 * - Licensing and insurance claims stay off until the client confirms them
 *   in writing (see the Licensing section below).
 *
 * CommonJS (module.exports) rather than an ES module so that vue.config.js
 * (Node, at build time) and the Vue components (webpack, in the browser) can
 * both read the same file.
 */
const SITE = {
  // ---- Launch status ----
  // false = PREVIEW: the site can go live so the client can see it and decide,
  // even with to-do markers and placeholder images left. The check script
  // reports those as warnings instead of failures, search engines are told not
  // to index the page (noindex meta tag, robots.txt "Disallow: /", no JSON-LD,
  // sitemap.xml or llms.txt), and if the EmailJS keys aren't real yet the form
  // asks visitors to call or text instead of sending.
  // true = LAUNCH: everything is strict. Every marker and placeholder image
  // fails the check, the quote-form keys must be real or the build stops, and
  // the page is indexable. Only an explicit true counts.
  launchReady: true,
  // Small "Preview" ribbon in the corner while launchReady is false. Off by
  // default so the preview looks finished when shown to the client; never
  // shown once launchReady is true.
  showPreviewBadge: false,

  // ---- Identity ----
  businessName: 'Made By Sadegh',
  ownerName: 'Sadegh Hajiazimi',
  // Empty on purpose (owner's decision, 2026-11-29): "Made to work." shows
  // only in the hero (hero.tagline), not under the name in the header, the
  // phone menu and the footer, where it repeated on the first phone screen.
  tagline: '',
  // What the business does, in a few words. Used in llms.txt and the no-JavaScript fallback.
  industryNoun: 'websites, automation and AI for small businesses',
  // Material Design Icons name (https://pictogrammers.com/library/mdi/) used
  // for the project-type field of the quote form (and for the Services menu
  // entry if nav.services below has no icon), so no trade-specific icon is
  // hard-coded in a component.
  industryIcon: 'mdi-laptop',
  // Empty on purpose: the About section prints "<value> years of experience"
  // under its heading, and no figure has been confirmed for this site.
  yearsExperience: '',

  // ---- Logo ----
  // SVG or PNG in public/images/. alt stays empty because the business name
  // is printed right next to the logo; repeating it would make screen readers
  // announce the name twice.
  // The header slot is a 40x40 square beside the business name, on navy.
  // retro-app-icon.svg is the retro set's "3 Icon/MBS-retro-app-icon.svg"
  // (orange rounded square, navy rocket): it reads on the navy header.
  logo: { src: 'images/retro-app-icon.svg', alt: '' },
  // Footer badge (optional key, see TEMPLATE-CHANGES.md): the retro badge
  // ("1 Badge/MBS-retro-badge.svg"), whose mustard starburst reads on the
  // navy footer. alt empty: the name is printed below it.
  footerLogo: { src: 'images/retro-badge.svg', alt: '' },
  // Extra icons (optional key, see TEMPLATE-CHANGES.md): the 32px PNG
  // favicon and the 512px app icon for site.webmanifest. favicon.ico,
  // favicon.svg and apple-touch-icon.png in public/ are the retro set's too.
  icons: { favicon32: 'favicon-32.png', appIcon512: 'images/app-icon-512.png' },

  // ---- Contact ----
  phoneDisplay: '(407) 873-8425',
  phoneHref: 'tel:+14078738425',
  smsHref: 'sms:+14078738425',
  email: 'madebysadegh@gmail.com',
  hours: 'Mon–Sat, by appointment. Call, text or email.',

  // ---- Location ----
  // "City, ST": the part after the last comma becomes the state in the
  // search-engine data. The contact map centres on this city (or on the
  // street address when showStreetAddress is true); while it still has a
  // to-do marker the map shows the whole US instead.
  baseCity: 'Palm Bay, FL',
  postalCode: '32907',
  // The business runs from the owner's home, so the street is never shown:
  // the map centres on Palm Bay with no pin, "Get Directions" goes to the
  // city, and the JSON-LD leaves the street out.
  showStreetAddress: false,
  // Deliberately empty (not just hidden): the home street must never be
  // stored in a public repo. scripts/blocklist.txt also blocks its name.
  streetAddress: '',
  serviceArea: ['Palm Bay', 'Melbourne', 'West Melbourne', 'Malabar', 'Viera', 'Rockledge',
    'Cocoa', 'Satellite Beach', 'Indialantic', 'Melbourne Beach', 'Titusville'],
  // The business serves Brevard County only. The towns feed local search
  // (JSON-LD areaServed), the Service Area section, the footer and the
  // quote form's City list.
  serviceAreaSummary: 'Proudly serving small businesses across Brevard County.',
  // One sentence under the business name in the footer, e.g. "Websites and
  // online booking for local restaurants".
  footerDescription: 'Websites, automation and AI for small businesses.',

  // ---- Licensing / trust ----
  // Licensing claims are legally sensitive (e.g. Florida statute 489.103
  // forbids unlicensed businesses advertising as contractors), so they're OFF
  // by default and only appear when explicitly confirmed.
  isLicensed: false,
  licenseNumber: '', // Shown in the footer only when isLicensed is true and this is set.
  isInsured: false,
  // Enforced by scripts/check-site.ps1 when isLicensed is false: none of these
  // words may appear in visible copy, alt text or meta tags. Matching is
  // case-insensitive and whole-word, and each entry also catches its plural
  // and -ed/-ing forms ('license' catches licenses, licensed and licensing;
  // 'permit' catches permits and permitted). Trade names are listed with
  // their activity word (plumber and plumbing) because an unlicensed site
  // mustn't advertise those trades at all.
  // Added for this site: 'wire' (catches wiring/wired) and both spellings of
  // low voltage. Kept as a guard against copy that drifts into describing
  // regulated electrical work, a claim this business can't make.
  restrictedWords: ['contractor', 'license', 'plumber', 'plumbing',
    'electrician', 'electrical', 'roofer', 'roofing', 'permit',
    'wire', 'low-voltage', 'low voltage'],
  // Exact phrases exempt from the restricted-word check, e.g. a sentence that
  // describes other people rather than the business ('family friends who
  // were contractors'). Matched case-insensitively before the word check, and
  // every one is printed in the check output so exemptions stay visible.
  // Keep this list short and specific: never add a bare restricted word.
  allowedPhrases: [],

  // ---- Search engines and link previews ----
  // Address the site is published at, with a trailing slash. Used for the
  // canonical link, Open Graph tags, sitemap.xml, robots.txt and llms.txt.
  // Set to the custom domain from the start: the site is noindex until
  // launch, and the canonical/OG URLs should never point at github.io.
  siteUrl: 'https://madebysadegh.work/',
  seo: {
    // About 50-60 characters: "<Service> in <City, ST> | <Business name>"
    title: 'Websites, Automation & AI | Made By Sadegh, Palm Bay FL',
    // About 150 characters: services, area and the call to action
    description: 'Websites that bring in leads, automation that saves hours, and AI receptionists for small businesses. Based in Palm Bay, serving Brevard County.',
    // 1200x630 image in public/images/ for Facebook, texts and other link previews
    // Cream card: retro badge on the left, retro wordmark on the right
    ogImage: 'images/og-image.jpg'
  },
  // Schema.org type for the search-engine data. Must match what the business
  // can legally claim, e.g. ProfessionalService rather than a type that
  // implies a licence the business doesn't hold.
  schemaType: 'ProfessionalService',

  // ---- Links ----
  // Empty strings (or values still containing a to-do marker) hide the
  // matching buttons, so nothing links to a wrong profile.
  // The business's Facebook page: the "Connect With Us" button in the
  // Contact section. Empty hides it. The feed module (modules.facebookFeed)
  // only loads once this is a finished link with no to-do marker.
  facebookUrl: '', // Open item 1 in OPEN-ITEMS.md: no Facebook page yet
  // Round "Follow Us" buttons in the footer, in this order. Add Instagram and
  // others as more entries, e.g.
  //   { name: 'Instagram', url: 'https://www.instagram.com/...', icon: 'mdi-instagram' }
  // icon is a Material Design Icons name. An empty list hides "Follow Us".
  social: [], // Open item 2 in OPEN-ITEMS.md: LinkedIn and Facebook
  googleReviewsUrl: '',
  googleWriteReviewUrl: '',
  thumbtackUrl: '',
  // One summary per review site, e.g. { source: 'Google', value: '4.8', count: 25, url: 'https://...' }
  // Empty: the hero trust line adds nothing, and the JSON-LD never carries
  // ratings anyway (see build/site-build.js).
  ratings: [], // Open item 3 in OPEN-ITEMS.md: only real ratings, once there are reviews

  // ---- Theme ----
  // Fed into the Vuetify theme and the CSS custom properties at build time.
  // scripts/check-site.ps1 checks these pairs against WCAG AA (4.5:1):
  // text and muted on background and surface, onPrimary on primary,
  // onAccent on accent, and accentText on background and surface.
  // Retro "Space Coast '62" palette (DESIGN.md). Measured ratios:
  // onPrimary/primary 12.43, onAccent/accent 4.81, accentText 5.27
  // (background) / 6.09 (surface), text 12.43+, muted 7.71+.
  theme: {
    primary: '#0F2A44', // Navy: header, footer, outlines, text
    onPrimary: '#F4ECD8', // Cream text on navy
    accent: '#F26B1D', // Rocket orange: buttons only (with onAccent text only)
    // Navy, not white: navy on this orange is 4.81:1 (passes AA), paper is 2.99:1 (fails)
    onAccent: '#0F2A44',
    // Rust for links, the hero tagline and small accent text. #A83F16 rather
    // than the style guide's #B8461A (4.54:1 on cream) for a safer margin.
    accentText: '#A83F16',
    background: '#F4ECD8', // Cream page background
    surface: '#FFFDF7', // Paper: cards and alternating sections
    text: '#0F2A44', // Body text
    muted: '#3B4A5A', // Secondary text
    headingFont: 'Bowlby One SC', // Headings, buttons and short labels only
    bodyFont: 'Inter', // Everything people read
    // Optional keys (see TEMPLATE-CHANGES.md, "Retro restyle keys"):
    // Bowlby One SC only exists at 400; asking Google for 500-700 would
    // fail the whole font request, and the browser would fake a bold
    headingWeight: 400,
    // The hero tagline "Made to work." only
    accentFont: 'Yellowtail',
    // Closer to Bowlby's heavy shape than the template's Arial Narrow, and
    // no Arial anywhere on the site (DESIGN.md: Arial is for emails only)
    fontFallbacks: { heading: 'Impact, sans-serif', body: "system-ui, -apple-system, 'Segoe UI', sans-serif" },
    // Decoration only, never text: mustard (active-menu underline, footer
    // edge, sparkles) and teal (section title bars, trust-point bullets)
    decorative: '#E8B04B',
    decorativeAlt: '#2E8C88',
    // Navy outline + hard offset shadow on buttons and cards
    buttonStyle: 'ink',
    cardStyle: 'ink',
    // Navy ring on light backgrounds, cream on navy: orange fails 3:1 on cream
    focusRing: 'contrast',
    // Body text 17px+, Bowlby labels 14px+ (DESIGN.md reading rules)
    typeScale: 'readable'
  },

  // ---- Phone menu ----
  // Optional key (see TEMPLATE-CHANGES.md): a Text button beside Call Now
  // in the drawer, so texting is one tap away on a phone
  menu: { textButton: true },

  // ---- Wording ----
  // Optional key (see TEMPLATE-CHANGES.md): the components' fixed wording in
  // the first person, because this is a one-person business (PRODUCT.md:
  // "I" and "me", never "we" or "us"). '' hides a small line.
  ui: {
    text: {
      'fab.callLabel': 'Call Sadegh at {phone}',
      'callBar.textLabel': 'Text Sadegh at {phone}',
      'hero.trustLabel': 'Why customers choose me',
      'contact.title': 'Contact Me',
      'contact.callTitle': 'Call Me',
      // "Click to call" is wrong on a phone, where people tap
      'contact.callHint': '',
      'contact.textLink': 'or text me',
      'contact.emailTitle': 'Email Me',
      // "Click to email" dropped: the card title already says "Email Me"
      'contact.emailHint': '',
      // '' hides the line under "Contact Me": it only repeated the title
      'contact.lead': '',
      'services.lead': 'What I can help you with',
      'why.title': 'Why work with me',
      // Was "We come to you": web and automation work is remote
      'contact.locationValue': '',
      'quote.lead': 'Tell me about your project and I\'ll get back to you within 1 business day.',
      'quote.successSooner': 'Need to reach me sooner?',
      'quote.phoneHint': 'So I can call or text you back',
      'quote.messageHint': 'What needs doing, anything I should know',
      'quote.privacy': 'I only use your details to reply to your request.',
      'quote.textUs': 'Text me'
    }
  },

  // ---- Page order ----
  // Optional key (see TEMPLATE-CHANGES.md): the work right after the
  // services, so proof comes before the longer sections. 'why' gives the
  // "why choose" point its own section here.
  layout: {
    sectionOrder: ['services', 'gallery', 'why', 'about', 'serviceArea', 'quoteForm', 'contact']
  },

  // Optional keys (see TEMPLATE-CHANGES.md): a home-based remote business
  // needs no map or directions, and the Brevard line and town list are
  // said once, in the Service Area section
  // showLocation: false drops the "Based in Palm Bay" card: nothing to do
  // there for a remote business, and Palm Bay is said in the hero, Why
  // Choose and Service Area
  contact: { showMap: false, showAreaSummary: false, showLocation: false },
  // Optional key (see TEMPLATE-CHANGES.md): no floating call button while
  // the hero's "Call or text" button is on screen, so there are never two
  // call buttons at once and it doesn't cover the Services heading
  floatingCall: { hideWhileHeroCall: true },
  // Optional key (see TEMPLATE-CHANGES.md): on phones (600px and below) a
  // bar with equal Call and Text buttons replaces the round button. It
  // hides while the hero's call button is on screen; desktop is unchanged.
  mobileCallBar: true,
  footer: { showServiceArea: false },

  // ---- Menu ----
  // Label and Material Design Icons name for each menu entry, used in the
  // header, the phone menu drawer and nowhere else. Entries only appear
  // when their section is switched on below (Home always shows). Pick
  // icons that suit the trade, e.g. mdi-mower for lawn care.
  nav: {
    home: { label: 'Home', icon: 'mdi-home' },
    services: { label: 'Services', icon: 'mdi-laptop' },
    // The gallery section is used as the portfolio
    projects: { label: 'Portfolio', icon: 'mdi-briefcase-outline' },
    about: { label: 'About', icon: 'mdi-account' },
    reviews: { label: 'Reviews', icon: 'mdi-star' },
    // The quote form is used as "Start a project"
    quote: { label: 'Start a Project', icon: 'mdi-rocket-launch-outline' },
    contact: { label: 'Contact', icon: 'mdi-phone' }
  },

  // ---- Modules: turn sections on/off per client ----
  modules: {
    services: true,
    // Used as the portfolio: projects with url + image render as linked
    // screenshot cards (see TEMPLATE-CHANGES.md).
    gallery: true,
    about: true, // "Meet the owner" section.
    // Off until there are real testimonials (ask Tru Lawns and Southern and Sons).
    reviews: false,
    // Off until a Facebook page exists.
    facebookFeed: false,
    quoteForm: true, // Used as "Start a project".
    serviceArea: true,
    contact: true
  },

  // ---- Content ----
  hero: {
    h1: 'Websites that work as hard as you do.',
    // Optional key (see TEMPLATE-CHANGES.md): one line under the headline,
    // in theme.accentFont (Yellowtail)
    tagline: 'Made to work.',
    sub: 'A Palm Bay software developer from the manufacturing world, building websites and automation for local businesses.',
    // No photo on this site: an empty value skips the <img> and the dark
    // overlay.
    image: '',
    // Optional keys (see TEMPLATE-CHANGES.md): a light cream hero with the
    // retro badge beside the text (decorative, alt=""), instead of the old
    // navy hero with a faint orbit pattern behind the text
    tone: 'light',
    art: 'images/retro-badge.svg',
    // Hidden on phones: shown above the headline it pushed the Call or text
    // button off the first screen at 390x844. The header icon carries the
    // brand there.
    artOnPhones: 'hidden',
    // Optional button overrides (see TEMPLATE-CHANGES.md). Calling or
    // texting counts as much as the form (PRODUCT.md), so the second button
    // is the number itself. tel: rather than sms:, because every phone can
    // call; the drawer, floating button and contact cards also offer texting.
    primaryCta: { label: 'Start a project', href: '#quote', icon: 'mdi-rocket-launch-outline' },
    secondaryCta: { label: 'Call or text (407) 873-8425', href: 'tel:+14078738425', icon: 'mdi-phone' },
    // Short trust points shown under the headline. Licensing (when allowed by
    // the flags above) and the ratings are added automatically after these.
    // None of these repeats a Why Choose point below
    trustItems: ['Palm Bay local', 'Month-to-month care plans', 'Every project quoted up front']
  },
  // Services grid (optional key, see TEMPLATE-CHANGES.md): at most 2 cards
  // per row, so 4 cards show as 2 + 2 instead of 3 + 1 (4 in a row was too
  // cramped at 1280px)
  // hideSingleGroupTitle (optional key): the one group's title only repeated
  // "Services", so it's left out and the service names become the h3s
  services: { maxColumns: 2, hideSingleGroupTitle: true },
  // Services grouped under headings. icon is a Material Design Icons name.
  // One group only; its title isn't shown (services.hideSingleGroupTitle)
  // but stays filled in case a second group is ever added.
  serviceGroups: [
    {
      title: 'Websites, Automation & AI',
      items: [
        { name: 'Websites That Work', description: 'Fast, mobile-friendly sites with a lead form that sends every inquiry straight to your inbox.', icon: 'mdi-monitor-cellphone' },
        { name: 'Business Automation', description: 'Forms, follow-ups, invoicing and scheduling that run on their own.', icon: 'mdi-cog-sync-outline' },
        { name: 'AI Receptionist & Assistants', description: 'An AI assistant that answers your calls and questions 24/7, takes messages, and texts you when something needs you.', icon: 'mdi-robot-outline' },
        // The template has no pricing section, so the one confirmed price
        // lives in this description. Starter Website and Automation prices
        // aren't set, so they appear nowhere ("custom quote" by default).
        // Open item 4 in OPEN-ITEMS.md: Starter Website and Automation "from" prices
        { name: 'Website Care Plans', description: 'Hosting, updates, backups and small changes handled every month. $150/month includes 2 hours of updates and changes; extra time is $75/hour. Month to month.', icon: 'mdi-calendar-sync-outline' }
      ]
    }
  ],
  servicesFootnote: 'Not sure what you need? Send me a quick description and I\'ll tell you straight.',
  // Optional key (see TEMPLATE-CHANGES.md): the note's request becomes a
  // real link to the project form
  servicesFootnoteLink: { text: 'Send me a quick description', href: '#quote' },
  // "Why choose us" points. A licensing point is added automatically only
  // when the licensing flags allow it.
  // The three real differentiators (owner's wording, 2026-11-29). The hero
  // trust items were changed at the same time so none of these repeats.
  whyChooseUs: [
    { icon: 'mdi-account-check-outline', title: 'One Person, Start to Finish', description: 'The person you talk to is the person who builds it. No handoffs, no ticket system.' },
    { icon: 'mdi-factory', title: 'Built to Factory Standards', description: 'I spent years building software that tracks machines and production data, where systems have to run every day. Your website gets the same care.' },
    { icon: 'mdi-map-marker-outline', title: 'Local and Reachable', description: 'I\'m in Palm Bay. Call or text me directly.' }
  ],
  // Section wording for the gallery (optional keys, see TEMPLATE-CHANGES.md)
  gallery: {
    title: 'Portfolio',
    lead: 'Sites I\'ve built and look after.',
    // Optional key: every project is a Website, so the label said nothing
    hideSingleCategory: true
  },
  // Before/after photos: 1200x900 (4:3) JPEGs in public/images/projects/.
  // category drives the filter buttons; alt describes the job, and the slider
  // adds "Before:" / "After:" in front of it.
  // Portfolio screenshots are 1600x900 desktop captures of each homepage.
  galleryImageSize: { width: 1600, height: 900 },
  // Portfolio: one entry per live site. url + image make each one a linked
  // screenshot card. Descriptions say only what was built: no results,
  // numbers or invented outcomes.
  projects: [
    // The real client first: the strongest proof for a repair-shop owner
    {
      title: 'Southern and Sons Small Engine Repair',
      category: 'Website',
      description: 'Small engine repair shop website, kept up to date on a monthly care plan.',
      url: 'https://southernandsons.com',
      image: 'images/portfolio/02-southern-and-sons.jpg',
      alt: 'Southern and Sons Small Engine Repair homepage'
    },
    {
      // A signed client (owner, 2026-11-29); the site is still being built,
      // so the visible tag (optional key) says so
      title: 'Tru Lawns: website and Google Business Profile',
      label: 'In progress',
      // Optional key: no link (screenshot or "Visit site") until the new
      // site is live; the preview build isn't something to send people to
      hideLink: true,
      category: 'Website',
      description: 'Website, quote form and an AI receptionist plan.',
      // Still the GitHub Pages build: trulawnsfl.com serves the old
      // WordPress site until the new one goes live there.
      // Open item 5 in OPEN-ITEMS.md: switch to trulawnsfl.com and drop hideLink once live
      url: 'https://nizar22.github.io/TruLawns-website/',
      image: 'images/portfolio/01-tru-lawns.jpg',
      alt: 'Tru Lawns website homepage'
    }
    // Open item 6 in OPEN-ITEMS.md: Luke's Handyman & Remodeling, once live (steps there)
  ],
  // Owner photo: 800x1000 (4:5) JPEG. Blank lines in text start new paragraphs.
  about: {
    // Open item 7 in OPEN-ITEMS.md: a real headshot (Orbit can stay beside it)
    // Orbit, the mascot, instead of a headshot (owner's decision). photoAlt
    // (optional key) says what it really is, never "a photo of Sadegh".
    photo: 'images/orbit-full.svg',
    photoAlt: 'Orbit, the Made By Sadegh robot mascot',
    // Optional key: a small illustration, after the text on phones, so
    // Sadegh's own words come before the robot
    photoStyle: 'mascot',
    // Draft from the owner; he'll edit it.
    text: 'I\'m Sadegh. I\'ve spent years building software for manufacturing, the systems that track machines, parts and production data, so I know what it takes to make technology run reliably day after day.\n\n' +
      'Now I bring that to small businesses on the Space Coast: websites that bring in customers, automations that cut out busywork, and AI tools that answer when you can\'t.',
    // "Made to work." is a tagline, not a credential, and "Palm Bay Local"
    // repeated the hero's "Local to Palm Bay"
    badges: ['Manufacturing software developer'],
    // Optional key: Sadegh's own closing line, in Inter (Yellowtail stays
    // only in the hero, DESIGN.md One-Script Rule)
    // \u00A0 (no-break space) keeps "— Sadegh" together at any width
    signoff: 'When you call, you get me. I\'ll tell you straight what your business needs, and what it doesn\'t. —\u00A0Sadegh'
  },
  // Verbatim reviews only. source must match a ratings[].source to share its badge.
  // Empty until real testimonials arrive (modules.reviews is off).
  reviews: [],
  quoteForm: {
    // EmailJS and reCAPTCHA keys for this client. They end up in the public
    // JavaScript anyway (that's how EmailJS works), so they live here rather
    // than in secrets. SETUP.md explains how to create them; a production
    // build stops if any still contains a to-do marker.
    // The template is the NOTIFICATION template; its Auto-Reply tab sends
    // the customer's copy. The reCAPTCHA secret lives in EmailJS's template
    // settings, never here.
    emailjsPublicKey: 'FS7lqVI1sl8Q6eRg3',
    emailjsServiceId: 'service_n9f7nb9',
    emailjsTemplateId: 'template_xpfki8n',
    recaptchaSiteKey: '6LdLhDEuAAAAAM6X9WoTRZ6lS0lo41IZ92gLkPJv',
    projectTypes: [
      'New Website',
      'Website Redesign',
      'Automation (forms, email, invoicing, scheduling)',
      'AI Assistant or AI Receptionist',
      'Website Care Plan',
      'Other'
    ],
    // Wording overrides (optional keys, see TEMPLATE-CHANGES.md)
    title: 'Start a Project',
    submitLabel: 'Send My Project Details',
    // The size field is used as the budget; the form adds " (optional)".
    // EmailJS still receives it as {{project_size}}: label it "Budget" in
    // the EmailJS template.
    sizeLabel: 'Budget',
    // No street address field (optional key, see TEMPLATE-CHANGES.md): web
    // and automation work doesn't need the customer's street. City is enough.
    showAddress: false,
    // Optional keys (see TEMPLATE-CHANGES.md):
    // what happens next, right above the send button
    reassurance: 'I reply within 1 business day. Every project is quoted up front, no surprises.',
    // Budget, timeline and details under "Add more details (optional)"
    collapseOptional: true,
    // Fits at 390px; the form adds " (optional)"
    timelineLabel: 'Timeline',
    // A half-filled form survives a reload (this browser tab only)
    saveDraft: true,
    // No phone number needed from someone who asked for an email reply
    phoneOptionalForEmail: true,
    // Optional key: no reply method preselected, so the visitor picks one
    // and the phone is only required once they choose Call or Text
    preselectContact: false,
    // Orbit's avatar beside the section title (decorative)
    headingImage: 'images/orbit-avatar.svg',
    comingSoonText: 'Online requests are coming soon — call, text or email me at madebysadegh@gmail.com.',
    projectSizes: ['Under $1,000', '$1,000–$3,000', '$3,000+', 'Not sure yet'], // Empty hides the field.
    timelines: ['ASAP', 'Within a month', '1-3 months', 'Just planning'], // Empty hides the field.
    successMessage: 'Thanks! I\'ll get back to you within 1 business day. Need it sooner? Call or text (407) 873-8425.',
    // Photo attachments:
    //   'off'     no photo option
    //   'sms'     a "Text photos of your project" button (needs smsHref)
    //   'emailjs' photos resized in the browser and sent as attachments
    //             (needs EmailJS Professional or higher; see SETUP.md)
    // 'off': project details for web and automation work arrive as text, so
    // the form has no photo option and no "Text photos" button. The four
    // photo settings below are template defaults, unused while this is off.
    photoMode: 'off',
    maxPhotos: 5,
    photoMaxEdge: 1280, // Longest side in pixels after resizing
    photoQuality: 0.7, // JPEG quality 0-1
    // EmailJS Professional rejects requests over 2 MB; staying a little under
    // leaves room for the text fields and EmailJS's own envelope.
    maxRequestBytes: 1900000
  },
  analyticsId: '' // Google Analytics 4 ID (G-XXXXXXX). Empty = no analytics loaded.
}

module.exports = SITE
