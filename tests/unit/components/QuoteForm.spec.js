import { mount, createLocalVue } from '@vue/test-utils'
import Vuetify from 'vuetify'
import QuoteForm from '@/components/QuoteForm.vue'
import { makeSite } from '../fixtures/site'

const localVue = createLocalVue()

const validForm = {
  name: 'Test User',
  phone: '(555) 010-0123',
  email: 'test@example.com',
  contactMethod: 'Text',
  city: 'Riverton',
  address: '',
  projectType: 'Flooring',
  projectSize: 'Small',
  timeline: '',
  message: 'Kitchen floor, about 200 sq ft',
  website: ''
}

// Let awaited promises settle
const flushPromises = () => new Promise(resolve => setTimeout(resolve))

// A fetch() response from the Worker
const reply = (status, body) => ({
  ok: status >= 200 && status < 300,
  status,
  json: () => (body === undefined ? Promise.reject(new SyntaxError('not JSON')) : Promise.resolve(body))
})

// Stand-in for Cloudflare's Turnstile API: records the render options so a
// test can "solve" the check by calling the callback
let turnstileOptions
const turnstileMock = () => ({
  render: jest.fn((el, options) => { turnstileOptions = options; return 'widget-1' }),
  reset: jest.fn(),
  remove: jest.fn()
})

const MOUNTED_AT = 1700000000000

