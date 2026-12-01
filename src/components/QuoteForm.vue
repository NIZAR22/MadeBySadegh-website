<script>
// The form posts to the mbs-forms Worker (site-config.js quoteForm.formsEndpoint),
// which checks for spam and sends the lead and the customer's auto-reply.
// No keys live in the page except the public Turnstile site key.
import SITE from '@site-config'
import { formatPhoneInput } from '@/utils/format'
import { isFilled, photoMode, smsLink, uiText, asset } from '@/utils/site'
import { emptyQuoteForm, quotePayload, visitorError } from '@/utils/quotePayload'

// Give up waiting for the Worker after this long (it normally answers in ~1s)
const SEND_TIMEOUT_MS = 20000

// performance.now() never jumps when the computer's clock changes, so the
// time-trap duration is right even on a machine whose clock is wrong
const browserClock = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now())

// sessionStorage key for the optional half-filled-form draft (quoteForm.saveDraft).
// sessionStorage, never localStorage: the draft lives only as long as this
// browser tab, so personal details aren't left behind on a shared computer.
const DRAFT_KEY = 'quote-form-draft'
// Fields that go into a draft: what the visitor typed or picked. Never the
// honeypot.
const DRAFT_FIELDS = Object.keys(emptyQuoteForm()).filter(key => key !== 'website')

// Cloudflare Turnstile, the spam check the Worker verifies. render=explicit:
// the widget is drawn by turnstile.render() in mounted(), once the form exists.
const TURNSTILE_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
// Cloudflare's public test site key: always passes and works on localhost,
// so local development never needs the real key's hostname list
const TURNSTILE_TEST_KEY = '1x00000000000000000000AA'
// How long to wait for the Turnstile script before saying it didn't load
const TURNSTILE_LOAD_TIMEOUT = 15000
// Longest message accepted; long enough for detail, short enough for one email
const MESSAGE_MAX = 1000

let turnstileLoading = null

/**
 * Loads the Turnstile script once per page.
 * @returns {Promise<object>} window.turnstile
 */
function loadTurnstile () {
  if (window.turnstile) return Promise.resolve(window.turnstile)
  if (!turnstileLoading) {
    turnstileLoading = new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = TURNSTILE_SRC
      script.async = true
      script.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error('Turnstile missing')))
      script.onerror = () => {
        turnstileLoading = null
        reject(new Error('Turnstile failed to load'))
      }
      document.head.appendChild(script)
    })
  }
  return turnstileLoading
}

// Empty form values come from QUOTE_FIELDS (utils/quotePayload.js), the same
// list the request body is built from. A function so every reset gets a
// fresh object.
const emptyForm = emptyQuoteForm

/**
 * A fresh form for this site. Optional quoteForm.preselectContact: false
 * leaves "Best way to reach you" unchosen, so the visitor picks one and the
 * phone number is never required by a default they didn't choose. Missing:
 * 'Call' is preselected, as before.
 * @param {object} site
 * @returns {object}
 */
function freshForm (site) {
  const form = emptyForm()
  if ((site.quoteForm || {}).preselectContact === false) form.contactMethod = ''
  return form
}

