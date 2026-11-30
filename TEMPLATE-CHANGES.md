# Template changes made in MadeBySadegh-website

Component changes made here that are meant to go back into `NIZAR22/nizar-starter-site` later. Every new key is **optional**: when it's missing, the component renders exactly as the template does today, so existing client sites are unaffected (with one deliberate exception, marked ⚠ below).

All of the keys are tested both ways (key present / key missing) in `tests/unit/components/OptionalKeys.spec.js`. The template's existing tests pass unchanged.

## Files to copy into the template

- `src/components/GallerySection.vue`
- `src/components/HeroSection.vue`
- `src/components/QuoteForm.vue`
- `src/components/ServicesSection.vue`
- `src/components/SiteFooter.vue`
- `build/site-build.js` (llms.txt service-area line only)
- `src/utils/quoteEmail.js` (new)
- `tests/unit/components/OptionalKeys.spec.js` (new)
- `tests/unit/utils/quoteEmail.spec.js` (new)
- `tests/unit/components/QuoteForm.spec.js` (one test added)
- `tests/unit/build/site-build.spec.js` (two tests added)

None of them read anything specific to this site.

## Keys

| File | Key | When missing (default) | When set | Why |
|---|---|---|---|---|
| GallerySection.vue | `projects[].url` + `projects[].image` | The project renders as a before/after slider | The project renders as a **portfolio card**: screenshot, title, category, optional `projects[].description`, and a "Visit site" button. Both links open in a new tab (`rel="noopener noreferrer"`). The screenshot link is out of the tab order, so keyboard users get one named link per card. Both keys are needed; with only one, the slider is used. Link cards and sliders can be mixed and share the category filters. | A web/automation business shows live sites, not before/after photos |
| GallerySection.vue | `gallery.title` | "Recent Projects" | Section heading | "Portfolio" etc. |
| GallerySection.vue | `gallery.lead` | "Drag the slider (or use the arrow keys) to compare before and after." | Line under the heading | The slider hint is wrong when there are no sliders |
| HeroSection.vue | `hero.primaryCta` `{ label, href, icon? }` | "Get a Free Quote" accent button to `#quote` (only when the quote form is on) | Replaces that button. It always shows, whatever the modules | Wording other than "free quote" (e.g. "Start a project") |
| HeroSection.vue | `hero.secondaryCta` `{ label, href, icon? }` | "Call (phone)" and "Text Us" outline buttons | **Replaces Call and Text** with one outline button, for a two-button hero. Calling and texting stay available through the floating call button, the drawer's Call Now button and the contact cards. | A second call to action such as "See my work" |
| HeroSection.vue | (incomplete CTA) | n/a | A CTA without both `label` and `href` is ignored, and the default buttons show | A half-filled value never renders an empty or dead button |
| HeroSection.vue | `hero.image` empty | ⚠ **Changed:** the black overlay used to render even with no photo, turning the primary colour almost black | The overlay only renders over a photo; with no photo the hero is the true primary colour | Plain brand-colour heroes. Sites with a photo are unchanged. |
| HeroSection.vue | `hero.pattern` | No pattern | A decorative `<img>` covering the hero behind the text (`alt=""`, `aria-hidden`, no pointer events). Keep the asset itself subtle; the component adds no opacity. | Brand motif without a photo |
| QuoteForm.vue | `quoteForm.title` | "Get a Free Quote" | Section heading | Non-quote businesses |
| QuoteForm.vue | `quoteForm.submitLabel` | "Request My Free Quote" | Submit button text while the form is connected. "Sending…" and the disabled preview label "Online quotes coming soon" are unchanged. | Same |
| QuoteForm.vue | `quoteForm.sizeLabel` | "Project size" | Label of the `projectSizes` field. " (optional)" is always appended, as on the other optional fields. The EmailJS variable is still `project_size`. | Use the field for budget |
| QuoteForm.vue | `quoteForm.comingSoonText` | "Online quotes are coming soon — call or text (phone) and we'll get right back to you." | Replaces that sentence in the preview notice. The notice's Call/Text buttons stay. | Mention email, or other wording |
| QuoteForm.vue | `quoteForm.showAddress` | `true`: "Street address (optional)" field beside City | Only an explicit `false` hides the field, and City then takes the full row (no empty half column). The EmailJS `address` param is still sent, as "Not given", and `details_html` skips the empty field. | Web and automation work never needs the customer's street |
| ServicesSection.vue | `services.maxColumns` | Cards at least 280px wide, as many per row as fit (4 cards in a 1160px container wrap 3 + 1) | A whole number of 1 or more: never more than that many cards per row, and cards may shrink to 240px so that many fit. Below that, rows wrap as usual (one card per row on phones). Any other value (0, 2.5, "4") is ignored. | Avoid a lone card on the last row. This site uses `2`: four cards in a row at 1280px left a ~155px text column. |
| SiteFooter.vue | `footerLogo` `{ src, alt? }` | No image in the footer | 96×96 image above the business name in the first column. `alt` defaults to `''` because the name is printed right below it. Use a version of the logo made for dark backgrounds. | Brand badge in the footer |

