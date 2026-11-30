/**
 * Optional config keys added for the madebysadegh.work retro restyle and its
 * critique fixes (see TEMPLATE-CHANGES.md, "Retro restyle keys").
 *
 * Every key is tested both ways: missing (the template's original output) and
 * set (the new behaviour), so client sites whose configs don't have these
 * keys are unaffected.
 */
import { mount, createLocalVue } from '@vue/test-utils'
import Vuetify from 'vuetify'
import App from '@/App.vue'
import AboutSection from '@/components/AboutSection.vue'
import ContactSection from '@/components/ContactSection.vue'
import GallerySection from '@/components/GallerySection.vue'
import HeroSection from '@/components/HeroSection.vue'
import QuoteForm from '@/components/QuoteForm.vue'
import ServicesSection from '@/components/ServicesSection.vue'
import SiteFooter from '@/components/SiteFooter.vue'
import WhyChooseSection from '@/components/WhyChooseSection.vue'
import { makeSite } from '../fixtures/site'

const localVue = createLocalVue()
const tick = () => new Promise(resolve => setTimeout(resolve))

const lazyStubs = {
  GallerySection: { name: 'GallerySection', render: h => h('section', { attrs: { id: 'projects' } }) },
  FacebookFeed: { name: 'FacebookFeed', render: h => h('section', { attrs: { id: 'facebook' } }) },
  QuoteForm: { name: 'QuoteForm', render: h => h('section', { attrs: { id: 'quote' } }) }
}
const mountApp = site => mount(App, { localVue, vuetify: new Vuetify(), propsData: { site }, stubs: lazyStubs })
const mountWith = (component, site) => mount(component, { localVue, vuetify: new Vuetify(), propsData: { site } })

const RecaptchaStub = { name: 'VueRecaptcha', render: h => h('div'), methods: { reset () {} } }
const mountForm = site => mount(QuoteForm, {
  localVue,
  vuetify: new Vuetify(),
  propsData: { site },
  stubs: { VueRecaptcha: RecaptchaStub, PhotoPicker: true }
})
const labels = wrapper => wrapper.findAll('label').wrappers.map(l => l.text())
// The hint each text field / textarea was given (Vuetify shows it on focus)
const hints = wrapper => wrapper.findAllComponents({ name: 'v-text-field' }).wrappers.concat(wrapper.findAllComponents({ name: 'v-textarea' }).wrappers).map(w => w.props('hint')).filter(Boolean)

describe('App: theme style switches (buttonStyle, cardStyle, focusRing, typeScale, headingOrnament)', () => {
  it('without the keys: no extra classes on the page root', () => {
    const root = mountApp(makeSite()).find('.v-application')
    ;['buttons--ink', 'cards--ink', 'focus--contrast', 'type--readable', 'ornament--sparkle'].forEach(name => {
      expect(root.classes()).not.toContain(name)
    })
  })

  it('adds one class per switch that has its exact value', () => {
    const root = mountApp(makeSite({
      theme: { buttonStyle: 'ink', cardStyle: 'ink', focusRing: 'contrast', typeScale: 'readable', headingOrnament: 'sparkle' }
    })).find('.v-application')
    expect(root.classes()).toEqual(expect.arrayContaining(['buttons--ink', 'cards--ink', 'focus--contrast', 'type--readable', 'ornament--sparkle']))
  })

  it('ignores other values', () => {
    const root = mountApp(makeSite({ theme: { buttonStyle: 'round', cardStyle: true } })).find('.v-application')
    expect(root.classes()).not.toContain('buttons--ink')
    expect(root.classes()).not.toContain('cards--ink')
  })

  it("marks the desktop menu's quote link as nav__cta (styled only by buttonStyle: 'ink')", () => {
    const link = mountApp(makeSite()).find('.nav a[href="#quote"]')
    expect(link.classes()).toContain('nav__cta')
  })
})

describe('App: menu.textButton', () => {
  it('without the key: the drawer has Call Now only', () => {
    const call = mountApp(makeSite()).find('.drawer__call')
    expect(call.findAll('a').length).toBe(1)
    expect(call.find('a[href^="sms:"]').exists()).toBe(false)
  })

  it('adds a Text button beside Call Now', () => {
    const call = mountApp(makeSite({ menu: { textButton: true } })).find('.drawer__call')
    expect(call.classes()).toContain('drawer__call--pair')
    const text = call.find('a[href^="sms:"]')
    expect(text.attributes('href')).toBe('sms:+15550100100')
    expect(text.text()).toBe('Text')
  })

  it('takes its label from ui.text, and needs smsHref', () => {
    const labelled = mountApp(makeSite({ menu: { textButton: true }, ui: { text: { 'menu.textLabel': 'Text Me' } } }))
    expect(labelled.find('.drawer__call a[href^="sms:"]').text()).toBe('Text Me')
    const noSms = mountApp(makeSite({ menu: { textButton: true }, smsHref: '' }))
    expect(noSms.find('.drawer__call a[href^="sms:"]').exists()).toBe(false)
  })
})