export default {
  name: 'QuoteForm',

  props: {
    site: { type: Object, default: () => SITE }
  },

  data () {
    return {
      form: freshForm(this.site),
      // 'idle' | 'sending' | 'success' | 'error'
      status: 'idle',
      errorMessage: '',
      messageMax: MESSAGE_MAX,

      // Time trap: when the form appeared. The Worker drops sends that come
      // less than 3 seconds later (bots). Set in mounted(), reset after each
      // successful send. readyAt is the same moment on the browser's own
      // clock (performance.now), used for elapsed_ms; startedAt (wall clock)
      // is kept for older Workers.
      startedAt: 0,
      readyAt: 0,

      // Turnstile: the token is single-use, so the widget is reset after
      // every send, success or failure
      turnstileToken: '',
      turnstileReady: false,
      turnstileFailed: false,
      turnstileRequired: false,

      // quoteForm.collapseOptional: whether "Add more details" is open
      detailsOpen: false,

      rules: {
        name: [
          v => !!(v && v.trim()) || 'Please enter your name',
          v => (v && v.trim().length >= 2) || 'Name must be at least 2 characters'
        ],
        // Required, unless quoteForm.phoneOptionalForEmail is on and the
        // visitor asked for an email reply. A number that is entered must
        // still be complete.
        phone: [
          v => !this.phoneRequired || !!v || 'Please enter a phone number',
          v => (!v && !this.phoneRequired) || (v && v.replace(/\D/g, '').length === 10) || 'Phone number must be 10 digits'
        ],
        // Email is only required when it's the preferred way to reply
        email: [
          v => this.form.contactMethod !== 'Email' || !!(v && v.trim()) || 'Please enter your email, or choose Call or Text',
          v => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'Please enter a valid email'
        ],
        // Only reachable when nothing is preselected (quoteForm.preselectContact: false)
        contactMethod: [v => !!v || 'Please choose how I should reply'],
        city: [v => !!v || 'Please choose your city'],
        projectType: [v => !!v || 'Please choose a project type'],
        message: [v => !v || v.length <= MESSAGE_MAX || `Please keep it under ${MESSAGE_MAX} characters`]
      }
    }
  },

  computed: {
    q () {
      return this.site.quoteForm
    },
    cityOptions () {
      return [...this.site.serviceArea, 'Other']
    },
    mode () {
      return photoMode(this.site)
    },
    smsPhotosHref () {
      return smsLink(this.site, this.q.smsPhotoBody)
    },
    // Local development uses Cloudflare's test key; builds use the site's key
    turnstileSiteKey () {
      if (process.env.NODE_ENV === 'development') return TURNSTILE_TEST_KEY
      return isFilled(this.q.turnstileSiteKey) ? this.q.turnstileSiteKey : ''
    },
    // "call or text" only when the business takes texts (smsHref set)
    reachVerb () {
      return this.site.smsHref ? 'call or text' : 'call'
    },
    // Shown when the request never reached the Worker (offline, blocked)
    networkErrorMessage () {
      return `We couldn't send that. Please ${this.reachVerb} ${this.site.phoneDisplay}.`
    },
    // The error text with the phone number as a tappable link: the Worker's
    // messages already name the number, so it isn't repeated after them
    errorParts () {
      const phone = this.site.phoneDisplay
      const at = phone ? this.errorMessage.indexOf(phone) : -1
      if (at < 0) return { before: this.errorMessage, phone: '', after: '' }
      return {
        before: this.errorMessage.slice(0, at),
        phone,
        after: this.errorMessage.slice(at + phone.length)
      }
    },
    sending () {
      return this.status === 'sending'
    },
    submitLabel () {
      return this.sending ? 'Sending…' : (this.q.submitLabel || 'Request My Free Quote')
    },
    // Optional wording overrides from quoteForm (title, sizeLabel;
    // submitLabel is used above). Missing keys keep the template's quote
    // wording, so existing client sites don't change.
    formTitle () {
      return this.q.title || 'Get a Free Quote'
    },
    // "(optional)" is added here, like on the form's other optional fields
    sizeFieldLabel () {
      return `${this.q.sizeLabel || 'Project size'} (optional)`
    },
    // Optional quoteForm.showAddress: only an explicit false hides the
    // "Street address (optional)" field, for businesses that never visit
    // the customer. Missing or true: shown, exactly as before.
    showAddress () {
      return this.q.showAddress !== false
    },
    // Optional quoteForm.phoneOptionalForEmail: true makes the phone number
    // optional when the visitor chooses an email reply (it's still checked
    // if they type one). Missing: phone is always required, as before.
    phoneRequired () {
      // Nothing preselected: required only once Call or Text is chosen
      if (this.q.preselectContact === false) return ['Call', 'Text'].includes(this.form.contactMethod)
      return !(this.q.phoneOptionalForEmail === true && this.form.contactMethod === 'Email')
    },
    // Ask the reply method before the contact fields (see the template)
    contactFirst () {
      return this.q.preselectContact === false
    },
    contactMethodLabel () {
      return this.q.preselectContact === false ? 'Best way to reach you *' : 'Best way to reach you'
    },
    phoneLabel () {
      return this.phoneRequired ? 'Phone *' : 'Phone (optional)'
    },
    // Optional quoteForm.timelineLabel, e.g. 'Timeline': " (optional)" is
    // added, as on the other optional fields. Missing: the original label.
    timelineFieldLabel () {
      return isFilled(this.q.timelineLabel) ? `${this.q.timelineLabel} (optional)` : 'When do you need it done? (optional)'
    },
    // Optional quoteForm.reassurance: one line above the send button (what
    // happens next). Missing: no line.
    reassurance () {
      return isFilled(this.q.reassurance) ? this.q.reassurance : ''
    },
    // Optional quoteForm.collapseOptional: true tucks the optional fields
    // (size/budget, timeline, details) under an "Add more details
    // (optional)" toggle, so the form starts short. Missing: all shown.
    collapseOptional () {
      return this.q.collapseOptional === true
    },
    // Optional quoteForm.headingImage: a small decorative image (about 48px)
    // in the section heading, e.g. a mascot. Missing: no image.
    headingImage () {
      return asset(this.q.headingImage)
    },
    // Fixed wording, overridable through ui.text (see uiText)
    text () {
      const t = (key, fallback, allowEmpty = false) => uiText(this.site, key, fallback, { allowEmpty })
      return {
        lead: t('quote.lead', 'Tell us about your project and we\'ll get back to you.'),
        successSooner: t('quote.successSooner', 'Need to reach us sooner?'),
        phoneHint: t('quote.phoneHint', 'So we can call or text you back', true),
        messageHint: t('quote.messageHint', 'What needs doing, rough sizes, anything we should know', true),
        privacy: t('quote.privacy', 'We only use your details to reply to your request.'),
        textUs: t('quote.textUs', 'Text us'),
        moreDetails: t('quote.moreDetails', 'Add more details (optional)')
      }
    }
  },

  watch: {
    // Re-check the email (and phone) fields when the preferred contact method changes
    'form.contactMethod' () {
      this.$nextTick(() => {
        const email = this.$refs.email
        // Asked first (contactFirst): the email field is still ahead of the
        // visitor, so don't flag it as missing before they reach it; only
        // re-check a typed value or clear an error already shown
        if (email && (!this.contactFirst || this.form.email || email.hasError)) email.validate()
        const phone = this.$refs.phone
        const optional = this.q.phoneOptionalForEmail === true || this.q.preselectContact === false
        // Typed, or already showing an error that may no longer apply
        if (optional && phone && (this.form.phone || phone.hasError)) phone.validate()
      })
    },
    // quoteForm.saveDraft: keep a copy of the half-filled form for this tab
    form: {
      deep: true,
      handler () {
        this.saveDraft()
      }
    }
  },

  created () {
    this.restoreDraft()
  },

  mounted () {
    this.startedAt = Date.now()
    this.readyAt = browserClock()
    this.setupTurnstile()
  },

  beforeDestroy () {
    this.destroyed = true
    clearTimeout(this.turnstileWait)
    if (this.turnstileWidget !== undefined && window.turnstile && window.turnstile.remove) {
      window.turnstile.remove(this.turnstileWidget)
    }
  },

  methods: {
    /**
     * Loads Turnstile and draws the widget above the send button. If the
     * script doesn't arrive in time, a message offers the phone instead.
     */
    setupTurnstile () {
      if (!this.turnstileSiteKey) return
      this.turnstileWait = setTimeout(() => {
        if (!this.turnstileReady) this.turnstileFailed = true
      }, TURNSTILE_LOAD_TIMEOUT)
      loadTurnstile()
        .then(turnstile => {
          if (this.destroyed || !this.$refs.turnstile) return
          this.turnstileWidget = turnstile.render(this.$refs.turnstile, {
            sitekey: this.turnstileSiteKey,
            // The site is always light; 'auto' would follow a dark-mode
            // phone and draw a dark box on the cream page
            theme: 'light',
            callback: this.onTurnstileToken,
            'expired-callback': this.onTurnstileExpired,
            'error-callback': this.onTurnstileError
          })
          this.turnstileReady = true
          this.turnstileFailed = false
          clearTimeout(this.turnstileWait)
        })
        .catch(() => {
          this.turnstileFailed = true
        })
    },
    onTurnstileToken (token) {
      this.turnstileToken = token
      this.turnstileRequired = false
      this.turnstileFailed = false
    },
    onTurnstileExpired () {
      this.turnstileToken = ''
    },
    onTurnstileError () {
      this.turnstileToken = ''
      this.turnstileFailed = true
    },
    // A token can only be verified once, so every attempt needs a fresh one
    resetTurnstile () {
      this.turnstileToken = ''
      if (this.turnstileWidget !== undefined && window.turnstile) {
        window.turnstile.reset(this.turnstileWidget)
      }
    },

    /**
     * The tab's sessionStorage, or null when drafts are off
     * (quoteForm.saveDraft not true) or storage is blocked (some private
     * browsing modes throw on access)
     * @returns {Storage|null}
     */
    draftStore () {
      if (this.q.saveDraft !== true) return null
      try {
        return window.sessionStorage || null
      } catch (error) {
        return null
      }
    },

    /** Saves the visitor's entries (never the honeypot) */
    saveDraft () {
      const store = this.draftStore()
      if (!store) return
      const draft = {}
      DRAFT_FIELDS.forEach(key => { draft[key] = this.form[key] })
      try {
        store.setItem(DRAFT_KEY, JSON.stringify(draft))
      } catch (error) {
        // Storage full or blocked: the form still works, it just won't survive a reload
      }
    },

    /**
     * Puts a saved draft back after a reload. Only known fields with text
     * values are taken, so a stale or tampered draft can't add anything.
     * Opens the optional-details toggle if the draft filled any of them.
     */
    restoreDraft () {
      const store = this.draftStore()
      if (!store) return
      let draft
      try {
        draft = JSON.parse(store.getItem(DRAFT_KEY) || 'null')
      } catch (error) {
        draft = null
      }
      if (!draft || typeof draft !== 'object') return
      DRAFT_FIELDS.forEach(key => {
        if (typeof draft[key] === 'string') this.form[key] = draft[key]
      })
      this.detailsOpen = !!(this.form.projectSize || this.form.timeline || this.form.message)
    },

    clearDraft () {
      const store = this.draftStore()
      if (!store) return
      try {
        store.removeItem(DRAFT_KEY)
      } catch (error) {
        // Nothing to clear
      }
    },

    // <details> reports its own open/closed state; keep it in step
    onDetailsToggle (event) {
      this.detailsOpen = event.target.open
    },

    formatPhone () {
      if (this.form.phone) this.form.phone = formatPhoneInput(this.form.phone)
    },

    /**
     * The JSON body for the Worker (see utils/quotePayload.js)
     * @returns {Object<string, string>}
     */
    payload () {
      return quotePayload(this.form, {
        clientId: this.q.formsClientId,
        startedAt: this.startedAt,
        elapsedMs: browserClock() - this.readyAt,
        token: this.turnstileToken
      })
    },

    /**
     * Shows the error state; the message comes from visitorError(): the
     * Worker's wording only for problems the visitor can fix, otherwise the
     * site's own call-or-text message
     * @param {string} message
     */
    showError (message) {
      this.status = 'error'
      this.errorMessage = message
      this.$nextTick(() => {
        if (this.$refs.errorBox) this.$refs.errorBox.focus()
      })
    },

    async submit () {
      // Validate every field; move focus to the first that needs fixing.
      // A field tucked inside the closed optional-details toggle can't take
      // focus, so the toggle opens first.
      if (!this.$refs.form.validate()) {
        const firstInvalid = this.$refs.form.inputs.find(input => input.hasError)
        if (firstInvalid) {
          const details = this.$refs.more
          if (details && !details.open && firstInvalid.$el && details.contains(firstInvalid.$el)) {
            this.detailsOpen = true
            await this.$nextTick()
          }
          firstInvalid.focus()
        }
        return
      }

      if (!this.turnstileToken) {
        this.turnstileRequired = true
        return
      }

      this.status = 'sending'
      this.errorMessage = ''
      let response
      let data = null
      const controller = typeof AbortController === 'function' ? new AbortController() : null
      const timer = controller ? setTimeout(() => controller.abort(), SEND_TIMEOUT_MS) : null
      try {
        response = await fetch(this.q.formsEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(this.payload()),
          signal: controller ? controller.signal : undefined
        })
        try {
          data = await response.json()
        } catch (error) {
          data = null
        }
      } catch (error) {
        // Never reached the Worker or no answer in time: offline, blocked,
        // a DNS problem or the timeout above
        /* eslint-disable-next-line no-console */
        console.error('Form send failed:', error)
        this.resetTurnstile()
        this.showError(this.networkErrorMessage)
        return
      } finally {
        if (timer) clearTimeout(timer)
      }

      this.resetTurnstile()
      if (response.ok && data && data.ok === true) {
        this.finishSuccess()
        return
      }
      // Only a problem the visitor can fix shows the Worker's text; origin
      // not allowed, server errors and non-JSON replies get the site's own
      // call-or-text message
      this.showError(visitorError(data, this.networkErrorMessage))
    },

    /**
     * Shows the success panel and clears the form for a possible next request
     */
    finishSuccess () {
      this.status = 'success'
      this.form = freshForm(this.site)
      this.detailsOpen = false
      // A new request starts a new time-trap clock
      this.startedAt = Date.now()
      this.readyAt = browserClock()
      // Sent: nothing to restore any more (the watcher above re-saves the
      // empty form first, so the stored copy is removed after it)
      this.$nextTick(() => this.clearDraft())
      if (this.$refs.form) this.$refs.form.resetValidation()
      // Move focus to the confirmation so keyboard and screen reader users
      // hear it, and scroll it into view on phones
      this.$nextTick(() => {
        if (this.$refs.successBox) {
          this.$refs.successBox.focus()
          if (this.$refs.successBox.scrollIntoView) {
            this.$refs.successBox.scrollIntoView({ block: 'center' })
          }
        }
      })
    },

    startOver () {
      this.status = 'idle'
      this.$nextTick(() => {
        const first = this.$el.querySelector('input')
        if (first) first.focus()
      })
    }
  }
}
</script>

