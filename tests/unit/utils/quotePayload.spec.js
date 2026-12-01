import { QUOTE_FIELDS, emptyQuoteForm, fieldString, quotePayload, elapsedMs, visitorError } from '@/utils/quotePayload'

const filledForm = {
  ...emptyQuoteForm(),
  name: '  Test User ',
  phone: '(555) 010-0123',
  email: 'test@example.com',
  contactMethod: 'Email',
  city: 'Riverton',
  address: '',
  projectType: 'Website',
  projectSize: '',
  timeline: 'Within a month',
  message: 'Need a site\nwith a form'
}

const system = { clientId: 'test-client', startedAt: 1700000000000, elapsedMs: 12345.6, token: 'tok-1' }

describe('emptyQuoteForm', () => {
  it('has every field empty, Call preselected, and an empty honeypot', () => {
    const form = emptyQuoteForm()
    QUOTE_FIELDS.forEach(field => {
      expect(form[field.key]).toBe(field.key === 'contactMethod' ? 'Call' : '')
    })
    expect(form.website).toBe('')
  })

  it('returns a fresh object every time', () => {
    expect(emptyQuoteForm()).not.toBe(emptyQuoteForm())
  })
})

describe('fieldString', () => {
  it('trims text, joins multi-select choices with ", " and turns nothing into ""', () => {
    expect(fieldString('  a  ')).toBe('a')
    expect(fieldString(['Website', ' Automation ', ''])).toBe('Website, Automation')
    expect(fieldString(null)).toBe('')
    expect(fieldString(undefined)).toBe('')
    expect(fieldString(3)).toBe('3')
  })
})

describe('quotePayload', () => {
  it('is a flat object of strings with the system fields and every customer field', () => {
    const body = quotePayload(filledForm, system)
    expect(body).toEqual({
      client_id: 'test-client',
      started_at: '1700000000000',
      elapsed_ms: '12346',
      website_url: '',
      'cf-turnstile-response': 'tok-1',
      name: 'Test User',
      phone: '(555) 010-0123',
      email: 'test@example.com',
      preferred_contact: 'Email',
      city: 'Riverton',
      address: '',
      project_type: 'Website',
      project_size: '',
      timeline: 'Within a month',
      message: 'Need a site\nwith a form'
    })
    Object.values(body).forEach(value => expect(typeof value).toBe('string'))
  })

  it('sends the honeypot exactly as typed', () => {
    expect(quotePayload({ ...filledForm, website: 'http://spam.example' }, system).website_url).toBe('http://spam.example')
  })

  it('joins a multi-select field', () => {
    const body = quotePayload({ ...filledForm, projectType: ['Website', 'Automation'] }, system)
    expect(body.project_type).toBe('Website, Automation')
  })

  it('never uses the old field names (from_name, reply_to...)', () => {
    const body = quotePayload(filledForm, system)
    ;['from_name', 'reply_to', 'user_email', 'phone_number'].forEach(name => {
      expect(body).not.toHaveProperty(name)
    })
  })
})

describe('elapsedMs', () => {
  it('is whole, non-negative milliseconds', () => {
    expect(elapsedMs(3250.7)).toBe(3251)
    expect(elapsedMs(-20)).toBe(0)
    expect(elapsedMs(undefined)).toBe(0)
    expect(elapsedMs(NaN)).toBe(0)
  })
})

describe('visitorError', () => {
  const SITE = "We couldn't send that. Please call or text (555) 010-0100."

  it("uses the Worker's message only when the visitor can fix the problem", () => {
    expect(visitorError({ ok: false, validation: true, error: ' Please enter your name. ' }, SITE)).toBe('Please enter your name.')
  })

  it("uses the site's own message for everything else", () => {
    expect(visitorError({ ok: false, error: 'Origin not allowed' }, SITE)).toBe(SITE)
    expect(visitorError({ ok: false, error: 'Server error' }, SITE)).toBe(SITE)
    expect(visitorError({ ok: false, validation: 'true', error: 'x' }, SITE)).toBe(SITE)
    expect(visitorError({ ok: false, validation: true, error: '  ' }, SITE)).toBe(SITE)
    expect(visitorError(null, SITE)).toBe(SITE)
  })
})
