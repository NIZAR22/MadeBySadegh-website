# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Owners of small, owner-run businesses in Brevard County, FL: trades, repair shops and local service businesses. They are busy running the business, not technical, and usually find the site on a phone between jobs. Their job: get a website, automation or AI tool that brings in customers or saves them time, without having to learn the technology or manage an agency.

## Product Purpose

madebysadegh.work is the business site for Made By Sadegh, a one-person studio in Palm Bay, FL run by Sadegh Hajiazimi. It sells four services to those owners: websites, business automation (forms, follow-ups, invoicing, scheduling), AI receptionists and assistants, and monthly website care plans.

Success is a qualified Brevard owner getting in touch. Both routes count equally: the "Start a project" form and a direct call or text. Neither is pushed above the other. On a phone, both the form button and a call-or-text button are on the first screen, without scrolling.

## Positioning

Three things, all confirmed by the owner:

- **One person, start to finish.** The person you talk to is the person who builds it. No handoffs, no ticket system.
- **Manufacturing-software background.** Years building software that tracks machines, parts and production data, where systems have to run reliably every day. That standard is now applied to small businesses.
- **Local and reachable.** Based in Palm Bay. Call or text directly.

"Every site connects to lead capture, automation or AI" describes what gets built, but the owner didn't pick it as a differentiator. Don't lead with it.

## Operating Context

- Single-page site: hero, services, why choose, about, service area, project form, contact, footer.
- **No portfolio section for now.** The gallery module is off and there are no `projects` entries in `site-config.js`.
- Built from the private template `NIZAR22/nizar-starter-site` (Vue 2.7, Vuetify 2.6). All business content lives in `site-config.js`.
- Hosted on GitHub Pages at https://madebysadegh.work.
- Quote requests go to the mbs-forms Cloudflare Worker (private repo `NIZAR22/mbs-forms`), protected by Turnstile, a honeypot and a time trap. The owner gets a notification from website@madebysadegh.work and the customer gets an auto-reply.

## Capabilities and Constraints

- **Service area: Brevard County only.** The towns: Palm Bay, Melbourne, West Melbourne, Malabar, Viera, Rockledge, Cocoa, Satellite Beach, Indialantic, Melbourne Beach, Titusville.
  - Never claim work anywhere else: no "anywhere in the U.S.", "and beyond", "nationwide", "across the country" or "worldwide".
  - `tests/unit/build/positioning.spec.js` enforces this.
- **Tech services only.** No handyman or home-services wording (same test). That includes leftovers such as "We come to you", "Get Directions" or job-site wording like "rough sizes".
- **Calling and texting are equal to the form.** On a phone, a call-or-text button is on the first screen next to "Start a project", and the phone menu offers both Call and Text.
- **Never claim to be licensed, insured or a contractor.**
- **Never show prices on the site.** Every project is quoted individually. No dollar amounts, rates or price ranges in visible text, alt text, meta tags, JSON-LD or llms.txt. "Month-to-month care plans" and "Every project is quoted up front" are terms, not prices, and stay. `tests/unit/build/positioning.spec.js` fails on any dollar amount.
- **Privacy:** the owner's home street never appears. The project form doesn't ask for the customer's street address.
- **Template components are shared with client sites.**
  - Layout, component or styling changes need the owner's approval first.
  - Any new config key is optional: when it's missing, the site renders exactly as before.
  - Every new key is tested both ways and listed in `TEMPLATE-CHANGES.md`.
- **Launch:** the site is a noindex preview until the owner says "launch" (`launchReady` in `site-config.js`).
- **Undecided:**
  - Social links
  - Whether to add a live demo section

## Brand Commitments

- **Name:** Made By Sadegh. **Tagline:** "Made to work."
- **Logo:** the retro "Space Coast '62" set: badge, wordmark and app icon. The source files are in the owner's Retro logo assets folder (read only). See DESIGN.md for where each one goes.
- **Mascot:** Orbit, a robot. It stands in for a headshot on the About section, and is clearly labelled as a mascot, never as a photo of Sadegh.
- **Voice:**
  - First person singular, always: "I" and "me", never "we" or "us". This covers every string a visitor can read or hear, including form text, contact cards, button labels and screen-reader labels.
  - Plain, direct and local ("I build…", "I'll tell you straight").
  - No agency voice, no hype.

## Evidence on Hand

- **Clients:** Southern and Sons Small Engine Repair (a real client site on a care plan) and Tru Lawns (signed, in progress). They are not shown on the site while there is no portfolio section.
- **Not yet available:** testimonials, reviews, ratings, client results, stats and years-of-experience figures. Never invent any of these. The reviews section stays off until real ones arrive.

## Product Principles

1. **Truth over polish.** Every claim on the page is one the owner can stand behind. Missing facts stay missing until they're real.
2. **Talk to a busy owner.** Plain words, quick to scan on a phone, and the next step is always one tap away.
3. **The person is the product.** Sadegh himself, his background and his reachability are the reasons to choose him; the page should make him present.
4. **Local means Brevard.** Every location reference points to Brevard County, and only there.
5. **Leave the template intact for clients.** Improvements to this site must not change how client sites render.

## Accessibility & Inclusion

`npm run check` enforces WCAG contrast. Keyboard-usable controls and correct heading structure (no empty headings) are expected, and the unit tests cover them.