## Retro restyle keys (second batch)

Added for the retro restyle and the Impeccable critique fixes. Same rule: every key is optional, and a config without it renders exactly as before. Tested both ways in `tests/unit/components/OptionalKeysRetro.spec.js`, `tests/unit/utils/options.spec.js` and `tests/unit/build/site-build-options.spec.js`.

More files to copy into the template:

- `src/App.vue`
- `src/components/AboutSection.vue`, `ContactSection.vue`, `WhyChooseSection.vue` (new)
- `src/styles/style-options.css` (new, imported in `src/main.js`) and `src/styles/theme.css`
- `src/utils/site.js` (`uiText`, `sectionOrder`) and `src/utils/overlap.js` (new)
- `public/index.html` (two optional `<link>` tags)
- the three spec files above (new)

### Theme and build (`build/site-build.js`, `src/App.vue`, `src/styles/style-options.css`)

| Key | When missing (default) | When set | Why |
|---|---|---|---|
| `theme.headingWeight` (100–900) | Heading font loaded at 500/600/700; headings 700 | Google Fonts asked for that one weight only; `--font-heading-weight` used by every heading rule | Single-weight display faces (Bowlby One SC is 400 only). Google rejects the whole font request if a listed weight doesn't exist, and the browser would fake a bold. |
| `theme.accentFont` | Not loaded | Third Google Fonts family; `--font-accent` | One decorative line (`hero.tagline`) in a script face |
| `theme.fontFallbacks` `{ heading?, body? }` | `'Arial Narrow', Arial, sans-serif` / `system-ui, …, Arial, sans-serif` | Replaces that fallback list | A fallback closer to the brand face (Impact for Bowlby) |
| `theme.decorative` (hex) | Accent colour | `--color-decor`: active-menu underline, footer top edge, About badge ticks, heading sparkle | Decoration in a colour that isn't the button colour |
| `theme.decorativeAlt` (hex) | Accent colour | `--color-decor-alt`: bar under section titles, hero trust-point bullets | Same |
| `theme.buttonStyle: 'ink'` | Template buttons | Pill buttons with a 3px primary outline, 4px hard offset shadow, heading font at 16px; hover/focus moves 2px into the shadow (no movement under reduced motion). The desktop menu's quote link becomes a compact accent button. | Retro "sticker" look |
| `theme.cardStyle: 'ink'` | Template cards | 2px primary outline, 6px hard offset shadow, 12px corners. The form card loses its accent top edge, the services footnote its left bar, and form notices their left stripe (full status-colour border instead). Town pills get a 2px outline and 44px height. | Same; and no side-stripe borders |
| `theme.focusRing: 'contrast'` | Accent outline plus primary ring | 3px outline in the text colour (onPrimary on the header, footer and drawer head), 3px offset | A ring that is always ≥ 12:1 against what's behind it, when the accent is too light for a focus ring |
| `theme.typeScale: 'readable'` | Template sizes | Body 17px; leads 20px at 60ch; small print, field labels and messages 17px; card names and menu labels in the heading font (labels 14px); headline and section-title sizes from the design ramp | DESIGN.md reading rules |
| `theme.headingOrnament: 'sparkle'` | No ornament | Small four-point sparkle before each section title, in `--color-decor` | Optional brand flourish |
| `icons.favicon32` | No extra tag | `<link rel="icon" sizes="32x32">` to that PNG | PNG fallback icon |
| `icons.appIcon512` | No manifest | Build writes `site.webmanifest` (name, colours, the 512px icon) and links it | Android home-screen icon |

