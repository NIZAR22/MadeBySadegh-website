/**
 * Whether a fixed element (the floating call button) would sit on top of
 * readable text: any heading, paragraph, list item, label, link or button
 * text whose rendered glyph lines cross the given rectangle.
 *
 * It checks the text's own line boxes (Range.getClientRects), not the
 * element boxes: a paragraph's box spans the full column even where its last
 * line is short, and testing boxes would hide the button almost everywhere.
 *
 * Browser-only (elementsFromPoint, Range). Without those APIs (jsdom in the
 * unit tests, very old browsers) it answers false, so the button behaves as
 * it always has.
 */

// Form fields: covering any part of one is in the way
const FIELD_SELECTOR = 'input:not([type="hidden"]), textarea, select, .v-input__slot'
// Elements whose text counts as "text the button must not cover"
const TEXT_SELECTOR = 'h1, h2, h3, h4, h5, h6, p, li, dt, dd, label, a, button, figcaption, blockquote, td, th, legend, summary'

/**
 * @param {{left:number, top:number, right:number, bottom:number}} a
 * @param {{left:number, top:number, right:number, bottom:number}} b
 * @returns {boolean}
 */
export function rectsIntersect (a, b) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top
}

/**
 * Points spread over the rectangle (corners pulled in by 2px, edge middles
 * and the centre) where the page is sampled for elements underneath
 * @param {{left:number, top:number, right:number, bottom:number}} rect
 * @returns {Array<[number, number]>}
 */
export function samplePoints (rect) {
  const xs = [rect.left + 2, (rect.left + rect.right) / 2, rect.right - 2]
  const ys = [rect.top + 2, (rect.top + rect.bottom) / 2, rect.bottom - 2]
  const points = []
  xs.forEach(x => ys.forEach(y => points.push([x, y])))
  return points
}

/**
 * Whether any visible text line inside `element` crosses `rect`
 * @param {Element} element
 * @param {{left:number, top:number, right:number, bottom:number}} rect
 * @param {Document} doc
 * @returns {boolean}
 */
function textCrosses (element, rect, doc) {
  const walker = doc.createTreeWalker(element, 4 /* NodeFilter.SHOW_TEXT */)
  const range = doc.createRange()
  let node = walker.nextNode()
  while (node) {
    if (node.nodeValue && node.nodeValue.trim()) {
      range.selectNodeContents(node)
      const lines = range.getClientRects()
      for (let i = 0; i < lines.length; i++) {
        if (rectsIntersect(lines[i], rect)) return true
      }
    }
    node = walker.nextNode()
  }
  return false
}

/**
 * @param {{left:number, top:number, right:number, bottom:number}} rect - viewport coordinates
 * @param {{ doc?: Document, ignore?: Element|null, margin?: number }} [options]
 *   ignore  an element (and its children) never counted, e.g. the button itself
 *   margin  extra space around the rect that also counts as covered
 * @returns {boolean}
 */
export function coversText (rect, { doc = typeof document !== 'undefined' ? document : null, ignore = null, margin = 4 } = {}) {
  if (!doc || typeof doc.elementsFromPoint !== 'function' || typeof doc.createRange !== 'function') return false
  const area = { left: rect.left - margin, top: rect.top - margin, right: rect.right + margin, bottom: rect.bottom + margin }
  const checked = new Set()
  for (const [x, y] of samplePoints(area)) {
    for (const element of doc.elementsFromPoint(x, y)) {
      if (ignore && (element === ignore || ignore.contains(element))) continue
      // A form field counts by its box: a visitor may be typing anywhere in it
      if (element.closest && element.closest(FIELD_SELECTOR)) return true
      const block = element.closest ? element.closest(TEXT_SELECTOR) : null
      if (!block || checked.has(block)) continue
      checked.add(block)
      if (textCrosses(block, area, doc)) return true
    }
  }
  return false
}