describe('App: floating call button label (ui.text fab.callLabel)', () => {
  it('without the key: "Call us at <phone>"', () => {
    expect(mountApp(makeSite()).find('.fab-call').attributes('aria-label')).toBe('Call us at (555) 010-0100')
  })

  it('uses the configured label', () => {
    const site = makeSite({ ui: { text: { 'fab.callLabel': 'Call Alex at {phone}' } } })
    expect(mountApp(site).find('.fab-call').attributes('aria-label')).toBe('Call Alex at (555) 010-0100')
  })
})

describe('App: layout.sectionOrder', () => {
  const ids = wrapper => wrapper.findAll('main > section').wrappers.map(s => s.attributes('id'))

  it('without the key: the template order, no background classes added, why-choose inside Services', () => {
    const wrapper = mountApp(makeSite())
    expect(ids(wrapper)).toEqual(['top', 'services', 'service-area', 'projects', 'about', 'reviews', 'facebook', 'quote', 'contact'])
    expect(wrapper.find('#services .why').exists()).toBe(true)
    expect(wrapper.find('#why').exists()).toBe(false)
    expect(wrapper.find('#contact').classes()).not.toContain('section--plain')
    expect(wrapper.find('#services').classes()).not.toContain('section--surface')
  })

  it("follows the configured order; 'why' becomes its own section and leaves Services", () => {
    const wrapper = mountApp(makeSite({
      layout: { sectionOrder: ['services', 'gallery', 'why', 'about', 'serviceArea', 'quoteForm', 'contact'] }
    }))
    expect(ids(wrapper)).toEqual(['top', 'services', 'projects', 'why', 'about', 'service-area', 'quote', 'contact', 'reviews', 'facebook'])
    expect(wrapper.find('#services .why').exists()).toBe(false)
    expect(wrapper.find('#why h2').text()).toBe('Why Choose Example Home Services')
  })

  it('alternates surface and page backgrounds by position', () => {
    const wrapper = mountApp(makeSite({ layout: { sectionOrder: ['services', 'gallery', 'why', 'about'] } }))
    const classes = id => wrapper.find(`#${id}`).classes()
    expect(classes('services')).toContain('section--surface')
    expect(classes('projects')).toContain('section--plain')
    expect(classes('why')).toContain('section--surface')
    expect(classes('about')).toContain('section--plain')
  })

  it('still hides switched-off modules', () => {
    const wrapper = mountApp(makeSite({ modules: { reviews: false, facebookFeed: false }, layout: { sectionOrder: ['contact', 'services'] } }))
    expect(ids(wrapper)).toEqual(['top', 'contact', 'services', 'service-area', 'projects', 'about', 'quote'])
  })
})

describe('WhyChooseSection', () => {
  it('renders the points under an h2, each as an h3', () => {
    const wrapper = mountWith(WhyChooseSection, makeSite())
    expect(wrapper.find('h2#why-title').text()).toBe('Why Choose Example Home Services')
    expect(wrapper.findAll('h3.reason__title').wrappers.map(h => h.text())).toEqual(['On time'])
  })
})

describe('HeroSection: tagline, tone, art and the trust-list label', () => {
  const hero = overrides => mountWith(HeroSection, makeSite({ hero: overrides || {} }))

  it('without the keys: no tagline, dark hero, no art, shadowed title, original label', () => {
    const wrapper = hero()
    expect(wrapper.find('.hero__tagline').exists()).toBe(false)
    expect(wrapper.find('.hero').classes()).not.toContain('hero--light')
    expect(wrapper.find('.hero__art').exists()).toBe(false)
    expect(wrapper.find('.hero__title').classes()).not.toContain('hero__title--plain')
    expect(wrapper.find('.hero__trust').attributes('aria-label')).toBe('Why customers choose us')
    expect(wrapper.findAll('.hero__actions .btn--outline-light').length).toBe(2)
  })

  it('hero.tagline adds one line under the headline', () => {
    const wrapper = hero({ tagline: 'Made to work.' })
    const h1 = wrapper.find('h1')
    expect(h1.element.nextElementSibling.textContent).toBe('Made to work.')
    expect(h1.element.nextElementSibling.classList.contains('hero__tagline')).toBe(true)
  })

  it("hero.tone: 'light' switches the hero and its outline buttons to light-background styles", () => {
    const wrapper = hero({ tone: 'light' })
    expect(wrapper.find('.hero').classes()).toContain('hero--light')
    expect(wrapper.find('.hero__title').classes()).toContain('hero__title--plain')
    expect(wrapper.findAll('.hero__actions .btn--outline').length).toBe(2)
    expect(wrapper.find('.btn--outline-light').exists()).toBe(false)
  })

  it('hero.art is decorative, sits before the text, and drops the title shadow', () => {
    const wrapper = hero({ art: 'images/badge.svg' })
    const art = wrapper.find('img.hero__art')
    expect(art.attributes('src')).toBe('./images/badge.svg')
    expect(art.attributes('alt')).toBe('')
    expect(art.attributes('aria-hidden')).toBe('true')
    expect(wrapper.find('.hero__content').classes()).toContain('hero__layout--art')
    expect(wrapper.find('.hero__title').classes()).toContain('hero__title--plain')
    expect(wrapper.find('.hero__content').classes()).not.toContain('hero__layout--art-hidden')
    const hidden = hero({ art: 'images/badge.svg', artOnPhones: 'hidden' })
    expect(hidden.find('.hero__content').classes()).toContain('hero__layout--art-hidden')
  })

  it('takes the trust-list label from ui.text', () => {
    const wrapper = mountWith(HeroSection, makeSite({ ui: { text: { 'hero.trustLabel': 'Why customers choose me' } } }))
    expect(wrapper.find('.hero__trust').attributes('aria-label')).toBe('Why customers choose me')
  })
})

