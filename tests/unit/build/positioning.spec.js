/**
 * Site positioning guard for madebysadegh.work: the site offers websites,
 * automation, AI and care plans only. No handyman or home-services wording
 * may reach the built site.
 *
 * Unlike every other test, this one reads the REAL site-config.js on
 * purpose (other tests use tests/unit/fixtures/site.js). It checks:
 *   1. every string value in the config: everything the components render
 *      comes from these (comments are not values, so they're not checked)
 *   2. everything build/site-build.js generates from it: the <head> tags,
 *      the <noscript> fallback in public/index.html, JSON-LD and llms.txt,
 *      with launch forced on so the launch-only output is built too
 * CI runs the unit tests before building, so this can't read dist/.
 */
import { pageHead, structuredDataScript, llmsTxt, robotsTxt } from '../../../build/site-build'

const fs = require('fs')
const path = require('path')
const template = require('lodash/template')
const SITE = require('../../../site-config.js')

const FORBIDDEN = /handyman|home[\s-]*services?/i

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

describe('positioning: no handyman or home-services wording on the site', () => {
  it('the pattern catches the wording it is meant to catch', () => {
    ;['Handyman Repairs', 'Home Services', 'home service', 'Home-Services'].forEach(text => {
      expect(text).toMatch(FORBIDDEN)
    })
    expect('Website Care Plans').not.toMatch(FORBIDDEN)
  })

  it('no string value in site-config.js contains it', () => {
    const hits = strings(SITE)
      .filter(({ text }) => FORBIDDEN.test(withoutAllowed(text)))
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
    const hits = Object.keys(outputs).filter(name => FORBIDDEN.test(withoutAllowed(outputs[name])))
    expect(hits).toEqual([])
  })
})