<style scoped>
.form-card {
  max-width: 820px;
  margin: 0 auto;
  padding: clamp(20px, 4vw, 40px);
  border-top: 4px solid var(--color-accent);
}

.row-2 {
  display: grid;
  gap: 0 16px;
  grid-template-columns: 1fr;
}

@media (min-width: 700px) {
  .row-2 {
    grid-template-columns: 1fr 1fr;
  }
}

/* Larger text in fields for easier reading on phones */
.form-card ::v-deep .v-input input,
.form-card ::v-deep .v-input textarea,
.form-card ::v-deep .v-select__selection {
  font-size: 1.0625rem;
}

/* Vuetify's 12px line height is for 12px text; hints at this size need more */
.form-card ::v-deep .v-messages__message {
  font-size: 0.9375rem;
  line-height: 1.35;
}

.form-card ::v-deep .v-messages {
  min-height: 20px;
}

/* Visible text colour for Vuetify hints (its default grey is too light) */
.form-card ::v-deep .v-messages:not(.error--text) {
  color: var(--color-muted);
}

/* Honeypot: off screen for people, still in the form for bots. Not
   display:none, which some bots detect and skip. */
.hp {
  position: absolute;
  left: -10000px;
  width: 1px;
  height: 1px;
  overflow: hidden;
}