describe('ServicesSection: services.hideSingleGroupTitle', () => {
  const oneGroup = [{ title: 'Web', items: [{ name: 'Websites', description: 'Sites.', icon: 'mdi-web' }] }]

  it('without the key: every group title shows and names are h4', () => {
    const wrapper = mountWith(ServicesSection, makeSite({ serviceGroups: oneGroup }))
    expect(wrapper.find('h3.group__title').text()).toBe('Web')
    expect(wrapper.find('h4.service__name').text()).toBe('Websites')
  })

  it('with one group: no group title, and the names move up to h3', () => {
    const wrapper = mountWith(ServicesSection, makeSite({ serviceGroups: oneGroup, services: { hideSingleGroupTitle: true } }))
    expect(wrapper.find('.group__title').exists()).toBe(false)
    expect(wrapper.find('h3.service__name').text()).toBe('Websites')
    expect(wrapper.find('h4.service__name').exists()).toBe(false)
  })

  it('with two or more groups the titles stay', () => {
    const wrapper = mountWith(ServicesSection, makeSite({ services: { hideSingleGroupTitle: true } }))
    expect(wrapper.findAll('h3.group__title').length).toBe(2)
  })

  it('showWhy: false (set by App for a custom order) leaves out the why-choose block', () => {
    const wrapper = mount(ServicesSection, { propsData: { site: makeSite(), showWhy: false } })
    expect(wrapper.find('.why').exists()).toBe(false)
  })
})

describe('GallerySection: projects[].label', () => {
  const project = { title: 'Concept site', category: 'Website', url: 'https://example.com/', image: 'images/x.jpg', alt: 'x' }

  it('without the key: no label', () => {
    expect(mountWith(GallerySection, makeSite({ projects: [project] })).find('.link-card__label').exists()).toBe(false)
  })

  it('shows the label above the title', () => {
    const wrapper = mountWith(GallerySection, makeSite({ projects: [{ ...project, label: 'Concept' }] }))
    const label = wrapper.find('.link-card__label')
    expect(label.text()).toBe('Concept')
    expect(label.element.nextElementSibling.classList.contains('link-card__title')).toBe(true)
  })
})

describe('AboutSection: about.photoAlt', () => {
  it('without the key: "<owner>, owner of <business>"', () => {
    expect(mountWith(AboutSection, makeSite()).find('.about__photo').attributes('alt')).toBe('Alex Example, owner of Example Home Services')
  })

  it('uses about.photoAlt when set', () => {
    const wrapper = mountWith(AboutSection, makeSite({ about: { photoAlt: 'Orbit, the robot mascot' } }))
    expect(wrapper.find('.about__photo').attributes('alt')).toBe('Orbit, the robot mascot')
  })
})

