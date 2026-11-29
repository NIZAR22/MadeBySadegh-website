/**
 * Helpers behind the optional keys: ui.text wording overrides, the
 * layout.sectionOrder page order, and the floating call button's overlap
 * check.
 */
import { uiText, sectionOrder, DEFAULT_SECTION_ORDER } from '@/utils/site'
import { coversText, rectsIntersect, samplePoints } from '@/utils/overlap'
import { makeSite } from '../fixtures/site'

describe('uiText (ui.text)', () => {
  it('without ui.text: the fallback wording, with {phone}/{business}/{owner} filled in', () => {
    const site = makeSite()
    expect(uiText(site, 'contact.title', 'Contact Us')).toBe('Contact Us')
    expect(uiText(site, 'fab.callLabel', 'Call us at {phone}')).toBe('Call us at (555) 010-0100')
  })

  it('uses the configured wording, with the same placeholders', () => {
    const site = makeSite({ ui: { text: { 'contact.title': 'Contact Me', 'fab.callLabel': 'Call {owner} at {phone}' } } })
    expect(uiText(site, 'contact.title', 'Contact Us')).toBe('Contact Me')
    expect(uiText(site, 'fab.callLabel', 'Call us at {phone}')).toBe('Call Alex Example at (555) 010-0100')
  })

  it("'' hides only where allowed; otherwise the fallback stays (no empty headings)", () => {
    const site = makeSite({ ui: { text: { 'contact.callHint': '', 'contact.title': '' } } })
    expect(uiText(site, 'contact.callHint', 'Click to call', { allowEmpty: true })).toBe('')
    expect(uiText(site, 'contact.title', 'Contact Us')).toBe('Contact Us')
  })

  it('ignores values that are not strings', () => {
    expect(uiText(makeSite({ ui: { text: { 'contact.title': 42 } } }), 'contact.title', 'Contact Us')).toBe('Contact Us')
  })
})

describe('sectionOrder (layout.sectionOrder)', () => {
  it('without the key: the template order, not custom', () => {
    expect(sectionOrder(makeSite())).toEqual({ order: DEFAULT_SECTION_ORDER, custom: false })
  })

  it('listed sections first, unknown names and repeats dropped, the rest appended in template order', () => {
    const { order, custom } = sectionOrder(makeSite({
      layout: { sectionOrder: ['services', 'gallery', 'why', 'about', 'bogus', 'gallery', 'serviceArea', 'quoteForm', 'contact'] }
    }))
    expect(custom).toBe(true)
    expect(order).toEqual(['services', 'gallery', 'why', 'about', 'serviceArea', 'quoteForm', 'contact', 'reviews', 'facebookFeed'])
  })

  it('a value that is not a list counts as missing', () => {
    expect(sectionOrder(makeSite({ layout: { sectionOrder: 'services' } })).custom).toBe(false)
  })
})

describe('coversText (floating call button overlap)', () => {
  const button = { left: 300, top: 760, right: 364, bottom: 824 }

  it('rectsIntersect and samplePoints', () => {
    expect(rectsIntersect(button, { left: 350, top: 700, right: 400, bottom: 770 })).toBe(true)
    expect(rectsIntersect(button, { left: 0, top: 700, right: 299, bottom: 900 })).toBe(false)
    expect(samplePoints(button)).toHaveLength(9)
  })

  it('answers false where the browser APIs are missing (jsdom), so the button behaves as before', () => {
    expect(coversText(button)).toBe(false)
  })

  /**
   * A fake document: one paragraph whose text lines are at `lines`
   * @param {Array<object>} lines - client rects of the text
   */
  function fakeDoc (lines) {
    const paragraph = document.createElement('p')
    paragraph.textContent = 'Some words'
    const container = document.createElement('div')
    container.appendChild(paragraph)
    return {
      elementsFromPoint: () => [paragraph, container],
      createTreeWalker: (root, what) => document.createTreeWalker(root, what),
      createRange: () => ({ selectNodeContents () {}, getClientRects: () => lines })
    }
  }

  it('true when a text line crosses the button, false when the line ends before it', () => {
    expect(coversText(button, { doc: fakeDoc([{ left: 16, top: 780, right: 340, bottom: 800 }]) })).toBe(true)
    // A short last line that stops well left of the button: the paragraph's
    // box overlaps, but no text does
    expect(coversText(button, { doc: fakeDoc([{ left: 16, top: 780, right: 200, bottom: 800 }]) })).toBe(false)
  })

  it('never counts the ignored element (the button itself)', () => {
    const fab = document.createElement('a')
    fab.textContent = 'Call'
    const doc = {
      elementsFromPoint: () => [fab],
      createTreeWalker: (root, what) => document.createTreeWalker(root, what),
      createRange: () => ({ selectNodeContents () {}, getClientRects: () => [button] })
    }
    expect(coversText(button, { doc, ignore: fab })).toBe(false)
    expect(coversText(button, { doc })).toBe(true)
  })
})

describe('coversText: form fields', () => {
  it('counts a form field under the button even without text in it', () => {
    const input = document.createElement('input')
    const doc = {
      elementsFromPoint: () => [input],
      createTreeWalker: (root, what) => document.createTreeWalker(root, what),
      createRange: () => ({ selectNodeContents () {}, getClientRects: () => [] })
    }
    expect(coversText({ left: 300, top: 760, right: 364, bottom: 824 }, { doc })).toBe(true)
  })
})