.sms-photos {
  margin: 8px 0 24px;
  padding: 16px;
  border: 1px dashed var(--color-muted);
  border-radius: var(--radius);
}

.sms-photos p {
  margin: 0 0 10px;
}

.notice {
  padding: 16px 20px;
  border-radius: var(--radius);
  margin: 0 0 24px;
  font-size: 1.0625rem;
}

.notice:focus {
  outline: 3px solid var(--color-accent);
  outline-offset: 2px;
}

.notice--error {
  background-color: #FDECEA;
  color: #7A1C14;
  border-left: 5px solid #B3261E;
}

.notice--success {
  background-color: #EAF4EA;
  color: #1B4D1F;
  border-left: 5px solid #2E7D32;
}

/* Plain links in a notice take the notice's text colour (contrast-checked
   for each notice). Buttons are excluded: they keep their own
   contrast-checked colours (e.g. onPrimary on primary). */
.notice a:not(.btn) {
  color: inherit !important;
  font-weight: 700;
}

.notice h3 {
  color: inherit;
  font-size: 1.4rem;
  margin: 0 0 8px;
}

/* The Turnstile widget sits above the send button */
.turnstile {
  min-height: 65px;
}

.turnstile-help {
  color: #B3261E;
  font-weight: 600;
  margin: 8px 0 0;
}