describe('QuoteForm.vue', () => {
  let wrapper

  beforeEach(() => {
    jest.clearAllMocks()
    turnstileOptions = null
    window.turnstile = turnstileMock()
    global.fetch = jest.fn().mockResolvedValue(reply(200, { ok: true }))
    jest.spyOn(Date, 'now').mockReturnValue(MOUNTED_AT)
  })

  afterEach(() => {
    if (wrapper) wrapper.destroy()
    wrapper = null
    jest.restoreAllMocks()
    delete window.turnstile
    delete global.fetch
  })

  const mountForm = async site => {
    wrapper = mount(QuoteForm, {
      localVue,
      vuetify: new Vuetify(),
      propsData: { site: site || makeSite() },
      attachTo: document.body
    })
    await flushPromises()
    return wrapper
  }

  // Fills the form and passes the Turnstile check
  const fillAndVerify = async (w, form = {}) => {
    await w.setData({ form: { ...validForm, ...form } })
    turnstileOptions.callback('token-123')
  }

  const submit = async w => {
    await w.find('form').trigger('submit')
    await flushPromises()
  }

  const sentBody = (call = 0) => JSON.parse(global.fetch.mock.calls[call][1].body)

  describe('fields from config', () => {
    it('offers the service-area cities plus Other', async () => {
      expect((await mountForm()).vm.cityOptions).toEqual(['Springfield', 'Riverton', 'Other'])
    })

    it('hides the project-size and timing fields when their lists are empty', async () => {
      const w = await mountForm(makeSite({ quoteForm: { projectSizes: [], timelines: [] } }))
      const text = w.text()
      expect(text).not.toContain('Project size')
      expect(text).not.toContain('When do you need it done?')
    })

    it('has a label for every visible field', async () => {
      const w = await mountForm()
      w.findAll('input:not([type="hidden"]):not([tabindex="-1"]), textarea').wrappers.forEach(input => {
        const id = input.attributes('id')
        if (input.attributes('type') === 'radio') return // labelled by v-radio's own <label for>
        expect(w.find(`label[for="${id}"]`).exists()).toBe(true)
      })
    })

    it('has no file input: the form never uploads files', async () => {
      expect((await mountForm()).find('input[type="file"]').exists()).toBe(false)
    })

    it('is live from the start: the send button is enabled', async () => {
      const button = (await mountForm()).find('button[type="submit"]')
      expect(button.attributes('disabled')).toBeUndefined()
      expect(button.text()).toBe('Request My Free Quote')
    })
  })

  describe('Turnstile', () => {
    it('renders the widget in mounted() with the site key from config', async () => {
      const w = await mountForm()
      expect(window.turnstile.render).toHaveBeenCalledTimes(1)
      const [el, options] = window.turnstile.render.mock.calls[0]
      expect(el).toBe(w.find('.turnstile').element)
      expect(options.sitekey).toBe('site_key_test')
      expect(options.theme).toBe('light')
      expect(typeof options.callback).toBe('function')
    })

    it('loads the explicit-render script when Turnstile is not on the page yet', async () => {
      delete window.turnstile
      await mountForm()
      const script = [...document.head.querySelectorAll('script')]
        .find(s => s.src === 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit')
      expect(script).toBeDefined()
    })

    it('keeps the token in state', async () => {
      const w = await mountForm()
      turnstileOptions.callback('token-abc')
      expect(w.vm.turnstileToken).toBe('token-abc')
      turnstileOptions['expired-callback']()
      expect(w.vm.turnstileToken).toBe('')
    })

    it('asks for the check before sending, and sends nothing without a token', async () => {
      const w = await mountForm()
      await w.setData({ form: { ...validForm } })
      await submit(w)

      expect(global.fetch).not.toHaveBeenCalled()
      expect(w.text()).toContain('Please complete the "Verify you are human" check')
    })
  })

  describe('sending', () => {
    it('posts a flat JSON object of strings to the endpoint from config', async () => {
      const w = await mountForm()
      await fillAndVerify(w)
      await submit(w)

      expect(global.fetch).toHaveBeenCalledTimes(1)
      const [url, options] = global.fetch.mock.calls[0]
      expect(url).toBe('https://forms.example.com/submit')
      expect(options.method).toBe('POST')
      expect(options.headers).toEqual({ 'Content-Type': 'application/json' })
      const body = sentBody()
      expect(body).toEqual({
        client_id: 'test-client',
        started_at: String(MOUNTED_AT),
        elapsed_ms: expect.stringMatching(/^\d+$/),
        website_url: '',
        'cf-turnstile-response': 'token-123',
        name: 'Test User',
        phone: '(555) 010-0123',
        email: 'test@example.com',
        preferred_contact: 'Text',
        city: 'Riverton',
        address: '',
        project_type: 'Flooring',
        project_size: 'Small',
        timeline: '',
        message: 'Kitchen floor, about 200 sq ft'
      })
      Object.values(body).forEach(value => expect(typeof value).toBe('string'))
    })

    it('sets started_at when the form mounts and resets it after a successful send', async () => {
      const w = await mountForm()
      expect(w.vm.startedAt).toBe(MOUNTED_AT)

      Date.now.mockReturnValue(MOUNTED_AT + 60000)
      await fillAndVerify(w)
      await submit(w)
      expect(sentBody().started_at).toBe(String(MOUNTED_AT))
      expect(w.vm.startedAt).toBe(MOUNTED_AT + 60000)
    })

    it("sends elapsed_ms from the browser's own clock, whatever the wall clock says", async () => {
      const perf = jest.spyOn(performance, 'now').mockReturnValue(1000)
      const w = await mountForm()
      // Wall clock jumps backwards (e.g. corrected); 8.25 s really passed
      Date.now.mockReturnValue(MOUNTED_AT - 300000)
      perf.mockReturnValue(9250.6)
      await fillAndVerify(w)
      await submit(w)
      expect(sentBody().elapsed_ms).toBe('8251')
      // A second request is timed from the successful send
      expect(w.vm.readyAt).toBe(9250.6)
    })

    it('can give up on a slow Worker (the request carries an abort signal)', async () => {
      const w = await mountForm()
      await fillAndVerify(w)
      await submit(w)
      const [, options] = global.fetch.mock.calls[0]
      expect(options.signal).toBeInstanceOf(AbortSignal)
    })

    it('shows the success message with the phone number as a backup', async () => {
      const w = await mountForm()
      await fillAndVerify(w)
      await submit(w)

      const success = w.find('[role="status"].notice--success')
      expect(success.text()).toContain('Thanks! We will reply soon.')
      expect(success.find('a[href="tel:+15550100100"]').exists()).toBe(true)
    })

    it('resets Turnstile after a successful send (tokens are single-use)', async () => {
      const w = await mountForm()
      await fillAndVerify(w)
      await submit(w)
      expect(window.turnstile.reset).toHaveBeenCalledWith('widget-1')
      expect(w.vm.turnstileToken).toBe('')
    })

    it('shows the button state while sending', async () => {
      let resolveSend
      global.fetch.mockReturnValue(new Promise(resolve => { resolveSend = resolve }))
      const w = await mountForm()
      await fillAndVerify(w)
      await w.find('form').trigger('submit')
      await w.vm.$nextTick()

      const button = w.find('button[type="submit"]')
      expect(button.text()).toContain('Sending')
      expect(button.attributes('disabled')).toBe('disabled')
      resolveSend(reply(200, { ok: true }))
      await flushPromises()
    })

    it("shows the site's own call-or-text message for a Worker error the visitor can't fix, and resets Turnstile", async () => {
      const failures = [
        reply(502, { ok: false, error: "We couldn't send your request right now. Please call or text (555) 999-0000." }),
        reply(403, { ok: false, error: 'Origin not allowed' }),
        reply(500, { ok: false, error: 'Server error' }),
        reply(404, { ok: false, error: 'Unknown form' })
      ]
      for (const failure of failures) {
        global.fetch.mockResolvedValue(failure)
        const w = await mountForm()
        await fillAndVerify(w)
        await submit(w)

        const error = w.find('[role="alert"].notice--error')
        expect(error.text().replace(/\s+/g, ' ')).toBe("We couldn't send that. Please call or text (555) 010-0100.")
        expect(error.find('a[href="tel:+15550100100"]').text()).toBe('(555) 010-0100')
        expect(window.turnstile.reset).toHaveBeenCalledWith('widget-1')
        expect(w.find('.notice--success').exists()).toBe(false)
        wrapper.destroy()
        wrapper = null
      }
    })

    it("shows the Worker's text as written for a problem the visitor can fix", async () => {
      global.fetch.mockResolvedValue(reply(400, { ok: false, validation: true, error: 'Please enter your name and a phone number or email.' }))
      const w = await mountForm()
      await fillAndVerify(w)
      await submit(w)

      const error = w.find('.notice--error')
      expect(error.text()).toBe('Please enter your name and a phone number or email.')
      expect(error.find('a').exists()).toBe(false)
    })

    it('shows the call-or-text message when the request never reaches the Worker', async () => {
      global.fetch.mockRejectedValue(new TypeError('Failed to fetch'))
      jest.spyOn(console, 'error').mockImplementation(() => {})
      const w = await mountForm()
      await fillAndVerify(w)
      await submit(w)

      const error = w.find('.notice--error')
      expect(error.text().replace(/\s+/g, ' ')).toBe("We couldn't send that. Please call or text (555) 010-0100.")
      expect(error.find('a[href="tel:+15550100100"]').exists()).toBe(true)
      expect(window.turnstile.reset).toHaveBeenCalled()
    })

    it('shows the call-or-text message for a reply that is not JSON', async () => {
      global.fetch.mockResolvedValue(reply(500))
      const w = await mountForm()
      await fillAndVerify(w)
      await submit(w)
      expect(w.find('.notice--error').text()).toContain("We couldn't send that.")
    })

    it('says "call" when the business takes no texts', async () => {
      global.fetch.mockRejectedValue(new TypeError('Failed to fetch'))
      jest.spyOn(console, 'error').mockImplementation(() => {})
      const w = await mountForm(makeSite({ smsHref: null }))
      await fillAndVerify(w)
      await submit(w)
      expect(w.find('.notice--error').text().replace(/\s+/g, ' ')).toBe("We couldn't send that. Please call (555) 010-0100.")
    })

    it('does not send when required fields are missing', async () => {
      const w = await mountForm()
      await fillAndVerify(w, { name: '', city: '' })
      await submit(w)
      expect(global.fetch).not.toHaveBeenCalled()
    })

    it('requires an email only when Email is the preferred contact method', async () => {
      const w = await mountForm()
      await fillAndVerify(w, { contactMethod: 'Email', email: '' })
      await submit(w)
      expect(global.fetch).not.toHaveBeenCalled()

      await fillAndVerify(w, { contactMethod: 'Call', email: '' })
      await submit(w)
      expect(global.fetch).toHaveBeenCalled()
    })
  })

  describe('honeypot', () => {
    it('is a real website_url input, off screen, out of the tab order and hidden from screen readers', async () => {
      const w = await mountForm()
      const honeypot = w.find('.hp')
      expect(honeypot.attributes('aria-hidden')).toBe('true')
      const input = honeypot.find('input[name="website_url"]')
      expect(input.exists()).toBe(true)
      expect(input.attributes('tabindex')).toBe('-1')
      expect(input.attributes('autocomplete')).toBe('off')
      // Off screen with CSS, not display:none (some bots skip hidden fields)
      expect(honeypot.attributes('style')).toBeUndefined()
      expect(input.attributes('type')).toBe('text')
    })

    it('sends its value, so the Worker can drop the request', async () => {
      const w = await mountForm()
      await fillAndVerify(w, { website: 'http://spam.example' })
      await submit(w)
      expect(sentBody().website_url).toBe('http://spam.example')
    })
  })

  describe("photoMode 'off'", () => {
    it('shows no photo option at all', async () => {
      expect((await mountForm()).find('.sms-photos').exists()).toBe(false)
    })
  })

  describe("photoMode 'sms'", () => {
    const smsSite = () => makeSite({ quoteForm: { photoMode: 'sms', smsPhotoBody: 'Photos for my quote:' } })

    it('shows a Text photos button with a pre-filled message and no file input', async () => {
      const w = await mountForm(smsSite())
      const link = w.find('.sms-photos a')
      expect(link.attributes('href')).toBe('sms:+15550100100?&body=Photos%20for%20my%20quote%3A')
      expect(link.text()).toContain('Text photos of your project')
      expect(w.find('input[type="file"]').exists()).toBe(false)
    })

    it('shows the Text photos button again on the success screen', async () => {
      const w = await mountForm(smsSite())
      await fillAndVerify(w)
      await submit(w)
      expect(w.find('.notice--success a[href^="sms:"]').exists()).toBe(true)
    })
  })
})
