---
name: Made By Sadegh
description: Websites, automation and AI for small businesses in Brevard County. Made to work.
colors:
  night-launch-navy: "#0F2A44"
  on-navy-white: "#FFFFFF"
  ignition-orange: "#F26B1D"
  ignition-orange-text: "#C2410C"
  coastal-paper: "#F7F7F4"
  card-white: "#FFFFFF"
  ink-navy: "#0F2A44"
  slate-muted: "#3B4A5A"
  hairline: "rgba(0, 0, 0, 0.12)"
typography:
  display:
    fontFamily: "Space Grotesk, Arial Narrow, Arial, sans-serif"
    fontSize: "clamp(2rem, 5.5vw, 3.6rem)"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "0.01em"
  headline:
    fontFamily: "Space Grotesk, Arial Narrow, Arial, sans-serif"
    fontSize: "clamp(1.9rem, 4vw, 2.6rem)"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "0.01em"
  title:
    fontFamily: "Space Grotesk, Arial Narrow, Arial, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.2
  body:
    fontFamily: "Inter, system-ui, -apple-system, Segoe UI, Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Inter, system-ui, -apple-system, Segoe UI, Arial, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0.06em"
rounded:
  sm: "4px"
  md: "8px"
  lg: "10px"
  pill: "999px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "20px"
  lg: "40px"
  section: "64px"
  section-mobile: "48px"
components:
  button-primary:
    backgroundColor: "{colors.night-launch-navy}"
    textColor: "{colors.on-navy-white}"
    rounded: "{rounded.md}"
    padding: "10px 22px"
    height: "48px"
  button-accent:
    backgroundColor: "{colors.ignition-orange}"
    textColor: "{colors.night-launch-navy}"
    rounded: "{rounded.md}"
    padding: "10px 22px"
    height: "48px"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.night-launch-navy}"
    rounded: "{rounded.md}"
    padding: "10px 22px"
    height: "48px"
  button-outline-light:
    backgroundColor: "transparent"
    textColor: "{colors.on-navy-white}"
    rounded: "{rounded.md}"
    padding: "10px 22px"
    height: "48px"
  card:
    backgroundColor: "{colors.card-white}"
    rounded: "{rounded.lg}"
    padding: "20px"
  filter-chip:
    backgroundColor: "{colors.card-white}"
    textColor: "{colors.night-launch-navy}"
    rounded: "{rounded.pill}"
    padding: "8px 18px"
    height: "44px"
  filter-chip-selected:
    backgroundColor: "{colors.night-launch-navy}"
    textColor: "{colors.on-navy-white}"
    rounded: "{rounded.pill}"
  town-pill:
    backgroundColor: "{colors.coastal-paper}"
    textColor: "{colors.ink-navy}"
    rounded: "{rounded.pill}"
    padding: "8px 16px"
  nav-link:
    textColor: "{colors.on-navy-white}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "0 10px"
    height: "44px"
---

# Design System: Made By Sadegh

## Overview

**Creative North Star: "Simple, Professional, Modern, Local"**

A plain-spoken site for a one-person studio in Palm Bay. It should read like the person behind it: confident, technical and precise, but warm and easy to reach. Every element has a job. Decoration only appears where it carries the brand, as the faint orbit from the logo behind the hero or the short orange bar under each section title.

The look rests on two brand colours taken from the logo: a deep navy that carries the structure (header, hero, footer, headings, body text) and a bright orange used sparingly as the signal. Light, slightly warm paper and white cards alternate down the page for rhythm. Headings are bold, uppercase Space Grotesk, which gives the technical, engineered edge; body copy is Inter at a comfortable reading size. Density is moderate: generous section padding, centred section heads, and cards in a simple responsive grid.

Accessibility is part of the look, not an afterthought: every colour pair passes WCAG AA (checked by `npm run check`), every control is at least 44px tall, keyboard focus always shows, and motion stops for visitors who ask for less.

**Key Characteristics:**
- Navy structure, orange signal, light paper ground
- Uppercase Space Grotesk headings over Inter body text
- Short orange accent bar under every section title
- Soft, low shadows on white cards; small lift on hover
- Centred, single-column story down one page
- Contrast-checked colour pairs and visible focus everywhere