.required-note {
  margin: 0 0 16px;
}

.actions {
  display: flex;
  flex-direction: column;
  gap: 12px;
  align-items: center;
}

.privacy {
  text-align: center;
  margin: 16px 0 0;
  font-size: 0.9375rem;
}

/* quoteForm.headingImage: sits in the title line, before the words */
.heading-image {
  display: inline-block;
  width: 48px;
  height: 48px;
  margin-right: 10px;
  vertical-align: middle;
}

/* quoteForm.reassurance: centred above the send button, in body text */
.reassurance {
  margin: 0;
  max-width: 60ch;
  text-align: center;
  font-weight: 600;
}

/* quoteForm.collapseOptional: the toggle is a full-width, 48px row with a
   visible chevron that turns when open */
.more {
  margin: 0 0 20px;
}

.more__toggle {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 48px;
  padding: 0 4px;
  cursor: pointer;
  font-weight: 700;
  color: var(--color-text);
  list-style: none;
}

.more__toggle::-webkit-details-marker {
  display: none;
}

.more__toggle::before {
  content: '';
  width: 10px;
  height: 10px;
  border-right: 3px solid currentColor;
  border-bottom: 3px solid currentColor;
  transform: rotate(-45deg);
  transition: transform 0.15s ease;
}

.more[open] > .more__toggle::before {
  transform: rotate(45deg);
}