describe('ContactSection: contact.showMap, contact.showAreaSummary and ui.text wording', () => {
  it('without the keys: the original wording, map, directions and area line', () => {
    const wrapper = mountWith(ContactSection, makeSite())
    expect(wrapper.find('#contact-title').text()).toBe('Contact Us')
    expect(wrapper.find('.contact-card--call h3').text()).toBe('Call Us')
    expect(wrapper.find('.contact-card--call .contact-card__hint').text()).toBe('Click to call')
    expect(wrapper.find('.contact-card__sms').text()).toBe('or text us')
    expect(wrapper.find('.contact-card--email h3').text()).toBe('Email Us')
    expect(wrapper.find('.contact-card--location .contact-card__value').text()).toBe('We come to you')
    expect(wrapper.find('iframe.contact-card__map').exists()).toBe(true)
    expect(wrapper.text()).toContain('Get Directions')
    expect(wrapper.find('.contact-card--location').text()).toContain('Serving Sangamon County')
  })

  it('showMap: false drops the map and Get Directions; showAreaSummary: false drops the area line', () => {
    const wrapper = mountWith(ContactSection, makeSite({ contact: { showMap: false, showAreaSummary: false } }))
    expect(wrapper.find('iframe').exists()).toBe(false)
    expect(wrapper.text()).not.toContain('Get Directions')
    expect(wrapper.find('.contact-card--location').text()).not.toContain('Serving Sangamon County')
    expect(wrapper.find('.contact-card--location h3').text()).toBe('Based in Springfield, IL')
  })

  it("uses ui.text wording; '' hides the small lines", () => {
    const wrapper = mountWith(ContactSection, makeSite({
      ui: {
        text: {
          'contact.title': 'Contact Me',
          'contact.callTitle': 'Call Me',
          'contact.callHint': '',
          'contact.textLink': 'or text me',
          'contact.emailTitle': 'Email Me',
          'contact.locationValue': ''
        }
      }
    }))
    expect(wrapper.find('#contact-title').text()).toBe('Contact Me')
    expect(wrapper.find('.contact-card--call h3').text()).toBe('Call Me')
    expect(wrapper.find('.contact-card--call .contact-card__hint').exists()).toBe(false)
    expect(wrapper.find('.contact-card__sms').text()).toBe('or text me')
    expect(wrapper.find('.contact-card--email h3').text()).toBe('Email Me')
    expect(wrapper.find('.contact-card--location .contact-card__value').exists()).toBe(false)
  })
})

describe('SiteFooter: footer.showServiceArea', () => {
  it('without the key: the town list and the summary line, three columns', () => {
    const wrapper = mountWith(SiteFooter, makeSite())
    expect(wrapper.find('.footer__area').text()).toBe('Springfield · Riverton')
    expect(wrapper.find('.footer__bottom').text()).toContain('Serving Sangamon County')
    expect(wrapper.find('.footer__grid').classes()).not.toContain('footer__grid--2')
  })

  it('false: no town list or summary line; Follow Us keeps its column', () => {
    const wrapper = mountWith(SiteFooter, makeSite({ footer: { showServiceArea: false } }))
    expect(wrapper.find('.footer__area').exists()).toBe(false)
    expect(wrapper.text()).not.toContain('Service Area')
    expect(wrapper.find('.footer__bottom').text()).not.toContain('Serving Sangamon County')
    expect(wrapper.find('.footer__social').exists()).toBe(true)
  })

  it('false and no social profiles: two columns, no empty third', () => {
    const wrapper = mountWith(SiteFooter, makeSite({ footer: { showServiceArea: false }, social: [] }))
    expect(wrapper.find('.footer__grid').classes()).toContain('footer__grid--2')
    expect(wrapper.findAll('.footer__grid > div').length).toBe(2)
  })
})

describe('QuoteForm: phoneOptionalForEmail', () => {
  it('without the key: phone required whatever the reply method', async () => {
    const wrapper = mountForm(makeSite())
    wrapper.vm.form.contactMethod = 'Email'
    await wrapper.vm.$nextTick()
    expect(labels(wrapper)).toContain('Phone *')
    expect(wrapper.vm.rules.phone[0]('')).toBe('Please enter a phone number')
  })

  it('optional for an email reply, still required for call or text, still checked when typed', async () => {
    const wrapper = mountForm(makeSite({ quoteForm: { phoneOptionalForEmail: true } }))
    expect(labels(wrapper)).toContain('Phone *')
    expect(wrapper.vm.rules.phone[0]('')).toBe('Please enter a phone number')

    wrapper.vm.form.contactMethod = 'Email'
    await wrapper.vm.$nextTick()
    expect(labels(wrapper)).toContain('Phone (optional)')
    expect(wrapper.vm.rules.phone[0]('')).toBe(true)
    expect(wrapper.vm.rules.phone[1]('')).toBe(true)
    expect(wrapper.vm.rules.phone[1]('(555) 01')).toBe('Phone number must be 10 digits')
  })
})

