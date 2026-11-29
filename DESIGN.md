---
name: Made By Sadegh
description: Websites, automation and AI for small businesses in Brevard County. Made to work.
colors:
  night-launch-navy: "#0F2A44"
  rocket-orange: "#F26B1D"
  rust: "#A83F16"
  mustard: "#E8B04B"
  atomic-teal: "#2E8C88"
  cream: "#F4ECD8"
  paper: "#FFFDF7"
  ink: "#1A1A1A"
  slate-muted: "#3B4A5A"
  error-red: "#B3261E"
  error-notice-text: "#7A1C14"
  error-notice-bg: "#FDECEA"
  success-green: "#2E7D32"
  success-notice-text: "#1B4D1F"
  success-notice-bg: "#EAF4EA"
typography:
  display:
    fontFamily: "Bowlby One SC, Impact, sans-serif"
    fontSize: "clamp(2.25rem, 1.5rem + 3.2vw, 3.5rem)"
    fontWeight: 400
    lineHeight: 1.1
    letterSpacing: "0.01em"
  headline:
    fontFamily: "Bowlby One SC, Impact, sans-serif"
    fontSize: "clamp(1.75rem, 1.25rem + 2vw, 2.25rem)"
    fontWeight: 400
    lineHeight: 1.15
    letterSpacing: "0.01em"
  title:
    fontFamily: "Bowlby One SC, Impact, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: "0.02em"
  button:
    fontFamily: "Bowlby One SC, Impact, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.1
    letterSpacing: "0.04em"
  label:
    fontFamily: "Bowlby One SC, Impact, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: "0.06em"
  tagline:
    fontFamily: "Yellowtail, cursive"
    fontSize: "clamp(1.75rem, 1.25rem + 2vw, 2.5rem)"
    fontWeight: 400
    lineHeight: 1.2
  button-compact:
    fontFamily: "Bowlby One SC, Impact, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.1
    letterSpacing: "0.02em"
  portfolio-title:
    fontFamily: "Inter, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 700
    lineHeight: 1.35
  lead:
    fontFamily: "Inter, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 400
    lineHeight: 1.5
  body:
    fontFamily: "Inter, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
  body-strong:
    fontFamily: "Inter, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 700
    lineHeight: 1.6
rounded:
  bar: "2px"
  sm: "6px"
  field: "8px"
  card: "12px"
  pill: "999px"
  round: "50%"
spacing:
  xs: "8px"
  sm: "12px"
  md: "20px"
  lg: "40px"
  section: "64px"
  section-mobile: "48px"
components:
  button-accent:
    backgroundColor: "{colors.rocket-orange}"
    textColor: "{colors.night-launch-navy}"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
    padding: "12px 24px"
    height: "48px"
  button-paper:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.night-launch-navy}"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
    padding: "12px 24px"
    height: "48px"
  button-navy:
    backgroundColor: "{colors.night-launch-navy}"
    textColor: "{colors.cream}"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
    padding: "12px 24px"
    height: "48px"
  card:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.card}"
    padding: "20px"
  filter-chip:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.night-launch-navy}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "8px 18px"
    height: "44px"
  filter-chip-selected:
    backgroundColor: "{colors.night-launch-navy}"
    textColor: "{colors.cream}"
    rounded: "{rounded.pill}"
  town-pill:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.night-launch-navy}"
    rounded: "{rounded.pill}"
    padding: "8px 16px"
    height: "44px"
  project-label:
    backgroundColor: "{colors.night-launch-navy}"
    textColor: "{colors.cream}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "4px 12px"
  nav-link:
    textColor: "{colors.cream}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "0 10px"
    height: "44px"
---

# Design System: Made By Sadegh

## Overview

**Creative North Star: "Space Coast '62"**

The site borrows the look of early-1960s Space Coast signage: cream paper, a deep launch-night navy, a rocket-orange button, a mustard sparkle and a teal orbit ring. It is a period flavour, not a costume. The qualities underneath stay the same as before: simple, professional and local, and above all easy to read. When a retro touch would cost readability, the touch goes.