.more__fields {
  padding-top: 12px;
}
</style>

<template>
  <section id="quote" class="section section--surface" aria-labelledby="quote-title">
    <div class="container-narrow">
      <h2 id="quote-title" class="section-title">
        <!-- Optional (quoteForm.headingImage): decorative, the title says it all -->
        <img
          v-if="headingImage"
          class="heading-image"
          :src="headingImage"
          alt=""
          aria-hidden="true"
          width="48"
          height="48"
          loading="lazy"
          decoding="async"
        >
        {{ formTitle }}
      </h2>
      <p class="section-lead">
        {{ text.lead }} Prefer to talk?
        Call <a class="text-link" :href="site.phoneHref">{{ site.phoneDisplay }}</a>.
      </p>

      <div class="card form-card">
        <!-- SUCCESS: replaces the form, with the phone number as a backup -->
        <div
          v-if="status === 'success'"
          ref="successBox"
          class="notice notice--success"
          role="status"
          tabindex="-1"
        >
          <h3>Request sent</h3>
          <p>{{ q.successMessage }}</p>
          <p>{{ text.successSooner }} Call <a :href="site.phoneHref">{{ site.phoneDisplay }}</a>.</p>
          <p v-if="mode === 'sms'">
            <a class="btn btn--primary" :href="smsPhotosHref">
              <span class="mdi mdi-camera" aria-hidden="true"></span>
              Text photos of your project
            </a>
          </p>
          <button type="button" class="btn btn--outline" @click="startOver">Send another request</button>
        </div>

        <v-form
          v-show="status !== 'success'"
          ref="form"
          @submit.prevent="submit"
        >
          <!-- ERROR: kept above the fields, with the phone number as a fallback -->
          <div
            v-if="status === 'error'"
            ref="errorBox"
            class="notice notice--error"
            role="alert"
            tabindex="-1"
          >
            <!-- The message already names the number; it becomes the link -->
            {{ errorParts.before }}<a v-if="errorParts.phone" :href="site.phoneHref">{{ errorParts.phone }}</a>{{ errorParts.after }}
          </div>

          <p class="required-note muted">Fields marked * are required.</p>

          <!-- quoteForm.preselectContact: false asks "Best way to reach you"
               right after the name, so Phone and Email show whether they
               are required before the visitor reaches them. Otherwise the
               template's order: name and phone, the choice, then email. -->
          <template v-if="contactFirst">
            <v-text-field
              v-model="form.name"
              label="Your name *"
              outlined
              :rules="rules.name"
              autocomplete="name"
              required
            ></v-text-field>
            <v-radio-group
              v-model="form.contactMethod"
              :label="contactMethodLabel"
              :rules="rules.contactMethod"
              row
              class="mt-0"
            >
              <v-radio label="Call" value="Call"></v-radio>
              <v-radio label="Text" value="Text"></v-radio>
              <v-radio label="Email" value="Email"></v-radio>
            </v-radio-group>
            <div class="row-2">
              <v-text-field
                ref="phone"
                v-model="form.phone"
                :label="phoneLabel"
                type="tel"
                outlined
                :rules="rules.phone"
                autocomplete="tel-national"
                :required="phoneRequired"
                :hint="text.phoneHint"
                @input="formatPhone"
              ></v-text-field>
              <v-text-field
                ref="email"
                v-model="form.email"
                :label="form.contactMethod === 'Email' ? 'Email *' : 'Email (optional)'"
                type="email"
                outlined
                :rules="rules.email"
                autocomplete="email"
              ></v-text-field>
            </div>
          </template>
          <template v-else>
            <div class="row-2">
              <v-text-field
                v-model="form.name"
                label="Your name *"
                outlined
                :rules="rules.name"
                autocomplete="name"
                required
              ></v-text-field>
              <v-text-field
                ref="phone"
                v-model="form.phone"
                :label="phoneLabel"
                type="tel"
                outlined
                :rules="rules.phone"
                autocomplete="tel-national"
                :required="phoneRequired"
                :hint="text.phoneHint"
                @input="formatPhone"
              ></v-text-field>
            </div>

            <v-radio-group
              v-model="form.contactMethod"
              :label="contactMethodLabel"
              :rules="rules.contactMethod"
              row
              class="mt-0"
            >
              <v-radio label="Call" value="Call"></v-radio>
              <v-radio label="Text" value="Text"></v-radio>
              <v-radio label="Email" value="Email"></v-radio>
            </v-radio-group>

            <v-text-field
              ref="email"
              v-model="form.email"
              :label="form.contactMethod === 'Email' ? 'Email *' : 'Email (optional)'"
              type="email"
              outlined
              :rules="rules.email"
              autocomplete="email"
            ></v-text-field>
          </template>

          <!-- Two columns only when the address field shows; otherwise City
               takes the full width instead of leaving an empty half -->
          <div :class="{ 'row-2': showAddress }">
            <v-select
              v-model="form.city"
              :items="cityOptions"
              label="City *"
              outlined
              :rules="rules.city"
              :menu-props="{ offsetY: true }"
            ></v-select>
            <v-text-field
              v-if="showAddress"
              v-model="form.address"
              label="Street address (optional)"
              outlined
              autocomplete="street-address"
            ></v-text-field>
          </div>

          <!-- Default layout: project type and size side by side, then
               timeline and details. With quoteForm.collapseOptional, project
               type takes the row and the three optional fields sit inside
               a closed "Add more details (optional)" toggle. -->
          <div :class="{ 'row-2': !collapseOptional }">
            <v-select
              v-model="form.projectType"
              :items="q.projectTypes"
              label="Project type *"
              outlined
              :rules="rules.projectType"
              :prepend-inner-icon="site.industryIcon"
              :menu-props="{ offsetY: true }"
            ></v-select>
            <v-select
              v-if="!collapseOptional && q.projectSizes && q.projectSizes.length"
              v-model="form.projectSize"
              :items="q.projectSizes"
              :label="sizeFieldLabel"
              outlined
              clearable
              :menu-props="{ offsetY: true }"
            ></v-select>
          </div>

          <template v-if="!collapseOptional">
            <v-select
              v-if="q.timelines && q.timelines.length"
              v-model="form.timeline"
              :items="q.timelines"
              :label="timelineFieldLabel"
              outlined
              clearable
              :menu-props="{ offsetY: true }"
            ></v-select>

            <v-textarea
              v-model="form.message"
              label="Project details (optional)"
              outlined
              auto-grow
              rows="4"
              :counter="messageMax"
              :rules="rules.message"
              :hint="text.messageHint"
            ></v-textarea>
          </template>

          <!-- Native <details>: keyboard and screen-reader friendly, and
               works without any extra script -->
          <details
            v-else
            ref="more"
            class="more"
            :open="detailsOpen"
            @toggle="onDetailsToggle"
          >
            <summary class="more__toggle">{{ text.moreDetails }}</summary>
            <div class="more__fields">
              <v-select
                v-if="q.projectSizes && q.projectSizes.length"
                v-model="form.projectSize"
                :items="q.projectSizes"
                :label="sizeFieldLabel"
                outlined
                clearable
                :menu-props="{ offsetY: true }"
              ></v-select>
              <v-select
                v-if="q.timelines && q.timelines.length"
                v-model="form.timeline"
                :items="q.timelines"
                :label="timelineFieldLabel"
                outlined
                clearable
                :menu-props="{ offsetY: true }"
              ></v-select>
              <v-textarea
                v-model="form.message"
                label="Project details (optional)"
                outlined
                auto-grow
                rows="4"
                :counter="messageMax"
                :rules="rules.message"
                :hint="text.messageHint"
              ></v-textarea>
            </div>
          </details>

          <!-- Photos are texted ('sms'); the form never uploads files -->
          <div v-if="mode === 'sms'" class="sms-photos">
            <p>Have photos? Text them straight to us; it's the quickest way to get an accurate quote.</p>
            <a class="btn btn--outline" :href="smsPhotosHref">
              <span class="mdi mdi-camera" aria-hidden="true"></span>
              Text photos of your project
            </a>
          </div>

          <!-- Honeypot (see .hp): hidden from people and screen readers. The
               Worker drops any request where website_url isn't empty. -->
          <div class="hp" aria-hidden="true">
            <label for="quote-website">Leave this field empty</label>
            <input id="quote-website" v-model="form.website" type="text" name="website_url" tabindex="-1" autocomplete="off">
          </div>

          <!-- Turnstile spam check, drawn by turnstile.render() in mounted() -->
          <div v-if="turnstileSiteKey" class="mb-4">
            <div ref="turnstile" class="turnstile"></div>
            <p v-if="turnstileRequired" class="turnstile-help" role="alert">
              Please complete the "Verify you are human" check above before sending.
            </p>
            <p v-if="turnstileFailed" class="turnstile-help" role="alert">
              The spam check couldn't load, so the form can't be sent right now.
              Please {{ reachVerb }} <a :href="site.phoneHref">{{ site.phoneDisplay }}</a>.
            </p>
          </div>

          <div class="actions">
            <!-- Optional (quoteForm.reassurance): what happens after sending -->
            <p v-if="reassurance" class="reassurance">{{ reassurance }}</p>
            <button
              type="submit"
              class="btn btn--lg btn--block btn--accent"
              :disabled="sending"
              :aria-busy="sending ? 'true' : 'false'"
            >
              <span :class="['mdi', sending ? 'mdi-loading mdi-spin' : 'mdi-send']" aria-hidden="true"></span>
              {{ submitLabel }}
            </button>
            <p class="sr-only" aria-live="polite">{{ sending ? 'Sending your request' : '' }}</p>
          </div>

          <p class="privacy muted">{{ text.privacy }}</p>
        </v-form>
      </div>
    </div>
  </section>
</template>