describe('QuoteForm: reassurance, timelineLabel, headingImage and ui.text wording', () => {
  it('without the keys: the original wording, no reassurance line, no heading image', () => {
    const wrapper = mountForm(makeSite())
    expect(wrapper.find('.reassurance').exists()).toBe(false)
    expect(wrapper.find('.heading-image').exists()).toBe(false)
    expect(labels(wrapper)).toContain('When do you need it done? (optional)')
    expect(wrapper.find('.section-lead').text().replace(/\s+/g, ' ')).toBe(
      "Tell us about your project and we'll get back to you. Prefer to talk? Call (555) 010-0100."
    )
    expect(wrapper.find('.privacy').text()).toBe('We only use your details to reply to your request.')
    // Hints show while the field has focus, so check what the fields are given
    expect(hints(wrapper)).toEqual(expect.arrayContaining(['So we can call or text you back', 'What needs doing, rough sizes, anything we should know']))
  })

  it('uses the keys and the ui.text wording when set', () => {
    const wrapper = mountForm(makeSite({
      quoteForm: { reassurance: 'I reply within 1 business day.', timelineLabel: 'Timeline', headingImage: 'images/avatar.svg' },
      ui: {
        text: {
          'quote.lead': "Tell me about your project and I'll get back to you.",
          'quote.privacy': 'I only use your details to reply to your request.',
          'quote.phoneHint': 'So I can call or text you back',
          'quote.messageHint': 'What needs doing, anything I should know'
        }
      }
    }))
    const actions = wrapper.find('.actions')
    expect(actions.find('.reassurance').text()).toBe('I reply within 1 business day.')
    // The line comes before the send button
    expect(actions.element.firstElementChild.classList.contains('reassurance')).toBe(true)
    expect(labels(wrapper)).toContain('Timeline (optional)')
    const image = wrapper.find('#quote-title img.heading-image')
    expect(image.attributes('alt')).toBe('')
    expect(image.attributes('aria-hidden')).toBe('true')
    expect(wrapper.find('#quote-title').text()).toBe('Get a Free Quote')
    expect(wrapper.find('.section-lead').text().replace(/\s+/g, ' ')).toBe(
      "Tell me about your project and I'll get back to you. Prefer to talk? Call (555) 010-0100."
    )
    expect(wrapper.find('.privacy').text()).toBe('I only use your details to reply to your request.')
    expect(hints(wrapper)).toEqual(expect.arrayContaining(['So I can call or text you back', 'What needs doing, anything I should know']))
  })
})

describe('QuoteForm: collapseOptional', () => {
  it('without the key: every field shown, no toggle', () => {
    const wrapper = mountForm(makeSite())
    expect(wrapper.find('details').exists()).toBe(false)
    expect(labels(wrapper)).toEqual(expect.arrayContaining(['Project size (optional)', 'When do you need it done? (optional)', 'Project details (optional)']))
  })

  it('puts size, timeline and details inside a closed "Add more details (optional)" toggle', () => {
    const wrapper = mountForm(makeSite({ quoteForm: { collapseOptional: true } }))
    const details = wrapper.find('details.more')
    expect(details.exists()).toBe(true)
    expect(details.attributes('open')).toBeUndefined()
    expect(details.find('summary').text()).toBe('Add more details (optional)')
    const inside = details.findAll('label').wrappers.map(l => l.text())
    expect(inside).toEqual(['Project size (optional)', 'When do you need it done? (optional)', 'Project details (optional)'])
    // Project type stays outside, on its own row
    expect(labels(wrapper)).toContain('Project type *')
    expect(details.text()).not.toContain('Project type')
  })
})

describe('QuoteForm: saveDraft', () => {
  beforeEach(() => window.sessionStorage.clear())

  it('without the key: nothing is stored or restored', async () => {
    window.sessionStorage.setItem('quote-form-draft', JSON.stringify({ name: 'Old' }))
    const wrapper = mountForm(makeSite())
    expect(wrapper.vm.form.name).toBe('')
    wrapper.vm.form.name = 'Pat'
    await tick()
    expect(JSON.parse(window.sessionStorage.getItem('quote-form-draft'))).toEqual({ name: 'Old' })
  })

  it('saves entries to sessionStorage (never the honeypot) and restores them after a reload', async () => {
    const site = makeSite({ quoteForm: { saveDraft: true, collapseOptional: true } })
    const first = mountForm(site)
    first.vm.form.name = 'Pat'
    first.vm.form.message = 'A new site'
    first.vm.form.website = 'bot'
    await tick()
    const stored = JSON.parse(window.sessionStorage.getItem('quote-form-draft'))
    expect(stored.name).toBe('Pat')
    expect(stored.message).toBe('A new site')
    expect('website' in stored).toBe(false)
    expect(window.localStorage.getItem('quote-form-draft')).toBeNull()

    const second = mountForm(site)
    expect(second.vm.form.name).toBe('Pat')
    expect(second.vm.form.website).toBe('')
    // An optional field was filled, so the toggle opens
    expect(second.vm.detailsOpen).toBe(true)
  })

  it('clears the draft after a successful send', async () => {
    const wrapper = mountForm(makeSite({ quoteForm: { saveDraft: true } }))
    wrapper.vm.form.name = 'Pat'
    await tick()
    expect(window.sessionStorage.getItem('quote-form-draft')).not.toBeNull()
    wrapper.vm.finishSuccess()
    await tick()
    expect(window.sessionStorage.getItem('quote-form-draft')).toBeNull()
  })

  it('ignores a draft that is not valid JSON or has non-text values', () => {
    window.sessionStorage.setItem('quote-form-draft', '{not json')
    expect(mountForm(makeSite({ quoteForm: { saveDraft: true } })).vm.form.name).toBe('')
    window.sessionStorage.setItem('quote-form-draft', JSON.stringify({ name: { evil: true }, city: 'Riverton' }))
    const wrapper = mountForm(makeSite({ quoteForm: { saveDraft: true } }))
    expect(wrapper.vm.form.name).toBe('')
    expect(wrapper.vm.form.city).toBe('Riverton')
  })
})

