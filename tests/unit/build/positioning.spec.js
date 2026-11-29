/**
 * Site positioning guard for madebysadegh.work: the site offers websites,
 * automation, AI and care plans only, to small businesses in Brevard County
 * only. No handyman or home-services wording, and no claim of working
 * anywhere outside Brevard, may reach the built site.
 *
 * Unlike every other test, this one reads the REAL site-config.js on
 * purpose (other tests use tests/unit/fixtures/site.js). It checks:
 *   1. every string value in the config: everything the components render
 *      comes from these (comments are not values, so they're not checked)
 *   2. everything build/site-build.js generates from it: the <head> tags,
 *      the <noscript> fallback in public/index.html, JSON-LD and llms.txt,
 *      with launch forced on so the launch-only output is built too
 *   3. the page sections rendered with it, which catches fixed wording
 *      inside the components (e.g. the contact card's "We come to you")
 * CI runs the unit tests before building, so this can't read dist/.
 */
import { mount, createLocalVue } from '@vue/test-utils'
import Vuetify from 'vuetify'
import { pageHead, structuredDataScript, llmsTxt, robotsTxt } from '../../../build/site-build'
import HeroSection from '@/components/HeroSection.vue'
import ServicesSection from '@/components/ServicesSection.vue'
import WhyChooseSection from '@/components/WhyChooseSection.vue'
import GallerySection from '@/components/GallerySection.vue'
import AboutSection from '@/components/AboutSection.vue'
import ServiceAreaSection from '@/components/ServiceAreaSection.vue'
import QuoteForm from '@/components/QuoteForm.vue'
import ContactSection from '@/components/ContactSection.vue'
import SiteFooter from '@/components/SiteFooter.vue'

const fs = require('fs')
const path = require('path')
const template = require('lodash/template')
const SITE = require('../../../site-config.js')

const FORBIDDEN = [
  // Hands-on work
  /handyman/i,
  /home[\s-]*services?/i,
  // Anywhere outside Brevard County ("U.S." with or without the dots)
  /anywhere in the U\.?S\.?(?![a-z])/i,
  /\band beyond\b/i,
  /\bnationwide\b/i,
  /\bacross the (?:country|nation)\b/i,
  /\bworldwide\b/i,
  // Home-services leftover: this business works remotely and never visits
  /\bwe come to you\b/i
]

/**
 * @param {string} text
 * @returns {RegExp[]} the forbidden patterns found in the text
 */
function forbiddenIn (text) {
  return FORBIDDEN.filter(pattern => pattern.test(text))
}

// Exact client business names allowed to contain a forbidden word, e.g. a
// portfolio entry for "Luke's Handyman & Remodeling" (add his exact title
// here when his site goes into the portfolio). Removed from the text
// before checking, so the wording is still caught anywhere else.
const ALLOWED_TITLES = []

/**
 * Every string in a config value, with the path to it
 * @param {*} value
 * @param {string} at
 * @returns {Array<{ at: string, text: string }>}
 */
function strings (value, at = 'SITE') {
  if (typeof value === 'string') return [{ at, text: value }]
  if (Array.isArray(value)) return value.flatMap((item, i) => strings(item, `${at}[${i}]`))
  if (value && typeof value === 'object') {
    return Object.keys(value).flatMap(key => strings(value[key], `${at}.${key}`))
  }
  return []
}

/**
 * @param {string} text
 * @returns {string} text without the allowed business names
 */
function withoutAllowed (text) {
  return ALLOWED_TITLES.reduce((rest, title) => rest.split(title).join(''), text)
}

/**
 * public/index.html rendered the way the build renders it
 * @param {object} site
 * @returns {string}
 */
function renderIndex (site) {
  const source = fs.readFileSync(path.resolve(__dirname, '../../../public/index.html'), 'utf8')
  return template(source)({ BASE_URL: './', htmlWebpackPlugin: { options: { page: pageHead(site) } } })
}

describe('positioning: tech-only, Brevard County only', () => {
  it('the patterns catch the wording they are meant to catch', () => {
    ;[
      'Handyman Repairs', 'Home Services', 'home service', 'Home-Services',
      'clients anywhere in the U.S.', 'anywhere in the US', 'Anywhere in the U.S',
      'Brevard County and beyond', 'Nationwide service', 'across the country',
      'across the nation', 'Worldwide', 'We come to you', 'we come to YOU'
    ].forEach(text => {
      expect(forbiddenIn(text)).not.toEqual([])
    })
  })

  it('the patterns leave ordinary wording alone', () => {
    ;[
      'Website Care Plans', 'Proudly serving small businesses across Brevard County.',
      'Contact Us', 'Call or text us anywhere in Palm Bay', 'Beyond the basics',
      'Text them straight to us.', 'Come to us', 'we come back to you'
    ].forEach(text => {
      expect(forbiddenIn(text)).toEqual([])
    })
  })

  it('no string value in site-config.js contains it', () => {
    const hits = strings(SITE)
      .filter(({ text }) => forbiddenIn(withoutAllowed(text)).length)
      .map(({ at, text }) => `${at}: ${text}`)
    expect(hits).toEqual([])
  })

  it('nothing generated at build time contains it (head, noscript, JSON-LD, llms.txt)', () => {
    // Launch forced on so the JSON-LD and llms.txt are built as they will be at launch
    const launched = { ...SITE, launchReady: true }
    const outputs = {
      'index.html': renderIndex(launched),
      'JSON-LD': structuredDataScript(launched),
      'llms.txt': llmsTxt(launched),
      'robots.txt': robotsTxt(launched)
    }
    const hits = Object.keys(outputs)
      .map(name => ({ name, found: forbiddenIn(withoutAllowed(outputs[name])) }))
      .filter(({ found }) => found.length)
      .map(({ name, found }) => `${name}: ${found.join(', ')}`)
    expect(hits).toEqual([])
  })

  it('no rendered section contains it (fixed wording inside the components)', () => {
    const localVue = createLocalVue()
    const sections = { HeroSection, ServicesSection, WhyChooseSection, GallerySection, AboutSection, ServiceAreaSection, QuoteForm, ContactSection, SiteFooter }
    const hits = Object.keys(sections)
      .map(name => {
        const wrapper = mount(sections[name], {
          localVue,
          vuetify: new Vuetify(),
          propsData: { site: SITE },
          stubs: { VueRecaptcha: true, PhotoPicker: true }
        })
        return { name, found: forbiddenIn(withoutAllowed(wrapper.text())) }
      })
      .filter(({ found }) => found.length)
      .map(({ name, found }) => `${name}: ${found.join(', ')}`)
    expect(hits).toEqual([])
  })
})
