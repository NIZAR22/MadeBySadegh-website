# Setup: quote form, photos, analytics, GitHub Pages

Everything below ends in a value you paste into `site-config.js`. No keys go in GitHub settings or `.env` files. The quote form's only key, the Turnstile site key, is public and ships in the page anyway, so it lives with the rest of the config. Every secret stays in the mbs-forms Worker.

The form is live whatever `launchReady` says: it doesn't depend on any key in the site. Once `launchReady` is `true`, `npm run check` fails if a quote-form setting (1.2) is empty or still contains `TODO`.

---

## 1. Quote form backend (mbs-forms)

The form posts to **mbs-forms**, a Cloudflare Worker in the private repo `NIZAR22/mbs-forms`, at `https://forms.madebysadegh.work/submit`. One Worker serves every client site. It checks for spam, emails the lead to the owner from the client's own domain (Reply-To is the customer), and sends the customer an auto-reply. No keys or secrets live in the site: the only value in the page is the public Turnstile site key.

The Worker's README covers everything on the Cloudflare side: deploying, Email Sending, the Turnstile widget, KV and secrets. This section covers the site.

### 1.1 Add the client to the Worker

In `mbs-forms/src/config/clients.js`, add an entry for the client: `id`, `domains` (every hostname the form is served from), `from`, `notifyTo`, `phone` and `replyPromise`. The Worker is then redeployed (Cloudflare side). Add the client's hostname to the Turnstile widget too.

### 1.2 Fill in the site config

In `site-config.js` → `quoteForm`:

| Key | Value |
|---|---|
| `formsEndpoint` | `https://forms.madebysadegh.work/submit` |
| `formsClientId` | the client's `id` in `clients.js`, e.g. `'made-by-sadegh'` |
| `turnstileSiteKey` | the Turnstile widget's **site key** (public). The secret key lives only in the Worker. |

`npm run check` fails a launched site (`launchReady: true`) if any of the three is empty.

### 1.3 What the form sends

A `POST` with `Content-Type: application/json` and a flat JSON object of strings (built in `src/utils/quotePayload.js`):

| Field | What it is |
|---|---|
| `client_id` | `formsClientId` |
| `started_at` | when the form appeared (`Date.now()`), reset after each successful send. Only used by Workers older than `elapsed_ms`. |
| `elapsed_ms` | how long the form was open, in whole milliseconds, timed with `performance.now()` so a wrong computer clock doesn't matter. The Worker drops sends under 3 seconds (bots). |
| `website_url` | the honeypot: a real input, off screen, that people never see. The Worker drops the request if it isn't empty. |
| `cf-turnstile-response` | the Turnstile token. Single use: the widget is reset after every send. |
| `name`, `phone`, `email`, `preferred_contact`, `city`, `address`, `project_type`, `project_size`, `timeline`, `message` | the customer's answers. The Worker lists every filled one in the lead email, labelled from its name. |

The Worker answers `200 { "ok": true }` on success. Otherwise it answers `{ "ok": false, "error": "..." }`. The form shows that text only when the Worker adds `"validation": true` (a problem the visitor can fix, like a missing name). For anything else (origin not allowed, server error, a reply that isn't JSON, no reply within 20 seconds, no connection) the form says "We couldn't send that. Please call or text [phone]."

Turnstile loads from `https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit` and is drawn by `turnstile.render()` when the form mounts. Local development (`npm run serve`) uses Cloudflare's public test key, so the widget works on `localhost`. The Worker only accepts the client's own domains, so real sends are tested on the live site.

### 1.4 Test it

After deploying, on the live site:

1. Send a request with your own email. The lead email should arrive in the owner's inbox **from the client's domain**, and Reply should go to the address you typed.
2. The auto-reply should arrive at the address you typed.
3. Send one that the Worker's content rules flag (for this site, `backlinks http://a.com http://b.com http://c.com`). The lead email should be marked **[Possible spam]**, and no auto-reply should arrive.

---

## 2. Photos on the quote form (`quoteForm.photoMode`)

The form never uploads files: the Worker ignores attachments on purpose.

| Mode | What visitors see | Cost | Use when |
|---|---|---|---|
| `'off'` | No photo option | – | The business doesn't need photos |
| `'sms'` | "Text photos of your project" button (also on the success screen) | Free | The owner works from their phone (most trades) |

### `'sms'` mode

Needs `smsHref` (e.g. `sms:+13215550000`). The button opens the visitor's messaging app addressed to the business, with `quoteForm.smsPhotoBody` pre-filled so the owner knows which request the photos belong to. Nothing else to set up.

---

## 3. Analytics (optional)

1. In [Google Analytics](https://analytics.google.com/), create a GA4 property for the client and a **Web** data stream with the site URL.
2. Copy the **Measurement ID** (`G-XXXXXXXXXX`) into `analyticsId`.
3. Leave `analyticsId: ''` to load no analytics at all. The tag is only added when the ID looks like a real GA4 ID.

If the client wants analytics, mention it in their privacy wording. The form's note only covers form details.

---

## 4. GitHub Pages

The deploy workflow (`.github/workflows/deploy.yml`) builds and publishes with the official Pages actions. There's no `gh-pages` branch.

1. The client repo must be **public** (Pages is free for public repos; the template stays private).
2. **Settings → Pages → Build and deployment → Source: GitHub Actions.**
3. Push to `main`. The workflow runs lint, unit tests, the leftover check and the build, then deploys. A blocklist hit, a restricted word (while unlicensed), a CNAME mismatch or a failing contrast pair always stops the deploy. `TODO`/`PLACEHOLDER` markers and placeholder images stop it only once `launchReady` is `true`; in preview they're listed as warnings and the site deploys with `noindex`. The Actions log lists each problem with its file and line.
4. The site appears at `https://nizar22.github.io/<Repo-name>/`. `siteUrl` in config must match this exactly, with the trailing slash.

### Custom domain (later)

1. Add a `public/CNAME` file containing just the domain (e.g. `www.example.com`), and set `siteUrl` to `https://www.example.com/`. The check fails if the two don't match.
2. Point the domain's DNS at GitHub Pages and enter the domain under **Settings → Pages → Custom domain**. Tick **Enforce HTTPS** once it's offered.
3. Add the domain to the client's `domains` in the Worker's `clients.js` and to the Turnstile widget's hostnames (1.1).

Relative asset paths (`publicPath: './'`) mean nothing else changes.