describe('Accessibility fixes (all sites, no key)', () => {
  it('Get Directions and the Facebook button show a new-tab icon besides the screen-reader note', () => {
    const wrapper = mountWith(ContactSection, makeSite())
    const directions = wrapper.findAll('a').wrappers.find(a => a.text().includes('Get Directions'))
    expect(directions.html()).toContain('mdi-open-in-new')
    expect(directions.text()).toContain('(opens in a new tab)')
    const facebook = wrapper.find('.btn--facebook')
    expect(facebook.find('.mdi-open-in-new').exists()).toBe(true)
    expect(facebook.text()).toContain('(opens in a new tab)')
  })

  it('the floating call button carries a ref for the overlap check and still shows by default', () => {
    const fab = mountApp(makeSite()).find('.fab-call')
    expect(fab.exists()).toBe(true)
    expect(fab.element.style.display).not.toBe('none')
  })
})

describe('AboutSection: about.photoStyle', () => {
  it('without the key: the photo frame, no mascot layout', () => {
    expect(mountWith(AboutSection, makeSite()).find('.about').classes()).not.toContain('about--mascot')
  })

  it("'mascot' switches to the small illustration layout", () => {
    const wrapper = mountWith(AboutSection, makeSite({ about: { photoStyle: 'mascot' } }))
    expect(wrapper.find('.about').classes()).toContain('about--mascot')
  })
})

describe('GallerySection: gallery.hideSingleCategory', () => {
  const card = (title, category) => ({ title, category, url: 'https://example.com/', image: 'images/x.jpg', alt: title })

  it('without the key: the category shows under each card', () => {
    const wrapper = mountWith(GallerySection, makeSite({ projects: [card('A', 'Website'), card('B', 'Website')] }))
    expect(wrapper.findAll('.category').length).toBe(2)
  })

  it('with one category: no category line; with two or more it stays', () => {
    const one = mountWith(GallerySection, makeSite({ gallery: { hideSingleCategory: true }, projects: [card('A', 'Website'), card('B', 'Website')] }))
    expect(one.find('.category').exists()).toBe(false)
    const two = mountWith(GallerySection, makeSite({ gallery: { hideSingleCategory: true }, projects: [card('A', 'Website'), card('B', 'Logo')] }))
    expect(two.findAll('.category').length).toBe(2)
  })
})

describe('ui.text: services.lead, why.title and contact.lead', () => {
  it('without the keys: the template wording, with the business name', () => {
    const site = makeSite()
    const services = mountWith(ServicesSection, site)
    expect(services.find('.section-lead').text()).toBe('What Example Home Services can help you with')
    expect(services.find('.why__title').text()).toBe('Why Choose Example Home Services')
    expect(mountWith(WhyChooseSection, site).find('#why-title').text()).toBe('Why Choose Example Home Services')
    const contact = mountWith(ContactSection, site).find('.section-lead')
    expect(contact.text()).toBe('Get in touch with Example Home Services')
    expect(contact.find('strong').exists()).toBe(true)
  })

  it('with the keys: the configured wording in every place', () => {
    const site = makeSite({ ui: { text: { 'services.lead': 'What I can help you with', 'why.title': 'Why work with me', 'contact.lead': 'Get in touch' } } })
    const services = mountWith(ServicesSection, site)
    expect(services.find('.section-lead').text()).toBe('What I can help you with')
    expect(services.find('.why__title').text()).toBe('Why work with me')
    expect(mountWith(WhyChooseSection, site).find('#why-title').text()).toBe('Why work with me')
    expect(mountWith(ContactSection, site).find('.section-lead').text()).toBe('Get in touch')
  })
})

describe('Empty site.tagline leaves no empty lines (header, phone menu, footer)', () => {
  it('with a tagline: shown in all three, as before', () => {
    const app = mountApp(makeSite())
    expect(app.find('.brand__tagline').text()).toBe('Your local fixer')
    expect(app.find('.drawer__tagline').text()).toBe('Your local fixer')
    expect(mountWith(SiteFooter, makeSite()).find('.footer__trust').text()).toBe('Your local fixer')
  })

  it("tagline '' and no licensing claim: none of the three elements is rendered", () => {
    const site = makeSite({ tagline: '' })
    const app = mountApp(site)
    expect(app.find('.brand__tagline').exists()).toBe(false)
    expect(app.find('.drawer__tagline').exists()).toBe(false)
    expect(mountWith(SiteFooter, site).find('.footer__trust').exists()).toBe(false)
  })
})