The page is cream with paper-white cards. Navy carries the structure: text, outlines, the header and the footer. Headings, buttons and short labels are set in Bowlby One SC, a heavy, small-caps poster face. There is one Yellowtail script line on the page, the hero tagline "Made to work." Everything people actually read is Inter at a generous size. Buttons and cards share the signature detail, a navy outline with a hard, offset navy shadow, like a screen-printed sticker.

Accessibility is part of the look:
- Every text colour pair passes WCAG AA, checked by `npm run check`.
- Every control is at least 44px tall.
- Keyboard focus always shows.
- Motion stops for visitors who ask for less.

**Key Characteristics:**
- Cream ground, paper cards, navy structure, rocket-orange main button
- Bowlby One SC for headings, buttons and labels; Yellowtail for the one tagline; Inter for reading
- Navy outline with a hard offset navy shadow on buttons and cards
- Starburst, orbit ring and mustard sparkle as the only decoration, never behind text
- Orbit, the robot mascot, only in About, the project form heading and a 404 page (the site has no 404 page yet)
- Contrast-checked colour pairs and visible focus everywhere

## Colors

All colours are set in `site-config.js` (`theme`), not in components. Ratios below are WCAG contrast ratios: AA needs 4.5:1 for body text, 3:1 for large text (24px+, or 19px+ bold) and for non-text marks such as borders, focus rings and icons.

