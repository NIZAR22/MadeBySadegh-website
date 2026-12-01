/**
 * What the quote form posts to the mbs-forms Worker (TEMPLATE-NOTES.md).
 *
 * The Worker takes a flat JSON object of strings. It lists every filled
 * customer field in the lead email, labelled from the field's name
 * (project_type becomes "Project Type"), so a field added to QUOTE_FIELDS
 * (and to the form) shows up in the email with no Worker change. Empty
 * values are left out of the email by the Worker.
 */

/**
 * Every value the quote form collects.
 *   key     the property in QuoteForm's `form` data
 *   name    the field name the Worker receives. name, email, phone and
 *           message are the names the Worker requires or treats specially.
 *   initial the value of an empty form (default '')
 */
export const QUOTE_FIELDS = [
  { key: 'name', name: 'name' },
  { key: 'phone', name: 'phone' },
  { key: 'email', name: 'email' },
  { key: 'contactMethod', name: 'preferred_contact', initial: 'Call' },
  { key: 'city', name: 'city' },
  { key: 'address', name: 'address' },
  { key: 'projectType', name: 'project_type' },
  { key: 'projectSize', name: 'project_size' },
  { key: 'timeline', name: 'timeline' },
  { key: 'message', name: 'message' }
]

// Field names the Worker reads for its spam checks (mbs-forms src/spam.js)
export const CLIENT_FIELD = 'client_id'
export const STARTED_FIELD = 'started_at'
// How long the form was open, timed in the browser (performance.now), so a
// wrong computer clock can't make a real visitor look "too fast". started_at
// is still sent for Workers older than this field.
export const ELAPSED_FIELD = 'elapsed_ms'
export const HONEYPOT_FIELD = 'website_url'
export const TURNSTILE_FIELD = 'cf-turnstile-response'

/**
 * Empty form values, from QUOTE_FIELDS, plus the honeypot
 * @returns {object}
 */
export function emptyQuoteForm () {
  const form = {}
  QUOTE_FIELDS.forEach(field => { form[field.key] = field.initial || '' })
  // Honeypot: hidden from people, but bots that fill every field fill it
  form.website = ''
  return form
}

/**
 * A form value as the string the Worker expects: trimmed text, and a
 * multi-select's choices joined with ", "
 * @param {*} value
 * @returns {string}
 */
export function fieldString (value) {
  if (Array.isArray(value)) return value.map(fieldString).filter(Boolean).join(', ')
  if (value === undefined || value === null) return ''
  return String(value).trim()
}

/**
 * The JSON body for POST /submit: the system fields the Worker's spam
 * checks need, then every customer field.
 * @param {object} form - QuoteForm's form data
 * @param {{ clientId: string, startedAt: number|string, elapsedMs: number, token: string }} system
 * @param {Array} [fields] - field list, QUOTE_FIELDS by default
 * @returns {Object<string, string>}
 */
export function quotePayload (form, system, fields = QUOTE_FIELDS) {
  const body = {
    [CLIENT_FIELD]: fieldString(system.clientId),
    [STARTED_FIELD]: String(system.startedAt),
    [ELAPSED_FIELD]: String(elapsedMs(system.elapsedMs)),
    // Sent as typed: the Worker drops the request when it isn't empty
    [HONEYPOT_FIELD]: form.website === undefined || form.website === null ? '' : String(form.website),
    [TURNSTILE_FIELD]: fieldString(system.token)
  }
  fields.forEach(field => {
    body[field.name] = fieldString(form[field.key])
  })
  return body
}

/**
 * Whole, non-negative milliseconds (performance.now() differences have
 * fractions, and a missing value counts as 0)
 * @param {number} ms
 * @returns {number}
 */
export function elapsedMs (ms) {
  const n = Number(ms)
  return Number.isFinite(n) && n > 0 ? Math.round(n) : 0
}

/**
 * The error text to show after a failed send. The Worker's own message only
 * when it marks the problem as one the visitor can fix ({ validation: true },
 * e.g. a missing name); for everything else (origin not allowed, server
 * error, a reply that isn't JSON, no reply at all) the site's own
 * call-or-text message, which names the right phone number.
 * @param {object|null} data - the Worker's JSON reply, or null
 * @param {string} fallback - the site's own message
 * @returns {string}
 */
export function visitorError (data, fallback) {
  if (data && data.validation === true && typeof data.error === 'string' && data.error.trim()) {
    return data.error.trim()
  }
  return fallback
}