describe('QuoteForm: preselectContact', () => {
  it("without the key: 'Call' preselected, phone required, label without *", () => {
    const wrapper = mountForm(makeSite())
    expect(wrapper.vm.form.contactMethod).toBe('Call')
    expect(wrapper.vm.phoneRequired).toBe(true)
    expect(wrapper.vm.contactMethodLabel).toBe('Best way to reach you')
  })

  it('false: nothing chosen, a choice is required, and phone only once Call or Text is picked', async () => {
    const wrapper = mountForm(makeSite({ quoteForm: { preselectContact: false } }))
    expect(wrapper.vm.form.contactMethod).toBe('')
    expect(wrapper.vm.contactMethodLabel).toBe('Best way to reach you *')
    expect(labels(wrapper)).toContain('Phone (optional)')
    expect(wrapper.vm.rules.contactMethod[0]('')).toBe('Please choose how I should reply')
    wrapper.vm.form.contactMethod = 'Text'
    await wrapper.vm.$nextTick()
    expect(labels(wrapper)).toContain('Phone *')
    wrapper.vm.form.contactMethod = 'Email'
    await wrapper.vm.$nextTick()
    expect(wrapper.vm.phoneRequired).toBe(false)
  })

  it('false: the form after a successful send starts unchosen again', () => {
    const wrapper = mountForm(makeSite({ quoteForm: { preselectContact: false } }))
    wrapper.vm.form.contactMethod = 'Call'
    wrapper.vm.finishSuccess()
    expect(wrapper.vm.form.contactMethod).toBe('')
  })
})

describe('ContactSection: contact.showLocation and an empty contact.lead', () => {
  it('without the keys: three cards and the template lead', () => {
    const wrapper = mountWith(ContactSection, makeSite())
    expect(wrapper.find('.contact-card--location').exists()).toBe(true)
    expect(wrapper.find('.contact-grid').classes()).not.toContain('contact-grid--2')
    expect(wrapper.find('.section-lead').text()).toContain('Get in touch with')
  })

  it("showLocation false: no location card, two-column grid; contact.lead '' hides the lead", () => {
    const wrapper = mountWith(ContactSection, makeSite({ contact: { showLocation: false }, ui: { text: { 'contact.lead': '' } } }))
    expect(wrapper.find('.contact-card--location').exists()).toBe(false)
    expect(wrapper.find('.contact-grid').classes()).toContain('contact-grid--2')
    expect(wrapper.find('.section-lead').exists()).toBe(false)
  })
})

describe('AboutSection: about.signoff', () => {
  it('without the key: no closing line', () => {
    expect(mountWith(AboutSection, makeSite()).find('.about__signoff').exists()).toBe(false)
  })

  it('with the key: one closing line after the text', () => {
    const wrapper = mountWith(AboutSection, makeSite({ about: { signoff: 'When you call, you get me. — Alex' } }))
    const line = wrapper.find('.about__signoff')
    expect(line.text()).toBe('When you call, you get me. — Alex')
    expect(line.element.parentElement.classList.contains('about__text')).toBe(true)
  })
})

describe('GallerySection: projects[].hideLink', () => {
  const project = { title: 'Site', category: 'Website', url: 'https://example.com/', image: 'images/x.jpg', alt: 'x' }

  it('without the key: linked screenshot and Visit site', () => {
    const wrapper = mountWith(GallerySection, makeSite({ projects: [project] }))
    expect(wrapper.find('a.link-card__shot').exists()).toBe(true)
    expect(wrapper.find('.link-card__visit').exists()).toBe(true)
  })

  it('hideLink: the screenshot without a link and no Visit site', () => {
    const wrapper = mountWith(GallerySection, makeSite({ projects: [{ ...project, hideLink: true }] }))
    expect(wrapper.find('a.link-card__shot').exists()).toBe(false)
    expect(wrapper.find('div.link-card__shot img').exists()).toBe(true)
    expect(wrapper.find('.link-card__visit').exists()).toBe(false)
    expect(wrapper.findAll('a').length).toBe(0)
  })
})

describe('App: floatingCall.hideWhileHeroCall', () => {
  // A fake hero call button at the given viewport position
  const placeButton = (top, bottom) => {
    const button = document.createElement('a')
    button.className = 'hero__cta--secondary'
    button.getBoundingClientRect = () => ({ top, bottom, left: 16, right: 374 })
    document.body.appendChild(button)
    return button
  }

  it('without the key: the hero button never hides the floating button', () => {
    const button = placeButton(600, 660)
    const wrapper = mountApp(makeSite())
    expect(wrapper.vm.heroCallOnScreen(844)).toBe(false)
    button.remove()
  })

  it('with the key: hidden while the hero call button is on screen, back once it has scrolled off', () => {
    const wrapper = mountApp(makeSite({ floatingCall: { hideWhileHeroCall: true } }))
    const onScreen = placeButton(600, 660)
    expect(wrapper.vm.heroCallOnScreen(844)).toBe(true)
    onScreen.remove()
    const scrolledOff = placeButton(-200, -140)
    expect(wrapper.vm.heroCallOnScreen(844)).toBe(false)
    scrolledOff.remove()
  })
})

