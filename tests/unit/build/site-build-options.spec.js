/**
 * Optional theme and icon keys in build/site-build.js (see TEMPLATE-CHANGES.md).
 * Each is tested both ways: missing (exactly the template's output) and set.
 */
import {
  themeCss,
  googleFontsUrl,
  validateTheme,
  pageHead,
  iconLinks,
  webManifest,
  searchEngineFiles
} from '../../../build/site-build'
import { makeSite } from '../fixtures/site'

const fs = require('fs')
const path = require('path')
const template = require('lodash/template')

function renderIndex (site) {
  const source = fs.readFileSync(path.resolve(__dirname, '../../../public/index.html'), 'utf8')
  return template(source)({ BASE_URL: './', htmlWebpackPlugin: { options: { page: pageHead(site) } } })
}

describe('theme.headingWeight, accentFont, fontFallbacks, decorative colours', () => {
  it('without the keys: the template CSS variables and font URL, unchanged', () => {
    const site = makeSite({ theme: { headingFont: 'Oswald', bodyFont: 'Inter' } })
    const css = themeCss(site)
    expect(css).toContain("--font-heading:'Oswald', 'Arial Narrow', Arial, sans-serif")
    expect(css).toContain("--font-body:'Inter', system-ui, -apple-system, 'Segoe UI', Arial, sans-serif")
    expect(css).not.toMatch(/--font-accent|--font-heading-weight|--color-decor/)
    expect(googleFontsUrl(site)).toBe(
      'https://fonts.googleapis.com/css2?family=Oswald:wght@500;600;700&family=Inter:wght@400;600;700&display=swap'
    )
  })

  it('headingWeight asks Google Fonts for that one weight and sets --font-heading-weight', () => {
    const site = makeSite({ theme: { headingFont: 'Bowlby One SC', bodyFont: 'Inter', headingWeight: 400 } })
    expect(googleFontsUrl(site)).toBe(
      'https://fonts.googleapis.com/css2?family=Bowlby+One+SC:wght@400&family=Inter:wght@400;600;700&display=swap'
    )
    expect(themeCss(site)).toContain('--font-heading-weight:400')
  })

  it('accentFont adds a third family and --font-accent', () => {
    const site = makeSite({ theme: { headingFont: 'Bowlby One SC', bodyFont: 'Inter', headingWeight: 400, accentFont: 'Yellowtail' } })
    expect(googleFontsUrl(site)).toBe(
      'https://fonts.googleapis.com/css2?family=Bowlby+One+SC:wght@400&family=Inter:wght@400;600;700&family=Yellowtail&display=swap'
    )
    expect(themeCss(site)).toContain("--font-accent:'Yellowtail', cursive")
  })

  it('fontFallbacks replaces the fallback lists', () => {
    const css = themeCss(makeSite({
      theme: { headingFont: 'Bowlby One SC', bodyFont: 'Inter', fontFallbacks: { heading: 'Impact, sans-serif', body: "system-ui, 'Segoe UI', sans-serif" } }
    }))
    expect(css).toContain("--font-heading:'Bowlby One SC', Impact, sans-serif")
    expect(css).toContain("--font-body:'Inter', system-ui, 'Segoe UI', sans-serif")
  })

  it('decorative and decorativeAlt become --color-decor and --color-decor-alt', () => {
    const css = themeCss(makeSite({ theme: { decorative: '#E8B04B', decorativeAlt: '#2E8C88' } }))
    expect(css).toContain('--color-decor:#E8B04B')
    expect(css).toContain('--color-decor-alt:#2E8C88')
  })

  it('rejects bad optional values with a readable error', () => {
    const theme = makeSite().theme
    expect(() => validateTheme({ ...theme, accentFont: 'Yellowtail;}' })).toThrow(/theme.accentFont/)
    expect(() => validateTheme({ ...theme, headingWeight: 450 })).toThrow(/theme.headingWeight/)
    expect(() => validateTheme({ ...theme, headingWeight: '400' })).toThrow(/theme.headingWeight/)
    expect(() => validateTheme({ ...theme, decorative: 'gold' })).toThrow(/theme.decorative/)
    expect(() => validateTheme({ ...theme, fontFallbacks: { heading: 'Impact;}body{color:red' } })).toThrow(/fontFallbacks.heading/)
  })
})

describe('icons.favicon32 and icons.appIcon512', () => {
  it('without the key: no extra icon links and no manifest', () => {
    const site = makeSite()
    expect(iconLinks(site)).toEqual({ favicon32: '', manifest: '' })
    expect(webManifest(site)).toBeNull()
    expect(Object.keys(searchEngineFiles(site))).not.toContain('site.webmanifest')
    const html = renderIndex(site)
    expect(html).not.toContain('rel="manifest"')
    expect(html).not.toContain('sizes="32x32"')
  })

  it('links the 32px PNG and a generated manifest with the 512px icon', () => {
    const site = makeSite({ icons: { favicon32: 'favicon-32.png', appIcon512: 'images/app-icon-512.png' } })
    const html = renderIndex(site)
    expect(html).toContain('<link rel="icon" href="./favicon-32.png" sizes="32x32" type="image/png">')
    expect(html).toContain('<link rel="manifest" href="./site.webmanifest">')

    const manifest = JSON.parse(searchEngineFiles(site)['site.webmanifest'])
    expect(manifest.name).toBe(site.businessName)
    expect(manifest.theme_color).toBe(site.theme.primary)
    expect(manifest.icons).toEqual([{ src: 'images/app-icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' }])
  })

  it('writes the manifest in preview builds too (it only describes icons)', () => {
    const files = searchEngineFiles(makeSite({ launchReady: false, icons: { appIcon512: 'images/app-icon-512.png' } }))
    expect(Object.keys(files).sort()).toEqual(['robots.txt', 'site.webmanifest'])
  })
})