### Layout and content keys

| File | Key | When missing (default) | When set | Why |
|---|---|---|---|---|
| App.vue | `layout.sectionOrder` (names) | Template order | Sections below the hero in that order. Unknown names and repeats are ignored; unlisted sections follow in template order (so a module switched on later still shows). Backgrounds then alternate by position (`section--surface` / new `section--plain`). Listing `'why'` gives the "why choose" points their own section (`WhyChooseSection.vue`, h2 + h3s) and removes them from Services. | Put the portfolio right after services |
| App.vue | `menu.textButton: true` | Drawer has "Call Now" only | A "Text" button (sms:) beside Call Now, equal widths; label from `ui.text['menu.textLabel']`. Needs `smsHref`. | Texting reachable from the menu |
| several | `ui.text` map | Template wording | Overrides fixed strings, with `{phone}`, `{business}`, `{owner}` placeholders. Headings and labels ignore `''`; small lines (hints) can be hidden with `''`. Keys: `fab.callLabel`, `menu.textLabel`, `hero.trustLabel`, `contact.title`, `contact.callTitle`, `contact.callHint`, `contact.textLink`, `contact.emailTitle`, `contact.emailHint`, `contact.locationValue`, `quote.lead`, `quote.successSooner`, `quote.phoneHint`, `quote.messageHint`, `quote.privacy`, `quote.textUs`, `quote.moreDetails`, `services.lead` (Services lead), `why.title` (Why Choose title, in Services or its own section), `contact.lead` (replaces the whole "Get in touch with **name**" line) | First-person voice ("Call Me") for a one-person business |
| HeroSection.vue | `hero.tagline` | No line | One line under the H1 in `--font-accent` (or the heading font) | Script tagline |
| HeroSection.vue | `hero.tone: 'light'` | Primary-colour hero | Hero on the page background with text colours; tagline in accentText; outline buttons switch from white-on-dark to primary outline | Light illustrated hero |
| HeroSection.vue | `hero.art` (+ `hero.artOnPhones: 'hidden'`) | Single centred column | Decorative image (`alt=""`, `aria-hidden`) right of the text from 768px; small (112px) above the H1 on phones, or hidden. Title text shadow dropped. | Illustrated hero |
| HeroSection.vue | (markup) | — | The text now sits in a plain `<div class="hero__text">` wrapper. No styles apply to it without `hero.art`, so the hero looks the same. | Needed for the two-column layout |
| ServicesSection.vue | `services.hideSingleGroupTitle: true` | Every group shows its h3 | With exactly one group: no group title, and service names become h3 (no skipped heading level). Two or more groups: unchanged. | The one group title only repeated "Services" |
| GallerySection.vue | `projects[].label` | No label | A small pill (e.g. "Concept") above the card title | A concept screenshot mustn't read as a client site |
| AboutSection.vue | `about.photoAlt` | "<owner>, owner of <business>" | That alt text | The photo isn't always the owner (a mascot here) |
| AboutSection.vue | `about.photoStyle: 'mascot'` | 4:5 photo frame (up to 420px) before the text | An illustration layout: at most 220px wide (160px on phones), not cropped, and placed after the text on phones so the owner's own words come first | A mascot isn't the person; it shouldn't fill the phone screen under "Meet <owner>" |
| GallerySection.vue | `gallery.hideSingleCategory: true` | Category label under every card | Left out when all projects share one category; shown again as soon as there are two | "Website" under every card said nothing |
| ContactSection.vue | `contact.showMap: false` | Map and Get Directions | Both left out | Nobody visits a home-based remote business |
| ContactSection.vue | `contact.showAreaSummary: false` | serviceAreaSummary in the location card | Left out | Said once, in the Service Area section |
| SiteFooter.vue | `footer.showServiceArea: false` | Town list column and the summary line at the bottom | Both left out; Follow Us keeps its column if there are profiles, otherwise the grid has two columns | Same |
| QuoteForm.vue | `quoteForm.phoneOptionalForEmail: true` | Phone always required | Optional (label "Phone (optional)") when the reply method is Email; still checked for 10 digits if typed | Don't demand a number from someone who asked for email |
| QuoteForm.vue | `quoteForm.reassurance` | No line | One line above the send button | Say what happens next at the decision point |
| QuoteForm.vue | `quoteForm.collapseOptional: true` | Every field shown | Size/budget, timeline and details inside a native `<details>` "Add more details (optional)" toggle; project type gets its own row. A failed check on a hidden field opens the toggle before focusing it; a restored draft with optional values opens it. | Shorter form at first sight |
| QuoteForm.vue | `quoteForm.timelineLabel` | "When do you need it done? (optional)" | `<label> (optional)` | The long label was cut off at 390px |
| QuoteForm.vue | `quoteForm.saveDraft: true` | Nothing stored | Entries (never the honeypot or photos) kept in **sessionStorage** (never localStorage) and restored after a reload; cleared after a successful send. Bad or non-text stored values are ignored. | A reload no longer wipes a half-filled form |
| QuoteForm.vue | `quoteForm.headingImage` | No image | 48px decorative image in the section title | Mascot avatar |
| ContactSection.vue | `contact.showLocation: false` | "Based in <city>" card | Left out; with two cards the desktop grid becomes two centred columns | A remote business has nothing to visit |
| ContactSection.vue | `ui.text['contact.lead']: ''` | "Get in touch with **name**" | `''` hides the lead line; any other text replaces it; missing keeps the template markup | The lead only repeated the title |
| AboutSection.vue | `about.signoff` | No line | One closing line from the owner after the text, body font, semibold | A human sign-off next to a mascot |
| GallerySection.vue | `projects[].hideLink: true` | Screenshot and "Visit site" both link to `url` | No link at all (plain screenshot, no button) | Client site not live yet |
| App.vue | `floatingCall.hideWhileHeroCall: true` | Floating call button shows from the top | Hidden while the hero's call button is in the viewport, checked with the existing scroll/resize check | Never two call buttons at once; it covered the Services heading |
| QuoteForm.vue | `quoteForm.preselectContact: false` | 'Call' preselected (so phone required) | Nothing preselected; a choice is required ("Best way to reach you *"); phone required only once Call or Text is chosen; a reset after sending starts unchosen again. The question moves to right after Name, with Phone and Email side by side below it, so their required state is set before the visitor reaches them; picking a method doesn't flag the untouched Email field. | No requirement the visitor didn't choose |
| style-options.css | (`cardStyle: 'ink'`, `typeScale: 'readable'`) | — | About badges become outlined plain tags (not filled pills); About paragraphs max 70ch; slider tags 6px radius instead of 4px. Only sites with those switches change. | Critique fixes |
| ServicesSection.vue | `servicesFootnoteLink: { text, href }` | Plain footnote | That exact phrase of the footnote becomes a link (accentText, underlined); a phrase not found leaves plain text | The note asked visitors to send something with nowhere to send it |
| App.vue | `mobileCallBar: true` (+ `ui.text['callBar.textLabel']`) | Round floating call button on every width | At 600px and below, a bar fixed to the bottom with two equal accent buttons, Call (tel:) and Text (sms:, left out without `smsHref`), 48px tall, with iPhone safe-area padding; the page gets matching bottom padding (and the footer drops its extra room for the round button). Hidden while the hero's call button is on screen, while the menu is open and while a form field has focus. The round button is not shown on phones then. Above 600px nothing changes. | One-tap call and text on phones without a button blinking over text |
| App.vue, SiteFooter.vue | (empty `site.tagline`) | An empty `''` still rendered empty tagline elements under the name | With `tagline: ''` (and, in the footer, no licensing claim) the header, phone-menu and footer tagline elements are left out. Any non-empty tagline renders exactly as before. | Tagline shown only in the hero (`hero.tagline`) |

