# Template notes: quote form moved from EmailJS to mbs-forms

What changed in MadeBySadegh-website (branch `mbs-forms`) so the quote form sends through the **mbs-forms** Cloudflare Worker (private repo `NIZAR22/mbs-forms`) instead of EmailJS with reCAPTCHA. This is the list to port into `NIZAR22/nizar-starter-site` later; the template hasn't been changed yet.

Unlike the optional keys in [TEMPLATE-CHANGES.md](TEMPLATE-CHANGES.md), this is **not** an optional key: it replaces how the form sends, for every site. Port it in one go, and switch each client site over only once that client is in the Worker's `clients.js` (README Part 2 in the mbs-forms repo).

## How the form sends now

`QuoteForm.vue` posts from the Vue component itself; it doesn't use the Worker's `frontend/mbs-form.js`, which stays in the mbs-forms repo for plain-HTML client sites. The request follows the same contract that script uses, so the Worker's spam checks all apply:

- `POST quoteForm.formsEndpoint` with `Content-Type: application/json` and a flat JSON object of strings.
- System fields:
  - `client_id`: `quoteForm.formsClientId`
  - `started_at`: `String(Date.now())`, set in `mounted()` and reset after each successful send. Kept for Workers older than `elapsed_ms`.
  - `elapsed_ms`: whole milliseconds since the form appeared, from `performance.now()` (`readyAt`), so a wrong computer clock can't make a real visitor look too fast. The Worker drops sends under 3 seconds.
- Errors: `visitorError()` in `utils/quotePayload.js` shows the Worker's message only for `{ validation: true }`; everything else shows `networkErrorMessage`. Sends time out after 20 seconds.
  - `website_url`: the honeypot, a real `<input name="website_url">` positioned off screen (not `display:none`), with `tabindex="-1"`, `autocomplete="off"` and `aria-hidden` on its wrapper. Its value is sent as typed; the Worker drops the request if it isn't empty. (The old form skipped the send in the browser instead.)
  - `cf-turnstile-response`: the Turnstile token.
- Customer fields: `name`, `phone`, `email`, `preferred_contact`, `city`, `address`, `project_type`, `project_size`, `timeline`, `message`. Multi-select values are joined with `", "`. Built by `quotePayload()` in `src/utils/quotePayload.js` from `QUOTE_FIELDS`.
- Turnstile: `https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit` is loaded once, and `window.turnstile.render(el, { sitekey, theme: 'light', callback, 'expired-callback', 'error-callback' })` runs in `mounted()`. The token is kept in component state, and `turnstile.reset()` runs after every send, success or failure (tokens are single use). Development (`npm run serve`) uses Cloudflare's public test key `1x00000000000000000000AA`. If the script doesn't load within 15 seconds, a message offers the phone number.
- Response: `200 { "ok": true }` shows the success panel. Otherwise the body's `error` text is shown (the Worker writes it for visitors), with the phone number in it turned into a link. If the request never reaches the Worker, or the reply isn't JSON: "We couldn't send that. Please call or text [phone]." ("call" only when the site has no `smsHref`).
- The form is always live: there's no "coming soon" state, and the send button is never disabled except while sending.

## Config (`site-config.js` → `quoteForm`)

| Removed | Added |
|---|---|
| `emailjsPublicKey`, `emailjsServiceId`, `emailjsTemplateId` | `formsEndpoint` (e.g. `'https://forms.madebysadegh.work/submit'`) |
| `recaptchaSiteKey` | `turnstileSiteKey` (public; the secret lives only in the Worker) |
| `comingSoonText` (the preview notice is gone) | `formsClientId` (the client's `id` in the Worker's `clients.js`) |
| `maxPhotos`, `photoMaxEdge`, `photoQuality`, `maxRequestBytes` | |

`photoMode` now accepts only `'off'` and `'sms'`. The old `'emailjs'` mode (photos attached in the browser) is gone, because the Worker ignores file uploads on purpose. Any other value falls back to `'off'`, and `npm run check` warns about it.

## Files

| File | Change |
|---|---|
| `src/components/QuoteForm.vue` | Sends with `fetch` to the Worker (above). Removed: the EmailJS send, the `vue-recaptcha` widget and its load timeout, the preview "coming soon" notice and disabled "Online quotes coming soon" button (`connected`, `comingSoonText`, `.notice--info`, `.btn--waiting`), the photo picker and its size check, and the in-browser honeypot short-circuit. Added: the Turnstile widget above the send button (`.turnstile`, `.turnstile-help`), `startedAt`, `errorParts` (phone link inside the error text), `networkErrorMessage`. Field markup, validation, drafts and success wording are unchanged. |
| `src/utils/quotePayload.js` | Renamed from `quoteEmail.js`. Keeps `QUOTE_FIELDS` (now with each field's `name` for the Worker) and `emptyQuoteForm()`. Adds `quotePayload()`, `fieldString()` and the system field names. Removed: `detailsHtml()`, `escapeHtml()` and `submittedAt()` (the EmailJS details table, time and page params; the Worker builds the email itself). |
| `src/main.js` | Removed the EmailJS import and `emailjs.init` (with its headless block and 10-second rate limit; the Worker rate-limits server-side). |
| `src/utils/config-values.js`, `src/utils/site.js` | Removed `emailjsKeysFilled`. `photoMode()` returns only `'off'` or `'sms'`. |
| `src/components/PhotoPicker.vue`, `src/utils/photos.js` | Deleted, with their tests. |
| `build/site-build.js`, `vue.config.js` | Removed `missingFormKeys` / `assertFormKeys` and the call that stopped a launch build without the EmailJS and reCAPTCHA keys. `isTemplateRepo` stays. |
| `scripts/check-site.ps1` | At launch, fails when `formsEndpoint`, `formsClientId` or `turnstileSiteKey` is empty (was: the four EmailJS/reCAPTCHA keys). The `'emailjs'` photo-mode warning became a warning for any unsupported `photoMode`. |
| `package.json`, `package-lock.json` | Removed `@emailjs/browser` and `vue-recaptcha`. |
| Tests | `QuoteForm.spec.js` rewritten for the new send (payload, honeypot, `started_at`, Turnstile render and reset, Worker error text, network error). `quotePayload.spec.js` replaces `quoteEmail.spec.js`. Removed the EmailJS mock (`setup.js`), the reCAPTCHA stubs, the preview-notice and photo-attachment tests, and the form-key guard tests. The fixture's `quoteForm` uses the new keys. `check-site.spec.js` uses the new keys. |
| Docs | `SETUP.md` §1–2 rewritten for mbs-forms. `README.md`, `NEW-CLIENT.md`, `prompts/new-client-prompt.md`, `PRODUCT.md`, `DESIGN.md` (Email Exception Rule) and `TEMPLATE-CHANGES.md` updated. `.impeccable/config.json`: the detector exceptions for the deleted email-table builder removed. |

## Porting checklist

1. On a branch of the template, copy the files above and delete the removed ones.
2. In the template's `site-config.js`, replace the four EmailJS/reCAPTCHA keys with `formsEndpoint`, `formsClientId` and `turnstileSiteKey` (placeholders with the to-do marker), drop `comingSoonText` and the four photo-size keys, and limit the `photoMode` comment to `'off'` / `'sms'`.
3. `npm uninstall @emailjs/browser vue-recaptcha`.
4. `npm run lint`, `npm run test:unit`, `npm run check:template`.
5. Existing client sites keep EmailJS until each is moved over (mbs-forms README Part 2): add the client to `clients.js`, add its hostname to the Turnstile widget, then update the site.