## Colors

Two brand colours from the logo, a darker orange for text, and quiet neutrals. All of them are set in `site-config.js` (`theme`), not in components.

### Primary
- **Night-Launch Navy** (#0F2A44): the structural colour. Header bar, hero background, footer, primary buttons, headings and body text. White on it is 14.63:1.

### Secondary
- **Ignition Orange** (#F26B1D): the signal. Accent buttons, the bar under section titles, the footer's top edge, the active-menu underline, focus rings, the bullets between hero trust points. Text on it is always navy (4.81:1); white on it fails contrast.
- **Ignition Orange, text weight** (#C2410C): the darker orange used wherever orange is text or a thin line on a light background: inline links, category labels, town-pill pins, focused form-field borders and labels. 4.82:1 on paper, 5.18:1 on white.

### Neutral
- **Coastal Paper** (#F7F7F4): the page background; a faintly warm off-white.
- **Card White** (#FFFFFF): cards and every other section, alternating with paper.
- **Ink Navy** (#0F2A44): body text; the same navy as the primary.
- **Slate Muted** (#3B4A5A): secondary text, section leads, service descriptions, resting form-field borders. 8.46:1 or better.
- **Hairline** (rgba(0, 0, 0, 0.12)): 1px card and pill borders.

### Named Rules
**The Navy-on-Orange Rule.** Anything sitting on Ignition Orange uses navy text, never white.

**The Signal Rule.** Orange marks what to notice or press: a bar, an edge, a button, a focus ring. It is never a large background area.

**The Two-Oranges Rule.** Bright orange (#F26B1D) for fills and thick marks; text-weight orange (#C2410C) for anything that must be read on a light background.

## Typography

**Display Font:** Space Grotesk (with Arial Narrow, Arial, sans-serif)
**Body Font:** Inter (with system-ui, Segoe UI, Arial, sans-serif)

**Character:** Space Grotesk's squared, slightly technical letterforms give the headings a precise, engineered voice; set uppercase and bold they read confident. Inter keeps the body copy neutral and easy to read on a phone.

### Hierarchy
- **Display** (700, clamp(2rem, 5.5vw, 3.6rem), 1.2): the hero headline only. Uppercase, white on navy, max about 920px wide.
- **Headline** (700, clamp(1.9rem, 4vw, 2.6rem), 1.2): section titles ("Services", "Portfolio"). Uppercase, centred, with the orange bar under them.
- **Title** (700, 1.5rem, 1.2): group headings inside a section and the footer business name. Uppercase.
- **Body** (400, 1rem, 1.6): all copy. Section leads step up to 1.125rem in Slate Muted, max 720px wide. Card names use Inter 700 at about 1.06–1.125rem.
- **Label** (600, 0.875rem, 0.06em, uppercase): desktop menu entries. The header tagline uses 700 at 0.75rem uppercase.

### Named Rules
**The Uppercase Heading Rule.** Display, headline and title text is uppercase Space Grotesk. Body, card names and buttons stay in sentence case Inter.

**The Email Exception Rule.** HTML emails (the EmailJS quote notification table) use Arial 14px, because mail apps only have web-safe fonts, with grey labels (#5B616B) and navy values (#0F2A44). Arial and that grey appear nowhere on the site itself.

## Layout

One long page in a fixed order: hero, services, portfolio, about, service area, project form, contact, footer. Content sits in a centred container up to 1160px wide with 16px side gutters. Sections have 64px vertical padding (48px at 600px and below) and alternate between paper and white backgrounds.

Section heads are centred: a title, its orange bar, then a lead line. Lists of cards use one responsive grid: as many columns as fit, each at least a set width (280px for services, 220px for the "why choose" points), with 20px gaps. A short list stretches to fill the row rather than leaving empty columns. The services grid is capped at two cards per row on this site (`services.maxColumns: 2`), so its four cards show as 2 + 2.

The header is a sticky 64px navy bar. The footer moves from one column to three at 960px. Hero buttons go full width on phones (600px and below).

## Elevation & Depth

Mostly flat with soft, low shadows. White cards carry a light ambient shadow and a hairline border; the sticky header has a slightly stronger shadow so it separates from the page while scrolling. Buttons lift by 1px with a shadow on hover. There is no layered or glassy depth.

### Shadow Vocabulary
- **Card** (`box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08)`): every card at rest.
- **Header** (`box-shadow: 0 2px 8px rgba(0, 0, 0, 0.25)`): the sticky header bar.
- **Button hover** (`box-shadow: 0 4px 12px rgba(0, 0, 0, 0.18)`): together with a 1px upward lift.

### Named Rules
**The Quiet Lift Rule.** Depth is a hint, never a feature: one soft card shadow at rest, a 1px lift on hover, nothing more.

## Shapes

Gently rounded and consistent. Cards use 10px corners, buttons 8px, menu links 4px. Chips, town pills and the floating call button are fully round. Hairline 1px borders frame cards and pills; outline buttons and filter chips use a 2px navy border. The one recurring motif is the orbit from the logo, shown faintly behind the hero text.

## Components

### Buttons
Sturdy and clear, with a large tap area and an icon on the left.
- **Shape:** gently rounded (8px), at least 48px tall (56px for the large size), 2px border.
- **Primary:** Night-Launch Navy fill, white text, Inter 700 at 1.0625rem, padding 10px 22px.
- **Accent:** Ignition Orange fill, navy text. The main call to action ("Start a project").
- **Outline:** transparent with a 2px navy border and navy text; on dark backgrounds (hero, footer) the border and text are white.
- **Hover / Focus:** lifts 1px with a soft shadow (0.15s). Keyboard focus shows a 3px orange outline plus a navy ring. Disabled buttons drop to 60% opacity with no lift.

### Chips
- **Filter chips** (portfolio categories): fully round, 44px tall, 2px navy border, white with navy text; when selected, navy fill with white text. Real toggle buttons (`aria-pressed`).
- **Town pills** (service area): fully round, paper background, hairline border, Inter 600, with a text-weight orange map pin.

### Cards / Containers
- **Corner Style:** 10px.
- **Background:** Card White.
- **Shadow Strategy:** the card shadow (see Elevation & Depth).
- **Border:** 1px hairline.
- **Internal Padding:** 20px for service cards; portfolio cards have a full-bleed screenshot on top and a 14–16px caption below, with the "Visit site" button pinned to the bottom so buttons line up.

### Inputs / Fields
- **Style:** Vuetify outlined fields in the body font; the resting border is Slate Muted so it passes 3:1.
- **Focus:** the border turns text-weight orange and 2px thick, and the floating label matches.
- **Error:** Vuetify's red stays, so a field that needs fixing still looks like one while focused.

### Navigation
- **Desktop:** icon plus uppercase label (Inter 600, 0.875rem, 0.06em spacing), white on the navy bar, 44px tall, a light white tint on hover. The current section is bold with a 3px orange underline, so it isn't shown by colour alone.
- **Phones and tablets:** a round menu button at the left opens a drawer. There is no call button in the bar; a floating round call button covers that.

### Section Title Bar
The signature detail: every section title is followed by a 64 × 4px Ignition Orange bar with rounded ends, centred 14px below it.

## Do's and Don'ts

### Do:
- **Do** take every colour and font from the CSS variables fed by `site-config.js` (`theme`); components never contain hex values.
- **Do** put navy text on Ignition Orange, and use #C2410C for any orange text on a light background.
- **Do** keep every tap target at least 44px tall (buttons 48px).
- **Do** show a visible keyboard focus ring (3px orange outline plus navy ring) on every interactive element.
- **Do** set section titles uppercase in Space Grotesk with the orange bar beneath.
- **Do** switch off animation and smooth scrolling under `prefers-reduced-motion`.

### Don't:
- **Don't** put white text on Ignition Orange (3.05:1 fails WCAG AA).
- **Don't** use bright orange (#F26B1D) for text or thin lines on paper or white.
- **Don't** use orange as a large background area; it is the signal, not the ground.
- **Don't** use Arial on the site; it is reserved for HTML emails.
- **Don't** add heavy shadows, glass effects or gradients beyond the hero's photo overlay.
- **Don't** change layout, components or styling in ways that alter client sites built from the same template; new looks go behind optional config keys.