### Accessibility fixes (apply to ALL sites, no key)

These change every site built from the template, on purpose: each fixes an accessibility problem.

| # | File | Fix |
|---|---|---|
| 14 | `theme.css` | Radio choices and their labels are at least 44px tall. Inline `.text-link` links get a 44px tap area (padding cancelled by negative side margins, so the text doesn't move). |
| 14 | `ContactSection.vue` | The "or text us" link under the phone is a 44 × 44px target. |
| 15 | `ContactSection.vue` | "Get Directions" and the Facebook button show a visible new-tab icon (`mdi-open-in-new`) as well as the existing "(opens in a new tab)" screen-reader text. Portfolio "Visit site" and the footer social links already had both. |
| 16 | `App.vue`, `src/utils/overlap.js` | The floating call button hides while a line of text (headings, paragraphs, list items, labels, link and button text) is under its spot, checked once per frame on scroll and resize against the text's own line boxes. Form fields (inputs, selects, textareas) count by their whole box. It comes back as soon as the text has scrolled past. Without the browser APIs (old browsers, tests) it behaves as before. |
| 17 | `theme.css` | `text-wrap: balance` on h1–h4 and `text-wrap: pretty` on paragraphs, list items and captions. |
| 18 | `HeroSection.vue` | At 600px and below, the hero trust points stack one per line with no bullets, so no bullet is left hanging at a line end. |

## Extra EmailJS params (QuoteForm.vue + `src/utils/quoteEmail.js`)

Not a config key: the form now sends four more params **in addition to** the existing ones (`phone_number`, `preferred_contact`, `city`, `address`, `project_size`, `timeline`, `message`, … are all still sent, unchanged), so existing client templates keep working.

| Param | Value |
|---|---|
| `phone` | Same as `phone_number` |
| `submitted_at` | Send time in Eastern time, e.g. `Nov 25, 2026 3:42 PM ET` (DST-aware). The zone is a default argument of `submittedAt()`; make it a config key if a client outside ET ever needs it. |
| `page_url` | `window.location.href` |
| `details_html` | An inline-styled HTML table of every **filled** field that has no param of its own (name, phone, email and project type do). Every value and label is HTML-escaped and line breaks become `<br>`, because the template inserts it with triple braces: `{{{details_html}}}`. |

The table is built from `QUOTE_FIELDS` in `quoteEmail.js`, which is also where the form's empty values now come from. To add a form field: add its entry there and its input in `QuoteForm.vue`; it then appears in the email with no template change.

## llms.txt service-area line (`build/site-build.js`)

Not a config key. `llmsTxt()` prints `<serviceAreaSummary>: <towns>.`. A summary written as a sentence ending in a full stop used to come out as `…County.: Palm Bay, …`; that one trailing full stop is now dropped before the colon. Summaries without a final full stop (the template's style, e.g. `Serving Sangamon County`) produce exactly the same line as before. Tested both ways in `tests/unit/build/site-build.spec.js`.

## Template bug found (not fixed here)

`scripts/check-site.ps1`, `Get-Lines`: `return $lineCache[$path]` unrolls a one-element array, so for a **one-line file** the caller gets a string and `$lines[$i]` is a single character. Result: the blocklist loop crashes (`[System.Char] does not contain a method named 'IndexOf'`), and the marker and restricted-word scans silently check only the first character of the file. Minified one-line SVGs (most logo exports) trigger it.

- Workaround used here: the three one-line SVGs in `public/` were split onto several lines (drawing unchanged).
- Fix for the template: `return ,$lineCache[$path]` (the comma keeps the array), plus a check-site test with a one-line SVG that contains a blocklisted word.

## Not changed, possible later

- **Disabled-button label in preview** ("Online quotes coming soon") is still fixed wording. (The quote lead and success line are now `ui.text` keys.)
- **Other fixed "we/us" strings** not rendered on this site and so not given `ui.text` keys yet: the hero's default "Text Us" button, "Connect With Us" / "Visit Us on Facebook", "Follow Us" in the footer, and the photo-size error "text them to us".
- **Pricing module** (`pricing` list of packages): skipped for now.

## Porting checklist

1. Copy the files above into the template on a branch.
2. Add commented examples of the new keys to the template's `site-config.js` (left out, so they stay optional).
3. Document them in README.md (Modules / Layout) and in `prompts/new-client-prompt.md`.
4. `npm run lint`, `npm run test:unit`, `npm run check:template`.