### Primary
- **Night-Launch Navy** (#0F2A44): the structure. Body text, headings, outlines, offset shadows, the header bar and the footer. It is 12.43:1 on cream and 14.39:1 on paper. Cream on navy is 12.43:1.

### Secondary
- **Rocket Orange** (#F26B1D): **buttons only**, always with navy text (4.81:1). It is never text, a thin line or a focus ring on a light background, because it is only 2.59:1 on cream.
- **Rust** (#A83F16): links and small accent text on light backgrounds, the Yellowtail tagline, and town-pill pins. It is 5.27:1 on cream and 6.09:1 on paper, so it passes AA at any size with a safe margin. Focused form fields use it for their border and label.
- **Atomic Teal** (#2E8C88): non-text accents only, at 3.42:1 on cream and 3.95:1 on paper. It colours orbit rings, the bar under section titles and the separators between hero trust points. It is never text, because it fails 4.5:1.
- **Mustard** (#E8B04B): decoration only. It is the starburst behind the badge, the 4-point sparkle, the active-menu underline on the navy header (7.49:1 there) and the footer's top edge. It is never text, and never the only way something is shown on cream (1.66:1).

### Neutral
- **Cream** (#F4ECD8): the page background, alternating with paper section by section.
- **Paper** (#FFFDF7): cards, form panels, and every other section.
- **Slate Muted** (#3B4A5A): secondary text, section leads, card descriptions and resting form-field borders. It is 7.71:1 on cream and 8.93:1 on paper.
- **Ink** (#1A1A1A): the mascot's outlines only, inside the Orbit artwork. Never used in CSS.

### Status
These are not brand colours. They appear only in the project form.
- **Error Red** (#B3261E): field error messages, error borders and the captcha help line. It is 5.55:1 on cream and 6.43:1 on paper, and paper text on it is 6.43:1.
- **Error notice** (#7A1C14 text on #FDECEA): the "couldn't send" panel, at 9.16:1.
- **Success Green** (#2E7D32): the success panel's border and icon. As text it is only allowed on paper (5.04:1), because it fails on cream (4.35:1).
- **Success notice** (#1B4D1F text on #EAF4EA): the "request sent" panel, at 8.75:1.

Facebook blue is not part of this system. The site has no Facebook link, so the template's Facebook button never renders. If a Facebook link is added later, the button must be restyled to these colours first.

### Named Rules
**The Rocket Rule.** Rocket Orange is for buttons, with navy text. It is never text, never a thin line, never a focus ring and never white-on-orange (paper on orange is 2.99:1).

**The Rust Rule.** Any orange-family colour that has to be read on a light background is Rust (#A83F16).

**The Always-Visible Focus Rule.** Keyboard focus is a 3px navy outline on light backgrounds (cream, paper) and a 3px cream outline on navy backgrounds (header, footer), so it is always at least 12:1 against what is behind it. Never orange.

**The Decoration-Only Rule.** Mustard, Teal and Ink never carry text or meaning by colour alone. Remove them and the page must still say the same thing.

## Typography

**Display Font:** Bowlby One SC (with Impact, sans-serif)
**Script Font:** Yellowtail (with cursive)
**Body Font:** Inter (with system-ui, Segoe UI, sans-serif)

**Character:** Bowlby One SC is a heavy, small-caps poster face. Every letter is a capital, so it shouts at length and must stay short. Yellowtail is a 1950s sign-painter script used once, like a signature. Inter does all the reading. Bowlby and Yellowtail each come in a single weight (400), so the `fontWeight` above is 400 by design, not a lighter heading.

### Hierarchy
Every font size on the site is one of these. Sizes are in rem (1rem = 16px).

| Role | Font | Size | Line height | Used for |
|---|---|---|---|---|
| Display | Bowlby One SC | clamp(2.25rem, 1.5rem + 3.2vw, 3.5rem): 36px on phones up to 56px on desktop | 1.1 | The hero H1 only |
| Headline | Bowlby One SC | clamp(1.75rem, 1.25rem + 2vw, 2.25rem): 28–36px | 1.15 | Section titles (H2) |
| Title | Bowlby One SC | 1.25rem (20px) | 1.2 | Service card names, the "why choose" point titles, group headings (H3), the footer business name. Portfolio titles stay in Inter 700 at 1.1875rem, because they can be a whole phrase. |
| Button | Bowlby One SC | 1rem (16px); 0.9375rem (15px) for large buttons on screens 420px and narrower | 1.1 | Every button. The step down keeps "Call or text (407) 873-8425" on one line in a full-width phone button. |
| Label | Bowlby One SC | 0.875rem (14px) | 1.2 | Desktop menu links, filter chips, the portfolio "Concept" label, the header wordmark's small line |
| Tagline | Yellowtail | clamp(1.75rem, 1.25rem + 2vw, 2.5rem): 28–40px | 1.2 | The hero tagline "Made to work." only |
| Lead | Inter 400 | 1.25rem (20px) | 1.5 | Hero sub line and section leads, in Slate Muted |
| Body | Inter 400 / 700 | 1.0625rem (17px) | 1.6 | All other copy: card descriptions, About text, form labels, input text, field hints and errors, town pills, contact details, footer text |

Measure: paragraphs are at most `70ch` wide, and leads are at most `60ch`.

Icons are sized separately from text: 1.5rem (24px) inline and in buttons, and 3rem (48px) for the service-card icons. The Orbit avatar in the form heading is 48px.

**The one exception below 17px:** Vuetify's outlined fields shrink the floating label to 75% (about 12.75px) once a field has a value. That label repeats a visible field name above content the visitor typed, and it is Vuetify's own behaviour across every client site. Step 6 checks whether it reads well enough; if not, it gets an override.

### Named Rules
**The Short-Shout Rule.** Bowlby One SC is for headings, buttons and labels of a few words. Never a sentence, never a paragraph, never below 0.875rem (14px).

**The One-Script Rule.** Yellowtail appears once on the page, in the hero tagline. Never in paragraphs, buttons or headings.

**The Reading Rule.** Inter is never below 1.0625rem (17px), with line height 1.6 and lines no wider than about 70 characters.

**The Email Exception Rule.** HTML emails (the EmailJS quote notification table) use Arial 14px, because mail apps only have web-safe fonts, with grey labels (#5B616B) and navy values (#0F2A44). Arial and that grey appear nowhere on the site itself.

## Layout

One long page in this order: hero, services, portfolio, why choose, about, service area, project form, contact, footer. Content sits in a centred container up to 1160px wide with 16px side gutters. Sections have 64px vertical padding (48px at 600px and below) and alternate between cream and paper.

The hero has two columns on desktop: text on the left, the retro badge art on the right. On phones (below 768px) the art is hidden, so both hero buttons fit on the first screen at 390 x 844; the header icon carries the brand there. The header must never clip it (checked at 1440px).

Section heads are centred: a Bowlby title, a teal bar under it, then a lead line. Lists of cards use one responsive grid: as many columns as fit, each at least a set width (280px for services, 220px for the "why choose" points), with 20px gaps. The services grid is capped at two cards per row (`services.maxColumns: 2`), so its four cards show as 2 + 2. Offset shadows must never cause horizontal scrolling. Grids leave room for the 6px shadow on the right and bottom.

The header is a sticky 64px navy bar. The footer moves from one column to three at 960px. Hero buttons go full width on phones (600px and below). On a phone, the first screen shows both the main button and the "Call or text" button.

## Elevation & Depth

Flat and graphic. Depth comes from hard, offset navy shadows with no blur, as if the element were printed slightly off-register, not from soft ambient shadows.

### Shadow Vocabulary
- **Button** (`box-shadow: 4px 4px 0 #0F2A44`): every button at rest. On hover and keyboard focus the button moves 2px down and right and the shadow drops to 2px, so it looks pressed. Under `prefers-reduced-motion` there is no movement; only the shadow changes.
- **Card** (`box-shadow: 6px 6px 0 #0F2A44`): every card and the form panel. Cards don't move on hover.
- **On navy** (header, footer): the outline and shadow switch to cream, because navy on navy disappears.

### Named Rules
**Interaction tints.** Hover backgrounds on navy are 12–15% cream/white, and the open phone menu dims the page with a 50% black scrim. These are states, not colours of the system.

**The Off-Register Rule.** Shadows are solid navy, offset down and right, with no blur. No soft shadows, glows, glass or gradients.

## Shapes

### Corner Radii
These are all the radii on the site.

| Name | Radius | Used for |
|---|---|---|
| Bar | 2px | The teal bar under section titles |
| Small | 6px | Desktop menu links, phone-menu links, the skip link |
| Field | 8px | Form fields and the photo-picker tiles |
| Card | 12px | Cards, the form panel, notices, the About image frame |
| Pill | 999px | Buttons, filter chips, town pills, the "Concept" label |
| Round | 50% | Icon circles, the floating call button, the menu button |

### Borders and Motifs
- Buttons have a 3px navy outline, and cards a 2px navy outline (2px keeps a grid of many cards from looking heavy).
- Form fields keep a 1px Slate Muted border at rest, 2px Rust when focused.
- There are no side stripes. A notice or aside has a full border on all sides, never a coloured bar on one edge.
- The decorative motifs are the starburst (behind the badge), the teal orbit ring, and a small 4-point mustard sparkle. They sit in the art, around headings, or in empty space, and never behind body text.

## Components

### Buttons
Sticker-like, with a large tap area.
- **Shape:** pill, at least 48px tall, 3px navy outline, button shadow (above), Bowlby One SC at 1rem.
- **Accent:** Rocket Orange fill, navy text. The main action ("Start a project", the form's Send button). One per screen.
- **Paper:** paper fill, navy text. Secondary actions such as "Call or text (407) 873-8425".
- **Navy:** navy fill, cream text. Tertiary actions such as "Visit site" on portfolio cards.
- **Desktop menu "Start a project":** the accent button style in a compact size (44px tall, Bowlby at 0.875rem), so it stands out from the plain menu links.
- **Hover / Focus:** pressed movement (above). Keyboard focus also shows a 3px navy outline 3px outside the button (cream on navy). Disabled buttons drop to 60% opacity with no movement.

### Chips and Labels
- **Filter chips** (portfolio categories): pill, 44px tall, 2px navy outline, paper with navy text; when selected, navy fill with cream text. Real toggle buttons (`aria-pressed`).
- **Town pills** (service area): pill, at least 44px tall, paper, 2px navy outline, Inter 600 at 1.0625rem, Rust map pin.
- **Project label** ("Concept"): navy pill with cream Bowlby at 0.875rem, at the top of the portfolio card, so the screenshot alone can't read as a client.

### Cards / Containers
- **Corner Style:** 12px.
- **Background:** paper.
- **Border:** 2px navy.
- **Shadow:** the card shadow (6px 6px 0 navy).
- **Internal Padding:** 20px for service cards. Portfolio cards have a full-bleed screenshot on top and a 16px caption below, with the button pinned to the bottom so buttons line up.
- **Notices** (form error, success, info): card shape with a full 2px border in the status colour and the status tint behind. No side stripe.

### Inputs / Fields
- **Style:** Vuetify outlined fields, Inter at 1.0625rem, 8px corners. The resting border is Slate Muted, so it passes 3:1.
- **Focus:** the border turns Rust and 2px thick, and the label matches.
- **Error:** Error Red border and message, so a field that needs fixing still looks like one while focused.
- **Radio buttons:** each choice has a tap area of at least 44 × 44px.

### Navigation
- **Desktop:** Bowlby labels at 0.875rem, cream on the navy bar, 44px tall, with a light cream tint on hover. The current section has a 3px mustard underline, so it isn't shown by colour alone.
- **Header brand:** the retro app icon at about 40 × 40px, with "Made By Sadegh" in Bowlby beside it.
- **Phones and tablets:** a round menu button opens a drawer. The drawer offers Call and Text side by side. A floating round call button, at least 44px, sits in a corner and never covers headings or text.

### Section Title Bar
Every section title is followed by a 64 × 4px Atomic Teal bar with 2px corners, centred 14px below it. The optional mustard sparkle beside titles (theme.headingOrnament) is off: with the teal bar, the hero badge and the form avatar, it was one decoration too many.

### Mascot
Orbit, the robot mascot, appears only in these places:
- **About:** the full figure, with the alt text "Orbit, the Made By Sadegh robot mascot".
- **Project form heading:** the 48px avatar. It is decorative (`alt=""`).
- **404 page:** the full figure. The site has no 404 page yet, so this applies only if one is added.

Nowhere else.

## Do's and Don'ts

### Do:
- **Do** take every colour and font from the CSS variables fed by `site-config.js` (`theme`). Components contain no hex values, except the status colours, which are fixed in the template.
- **Do** put navy text on Rocket Orange, and use Rust for any orange-family text on a light background.
- **Do** keep every tap target at least 44 × 44px (buttons 48px tall).
- **Do** show a visible keyboard focus ring on every interactive element (3px navy, or cream on navy).
- **Do** use `text-wrap: balance` on headings and `text-wrap: pretty` on paragraphs, so lines don't end on a lone word.
- **Do** switch off movement and smooth scrolling under `prefers-reduced-motion`.
- **Do** drop any retro touch that hurts readability.

### Don't:
- **Don't** put text on any pattern, starburst or orbit art.
- **Don't** use side-stripe borders (a coloured bar on one edge of a card, notice or aside).
- **Don't** use gradient text or text shadows on headlines.
- **Don't** use Rocket Orange for text, thin lines or focus rings, or put white or paper text on it.
- **Don't** use Mustard or Teal for text.
- **Don't** set Bowlby One SC below 14px or for anything longer than a short phrase.
- **Don't** use Yellowtail anywhere but the hero tagline.
- **Don't** set Inter below 17px, or paragraphs wider than about 70 characters.
- **Don't** use soft blurred shadows, glass effects or gradients.
- **Don't** use Arial on the site; it is reserved for HTML emails.
- **Don't** change layout, components or styling in ways that alter client sites built from the same template. New looks go behind optional config keys.
