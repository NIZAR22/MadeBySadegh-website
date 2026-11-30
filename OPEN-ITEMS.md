# Open items

Future work for madebysadegh.work. None of these blocks the launch: each one is empty or hidden on the live site, so nothing unfinished shows. They were moved here from markers in `site-config.js` at launch (2026-11-29), and the code now says "Open item N in OPEN-ITEMS.md" at each spot.

Never fill any of these with made-up data. Leave an item open until the real thing exists.

| # | Item | Where | What to do when it's ready |
|---|---|---|---|
| 1 | Facebook page | `facebookUrl` | Put the page URL in `facebookUrl`. The "Connect With Us" button then appears in Contact. Turn on `modules.facebookFeed` only if you want the feed. |
| 2 | Social links in the footer | `social` | Add entries such as `{ name: 'LinkedIn', url: '…', icon: 'mdi-linkedin' }` and `{ name: 'Facebook', url: '…', icon: 'mdi-facebook' }`. "Follow Us" appears once the list has an entry. |
| 3 | Ratings | `ratings` | Only add real review summaries, e.g. `{ source: 'Google', value: '4.9', count: 12, url: '…' }`. Ask Tru Lawns and Southern and Sons for reviews first. The reviews section (`modules.reviews`) stays off until there are real, verbatim testimonials. |
| 4 | "From" prices for Starter Website and Automation | Services, Website Care Plans comment | Decide the prices, then add them to those service descriptions. Until then they read as custom quotes. Only the $150/month care plan price is confirmed. |
| 5 | Tru Lawns link | `projects`, Tru Lawns entry | When the new site is live at https://trulawnsfl.com: set `url` to it, remove `hideLink: true`, change `label` from 'In progress' (or remove it), take a fresh 1600x900 screenshot for `images/portfolio/01-tru-lawns.jpg`, and update the description if the scope changed. |
| 6 | Luke's Handyman & Remodeling | `projects` | Add once https://nizar22.github.io/LukesRemodeling-website/ (or his own domain) is live and not a noindex preview. It returned 404 on 2026-11-24. His business name contains "Handyman", so also add that exact title to `ALLOWED_TITLES` in `tests/unit/build/positioning.spec.js`, or the positioning test fails. |
| 7 | Headshot | `about.photo` | Add a real photo of Sadegh (800x1000, 4:5 JPEG). Orbit can stay beside it. Remove `photoStyle: 'mascot'` and update `photoAlt` if the photo replaces Orbit. |

After any change: `npm run lint`, `npx jest`, `npm run check` (strict, because `launchReady` is true), then push.