describe('ServicesSection: servicesFootnoteLink', () => {
  const note = 'Not sure what you need? Send me a quick description and I will tell you.'

  it('without the key: the footnote is plain text', () => {
    const wrapper = mountWith(ServicesSection, makeSite({ servicesFootnote: note }))
    expect(wrapper.find('.footnote').text()).toBe(note)
    expect(wrapper.find('.footnote a').exists()).toBe(false)
  })

  it('with the key: that phrase links to the target, the rest of the note unchanged', () => {
    const wrapper = mountWith(ServicesSection, makeSite({ servicesFootnote: note, servicesFootnoteLink: { text: 'Send me a quick description', href: '#quote' } }))
    const link = wrapper.find('.footnote a')
    expect(link.text()).toBe('Send me a quick description')
    expect(link.attributes('href')).toBe('#quote')
    expect(wrapper.find('.footnote').text()).toBe(note)
  })

  it('a phrase not in the footnote: plain text, no broken link', () => {
    const wrapper = mountWith(ServicesSection, makeSite({ servicesFootnote: note, servicesFootnoteLink: { text: 'Write to me', href: '#quote' } }))
    expect(wrapper.find('.footnote a').exists()).toBe(false)
  })
})

describe('QuoteForm: field order with preselectContact', () => {
  // Order of the name, reply-method and phone controls in the rendered form
  const order = wrapper => {
    const html = wrapper.html()
    return ['Your name *', 'Best way to reach you', 'Phone'].map(text => html.indexOf(text))
  }

  it('without the key: name, phone, then the reply method (template order)', () => {
    const [name, method, phone] = order(mountForm(makeSite()))
    expect(name).toBeLessThan(phone)
    expect(phone).toBeLessThan(method)
  })

  it('false: name, the reply method, then phone', () => {
    const [name, method, phone] = order(mountForm(makeSite({ quoteForm: { preselectContact: false } })))
    expect(name).toBeLessThan(method)
    expect(method).toBeLessThan(phone)
  })
})

describe('App: mobileCallBar', () => {
  // Pretend the screen is phone-sized (or not) for the 600px query
  const withPhone = matches => {
    window.matchMedia = () => ({ matches, addEventListener () {}, removeEventListener () {} })
  }
  afterEach(() => { delete window.matchMedia })

  it('without the key: no bar, the round floating button as before', () => {
    withPhone(true)
    const wrapper = mountApp(makeSite())
    expect(wrapper.find('.call-bar').exists()).toBe(false)
    expect(wrapper.find('.fab-call').exists()).toBe(true)
    expect(wrapper.vm.showFloatingCall).toBe(true)
    expect(wrapper.classes()).not.toContain('has-call-bar')
  })

  it('on a phone: equal Call (tel:) and Text (sms:) buttons, named for screen readers; no round button', () => {
    withPhone(true)
    const wrapper = mountApp(makeSite({ mobileCallBar: true, ui: { text: { 'callBar.textLabel': 'Text Alex at {phone}' } } }))
    const links = wrapper.findAll('.call-bar a')
    expect(links.length).toBe(2)
    expect(links.at(0).attributes('href')).toBe('tel:+15550100100')
    expect(links.at(0).text()).toBe('Call')
    expect(links.at(1).attributes('href')).toMatch(/^sms:/)
    expect(links.at(1).text()).toBe('Text')
    expect(links.at(1).attributes('aria-label')).toBe('Text Alex at (555) 010-0100')
    expect(links.at(0).classes()).toEqual(links.at(1).classes())
    expect(wrapper.vm.showCallBar).toBe(true)
    expect(wrapper.vm.showFloatingCall).toBe(false)
    expect(wrapper.classes()).toContain('has-call-bar')
  })

  it('hidden while the hero call button is on screen, the menu is open, or a field has focus', async () => {
    withPhone(true)
    const wrapper = mountApp(makeSite({ mobileCallBar: true }))
    wrapper.setData({ heroCallVisible: true })
    expect(wrapper.vm.showCallBar).toBe(false)
    wrapper.setData({ heroCallVisible: false, fieldFocused: true })
    expect(wrapper.vm.showCallBar).toBe(false)
    wrapper.setData({ fieldFocused: false, menuOpen: true })
    expect(wrapper.vm.showCallBar).toBe(false)
  })

  it('on desktop: no bar showing, the round floating button unchanged', () => {
    withPhone(false)
    const wrapper = mountApp(makeSite({ mobileCallBar: true }))
    expect(wrapper.vm.showCallBar).toBe(false)
    expect(wrapper.vm.showFloatingCall).toBe(true)
  })
})
