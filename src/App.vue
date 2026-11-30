<script>
import SITE from '@site-config'
import HeroSection from './components/HeroSection.vue'
import ServicesSection from './components/ServicesSection.vue'
import ServiceAreaSection from './components/ServiceAreaSection.vue'
import AboutSection from './components/AboutSection.vue'
import ReviewsSection from './components/ReviewsSection.vue'
import ContactSection from './components/ContactSection.vue'
import WhyChooseSection from './components/WhyChooseSection.vue'
import SiteFooter from './components/SiteFooter.vue'
import { moduleOn, navItems, galleryOn, facebookFeedOn, asset, previewBadgeOn, uiText, sectionOrder, smsLink, whyChooseUs } from './utils/site'
import { coversText } from './utils/overlap'

// Component and on/off test for each name layout.sectionOrder can use
const SECTION_COMPONENTS = {
  services: 'ServicesSection',
  serviceArea: 'ServiceAreaSection',
  gallery: 'GallerySection',
  why: 'WhyChooseSection',
  about: 'AboutSection',
  reviews: 'ReviewsSection',
  facebookFeed: 'FacebookFeed',
  quoteForm: 'QuoteForm',
  contact: 'ContactSection'
}

// Floating call button: 64px, 16px from the right and bottom edges (see .fab-call)
const FAB_SIZE = 64
const FAB_GAP = 16

// Optional theme style switches (site-config.js theme.*) and the class each
// one puts on the page root. Missing or any other value: no class, so the
// template's look is unchanged. The styles live in src/styles/style-options.css.
const THEME_SWITCHES = [
  { key: 'buttonStyle', value: 'ink', className: 'buttons--ink' },
  { key: 'cardStyle', value: 'ink', className: 'cards--ink' },
  { key: 'focusRing', value: 'contrast', className: 'focus--contrast' },
  { key: 'typeScale', value: 'readable', className: 'type--readable' },
  { key: 'headingOrnament', value: 'sparkle', className: 'ornament--sparkle' }
]

// Below this width the header shows the menu button instead of the row of
// links. Matches the `@media (min-width: 768px)` rules in the styles below.
// 768 rather than Vuetify's 960 so a typical laptop window narrowed to
// 800px still shows the whole menu; the fit check (checkNavFit) covers the
// cases where a long business name plus every section can't fit anyway.
const DESKTOP_MIN_WIDTH = 768

// Sections where the floating call button hides: both have their own call
// buttons, and on phones it would sit on top of the quote form's submit
// button (same rule as the reference site)
const NO_FLOATING_CALL = ['quote', 'contact']
// mobileCallBar: the call bar replaces the floating button at this width and below
const CALL_BAR_QUERY = '(max-width: 600px)'

export default {
  name: 'App',

  // Sections further down the page (gallery, Facebook feed, quote form) load
  // in their own files after the page shows, so the first paint only
  // downloads what's above the fold. The quote form brings Vuetify's form
  // components, the heaviest part of the bundle.
  components: {
    HeroSection,
    ServicesSection,
    ServiceAreaSection,
    GallerySection: () => import(/* webpackChunkName: "gallery" */ './components/GallerySection.vue'),
    AboutSection,
    ReviewsSection,
    FacebookFeed: () => import(/* webpackChunkName: "facebook" */ './components/FacebookFeed.vue'),
    QuoteForm: () => import(/* webpackChunkName: "quote-form" */ './components/QuoteForm.vue'),
    ContactSection,
    WhyChooseSection,
    SiteFooter
  },

  // The config is a prop (defaulting to site-config.js) so tests can render
  // the whole page with modules switched on or off
  props: {
    site: { type: Object, default: () => SITE }
  },

  data: () => ({
    // Phone/tablet menu drawer open or closed
    menuOpen: false,
    // True while the floating call button would sit on top of text (see
    // checkFabOverlap); the button then steps aside until the text scrolls past
    fabOverText: false,
    // floatingCall.hideWhileHeroCall: the hero's own call button is on screen
    heroCallVisible: false,
    // mobileCallBar: the screen is phone-sized (CALL_BAR_QUERY)
    isPhone: false,
    // mobileCallBar: a form field has focus (the on-screen keyboard is up)
    fieldFocused: false,
    // Section currently on screen: underlines its menu entry and decides
    // whether the floating call button shows. Starts on the hero (Home).
    activeSection: 'top',
    // How the desktop menu is drawn, chosen by checkNavFit from what fits
    // beside the logo and name:
    //   'inline'    icon and label side by side (the reference site's look)
    //   'stacked'   icon above a smaller label, narrower, for 768-1100px
    //               windows and sites with every section switched on
    //   'collapsed' neither fits (very long name): the menu button takes over
    navMode: 'inline'
  }),

  computed: {
    nav () {
      return navItems(this.site)
    },
    show () {
      return {
        services: moduleOn(this.site, 'services'),
        serviceArea: moduleOn(this.site, 'serviceArea'),
        gallery: galleryOn(this.site),
        about: moduleOn(this.site, 'about'),
        reviews: moduleOn(this.site, 'reviews') && (this.site.reviews || []).length > 0,
        facebookFeed: facebookFeedOn(this.site),
        quoteForm: moduleOn(this.site, 'quoteForm'),
        contact: moduleOn(this.site, 'contact'),
        // Only as a section of its own (layout.sectionOrder lists 'why');
        // otherwise the points stay inside the services section
        why: moduleOn(this.site, 'services') && whyChooseUs(this.site).length > 0
      }
    },
    /**
     * Sections below the hero, in page order, with the component and the
     * props each gets. Without layout.sectionOrder this is the template's
     * fixed order with no extra classes, so the page renders as before.
     * With it, the sections follow that order and alternate between the
     * page and surface backgrounds by position (section--plain /
     * section--surface), since a fixed background per section would
     * otherwise put two of the same colour next to each other.
     * @returns {Array<{ name: string, component: string, props: object, className: string }>}
     */
    sections () {
      const { order, custom } = sectionOrder(this.site)
      const whyOwnSection = custom && order.includes('why')
      const visible = order.filter(name => (name === 'why' ? whyOwnSection : true) && this.show[name])
      return visible.map((name, index) => ({
        name,
        component: SECTION_COMPONENTS[name],
        props: name === 'services' ? { site: this.site, showWhy: !whyOwnSection } : { site: this.site },
        className: custom ? (index % 2 === 0 ? 'section--surface' : 'section--plain') : ''
      }))
    },
    // Classes for the optional theme switches (see THEME_SWITCHES)
    themeClasses () {
      const theme = this.site.theme || {}
      return THEME_SWITCHES.filter(({ key, value }) => theme[key] === value).map(({ className }) => className)
    },
    logoSrc () {
      return asset(this.site.logo && this.site.logo.src)
    },
    // Screen-reader name for the icon-only floating button (ui.text
    // 'fab.callLabel' can reword it, e.g. "Call Sadegh at {phone}")
    callLabel () {
      return uiText(this.site, 'fab.callLabel', 'Call us at {phone}')
    },
    // Optional menu.textButton: a Text button beside Call Now in the drawer,
    // for businesses that take texts. Needs smsHref; missing: Call Now only.
    drawerSmsHref () {
      return this.site.menu && this.site.menu.textButton === true ? smsLink(this.site) : ''
    },
    drawerTextLabel () {
      return uiText(this.site, 'menu.textLabel', 'Text')
    },
    // Hidden over the quote and contact sections (see NO_FLOATING_CALL),
    // while the drawer, which has its own Call Now button, is open, and while
    // it would cover text (fabOverText)
    showFloatingCall () {
      // On phones the call bar (mobileCallBar) takes its place
      if (this.callBarOn && this.isPhone) return false
      return !this.menuOpen && !this.fabOverText && !this.heroCallVisible && !NO_FLOATING_CALL.includes(this.activeSection)
    },
    // Optional mobileCallBar: true replaces the round floating button on
    // phones (600px and below) with a bar of two equal buttons, Call and
    // Text, fixed to the bottom of the screen. Missing: the floating button
    // everywhere, as before. Desktop is unchanged either way.
    callBarOn () {
      return this.site.mobileCallBar === true
    },
    callBarSmsHref () {
      return this.callBarOn ? smsLink(this.site) : ''
    },
    // Screen-reader names; each starts with its visible word ("Call" /
    // "Text"), so voice-control users can say what they see
    callBarTextLabel () {
      return uiText(this.site, 'callBar.textLabel', 'Text us at {phone}')
    },
    // Hidden while the hero's own call/text button is on screen (no two
    // call buttons at once), while the menu is open (it has its own), and
    // while someone is typing in a form field
    showCallBar () {
      return this.callBarOn && this.isPhone && !this.menuOpen && !this.heroCallVisible && !this.fieldFocused
    },
    // Optional "Preview" ribbon: preview builds with showPreviewBadge only
    showPreviewBadge () {
      return previewBadgeOn(this.site)
    }
  },

  watch: {
    /**
     * While the drawer is open: Escape closes it, Tab stays inside it, and
     * the page behind can't scroll. All undone when it closes.
     */
    menuOpen (open) {
      if (open) {
        document.addEventListener('keydown', this.onKeydown)
        document.body.style.overflow = 'hidden'
        // Focus the close button so keyboard and screen-reader users start
        // inside the drawer
        this.$nextTick(() => {
          if (this.$refs.closeButton) this.$refs.closeButton.focus()
        })
      } else {
        document.removeEventListener('keydown', this.onKeydown)
        document.body.style.overflow = ''
      }
    }
  },

  mounted () {
    // Underline the menu entry of the section in view. IntersectionObserver
    // avoids running code on every scroll event (better on slow phones).
    // The thin band in the middle of the screen decides which section counts
    // as "in view".
    if ('IntersectionObserver' in window) {
      this.sectionObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) this.activeSection = entry.target.id
        })
      }, { rootMargin: '-45% 0px -50% 0px' })
      this.$nextTick(() => this.observeSections())
    }

    // The floating call button steps aside while text is underneath it:
    // re-checked once per frame at most while scrolling or resizing
    window.addEventListener('scroll', this.scheduleFabCheck, { passive: true })

    // mobileCallBar: follow the phone-width query, and step aside while a
    // form field has focus
    if (this.callBarOn && typeof window.matchMedia === 'function') {
      this.phoneQuery = window.matchMedia(CALL_BAR_QUERY)
      this.isPhone = this.phoneQuery.matches
      this.onPhoneQuery = event => { this.isPhone = event.matches }
      if (this.phoneQuery.addEventListener) this.phoneQuery.addEventListener('change', this.onPhoneQuery)
      else if (this.phoneQuery.addListener) this.phoneQuery.addListener(this.onPhoneQuery)
    }
    if (this.callBarOn) {
      document.addEventListener('focusin', this.onFocusChange)
      document.addEventListener('focusout', this.onFocusChange)
    }
    this.$nextTick(() => this.scheduleFabCheck())

    // Re-check whether the desktop menu fits whenever the window changes
    // size, and once the web fonts have loaded (they change text widths)
    window.addEventListener('resize', this.onResize)
    this.$nextTick(() => this.checkNavFit())
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        this.checkNavFit()
        // Web fonts move text, so the floating call button looks again
        this.scheduleFabCheck()
      })
    }
    // ...and once images (which push text down) have loaded
    window.addEventListener('load', this.scheduleFabCheck)
  },

  updated () {
    // Lazy sections appear after the first render; observe them too
    this.observeSections()
  },

  beforeDestroy () {
    if (this.sectionObserver) this.sectionObserver.disconnect()
    window.removeEventListener('resize', this.onResize)
    window.removeEventListener('scroll', this.scheduleFabCheck)
    window.removeEventListener('load', this.scheduleFabCheck)
    if (this.fabFrame) cancelAnimationFrame(this.fabFrame)
    document.removeEventListener('keydown', this.onKeydown)
    document.removeEventListener('focusin', this.onFocusChange)
    document.removeEventListener('focusout', this.onFocusChange)
    if (this.phoneQuery && this.onPhoneQuery) {
      if (this.phoneQuery.removeEventListener) this.phoneQuery.removeEventListener('change', this.onPhoneQuery)
      else if (this.phoneQuery.removeListener) this.phoneQuery.removeListener(this.onPhoneQuery)
    }
    document.body.style.overflow = ''
  },

  methods: {
    observeSections () {
      if (!this.sectionObserver) return
      this.$el.querySelectorAll('section[id]').forEach(section => this.sectionObserver.observe(section))
    },

    /**
     * Whether the desktop menu, drawn in its current mode, fits beside the
     * logo and name. Compares natural widths (scrollWidth ignores shrinking)
     * with the space inside the bar. jsdom reports 0 for every width, so in
     * tests the menu always fits.
     * @returns {boolean}
     */
    navFits () {
      const { bar, brand, nav } = this.$refs
      if (!bar || !brand || !nav) return true
      const style = window.getComputedStyle(bar)
      const available = bar.clientWidth - parseFloat(style.paddingLeft || 0) - parseFloat(style.paddingRight || 0)
      // 24px: the minimum gap between the name and the first menu link
      return brand.scrollWidth + nav.scrollWidth + 24 <= available
    },

    /**
     * Picks the widest menu style that fits: inline, then stacked, then the
     * menu button. Each try re-renders and measures within the same task, so
     * the browser never paints the styles that are tried and dropped.
     * Below DESKTOP_MIN_WIDTH CSS shows the menu button whatever this picks.
     */
    async checkNavFit () {
      // A newer call (e.g. the next resize event) supersedes this one
      const run = (this.navFitRun = (this.navFitRun || 0) + 1)
      for (const mode of ['inline', 'stacked']) {
        this.navMode = mode
        await this.$nextTick()
        if (run !== this.navFitRun) return
        if (this.navFits()) return
      }
      this.navMode = 'collapsed'
    },

    /**
     * Runs checkFabOverlap on the next animation frame, once, however many
     * scroll events arrive before it
     */
    scheduleFabCheck () {
      if (this.fabFrame || typeof requestAnimationFrame !== 'function') return
      this.fabFrame = requestAnimationFrame(() => {
        this.fabFrame = 0
        this.checkFabOverlap()
      })
    },

    /**
     * Whether the floating call button's spot (bottom-right corner, worked
     * out from its fixed position, so it can be tested while the button is
     * hidden) has text underneath. It then hides until the text scrolls by,
     * so it never covers a heading or a line someone is reading.
     */
    checkFabOverlap () {
      const width = document.documentElement.clientWidth || window.innerWidth
      const height = window.innerHeight
      const rect = {
        left: width - FAB_GAP - FAB_SIZE,
        right: width - FAB_GAP,
        top: height - FAB_GAP - FAB_SIZE,
        bottom: height - FAB_GAP
      }
      this.fabOverText = coversText(rect, { ignore: this.$refs.fab || null })
      this.heroCallVisible = this.heroCallOnScreen(height)
    },

    /**
     * Optional floatingCall.hideWhileHeroCall: true hides the floating call
     * button while any part of the hero's call button (.hero__cta--secondary,
     * or the primary one if there's no secondary) is in the viewport, so the
     * page never shows two call buttons at once. Missing: always false, so
     * the button behaves as before.
     * @param {number} viewportHeight
     * @returns {boolean}
     */
    heroCallOnScreen (viewportHeight) {
      const fabRule = this.site.floatingCall && this.site.floatingCall.hideWhileHeroCall === true
      if (!fabRule && !this.callBarOn) return false
      const button = document.querySelector('.hero__cta--secondary') || document.querySelector('.hero__cta--primary')
      if (!button || typeof button.getBoundingClientRect !== 'function') return false
      const box = button.getBoundingClientRect()
      return box.bottom > 0 && box.top < viewportHeight
    },

    /**
     * mobileCallBar: whether a text field, text area or select has focus,
     * checked after focus settles (focusout fires before the next focusin)
     */
    onFocusChange () {
      setTimeout(() => {
        const el = document.activeElement
        this.fieldFocused = !!(el && el.matches && el.matches('input:not([type="radio"]):not([type="checkbox"]):not([type="hidden"]), textarea, select'))
      })
    },

    async onResize () {
      this.scheduleFabCheck()
      await this.checkNavFit()
      // Growing the window to desktop width closes the drawer: its button
      // has disappeared, so nothing on screen could close it otherwise
      if (this.menuOpen && window.innerWidth >= DESKTOP_MIN_WIDTH && this.navMode !== 'collapsed') {
        this.closeMenu({ restoreFocus: false })
      }
    },

    openMenu () {
      this.menuOpen = true
    },

    /**
     * Closes the drawer. Closing with the X button, Escape or the scrim puts
     * focus back on the menu button, so keyboard users carry on where they
     * were. Following a menu link doesn't: the browser moves to the section
     * that link points at.
     * @param {{ restoreFocus?: boolean }} [options]
     */
    closeMenu ({ restoreFocus = true } = {}) {
      if (!this.menuOpen) return
      this.menuOpen = false
      if (restoreFocus) {
        this.$nextTick(() => {
          if (this.$refs.menuButton) this.$refs.menuButton.focus()
        })
      }
    },

    /**
     * Keyboard handling while the drawer is open: Escape closes it, and Tab
     * / Shift+Tab wrap around inside it (it's a modal dialog, so focus must
     * not wander to the page hidden behind the scrim)
     * @param {KeyboardEvent} event
     */
    onKeydown (event) {
      if (event.key === 'Escape') {
        event.preventDefault()
        this.closeMenu()
        return
      }
      if (event.key !== 'Tab' || !this.$refs.drawer) return
      const focusable = Array.from(this.$refs.drawer.querySelectorAll('a[href], button:not([disabled])'))
      if (!focusable.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      } else if (!this.$refs.drawer.contains(document.activeElement)) {
        event.preventDefault()
        first.focus()
      }
    }
  }
}
</script>

<style scoped>
/*
  Header bar, laid out like the reference site's app bar: on phones and
  tablets the menu button on the LEFT, then the logo and name; on wider
  screens the logo, name and tagline on the left and the menu with icons on
  the right. There is no call button in the bar at any size: the floating
  round call button (and the drawer's Call Now) covers that.
  position: sticky (not fixed) keeps it in the page flow, so no content
  hides underneath it.
*/
.site-header {
  position: sticky;
  top: 0;
  z-index: 50;
  background-color: var(--color-primary);
  color: var(--color-on-primary);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.25);
}

.site-header__bar {
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: var(--header-height);
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  color: inherit !important;
  text-decoration: none;
}

.brand__logo {
  flex: 0 0 auto;
  width: 40px;
  height: 40px;
}

.brand__text {
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.brand__name {
  font-family: var(--font-heading);
  font-size: 1.1rem;
  font-weight: var(--font-heading-weight, 700);
  line-height: 1.15;
  text-transform: uppercase;
  letter-spacing: 0.02em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.brand__tagline {
  font-size: 0.75rem;
  font-weight: 700;
  line-height: 1.2;
  text-transform: uppercase;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Menu button: phones and tablets, at the left edge of the bar */
.menu-button {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  margin-left: -8px;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--color-on-primary);
  font-size: 1.75rem;
  cursor: pointer;
}

.menu-button:hover {
  background-color: rgba(255, 255, 255, 0.12);
}

/*
  Desktop menu: icon + label per entry, uppercase like the reference site's text
  buttons. nowrap and flex: none give it one natural width, which the fit
  check measures.
*/
.nav {
  display: none;
  flex: none;
  margin-left: auto;
  align-items: center;
  gap: 2px;
  white-space: nowrap;
}

.nav a {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 44px;
  padding: 0 10px;
  border-radius: 4px;
  color: var(--color-on-primary) !important;
  text-decoration: none;
  font-size: 0.875rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.nav .mdi {
  font-size: 1.25rem;
  line-height: 1;
}

.nav a:hover {
  background-color: rgba(255, 255, 255, 0.12);
}

/* Current section: bold plus an accent underline, so it isn't shown by colour
   alone. theme.decorative (optional) recolours the underline; unset, it's the
   accent as before. */
.nav a[aria-current='location'] {
  font-weight: 800;
  box-shadow: inset 0 -3px 0 var(--color-decor, var(--color-accent));
}

/* Wide enough: show the menu, hide the menu button */
@media (min-width: 768px) {
  .nav {
    display: flex;
  }

  .menu-button {
    display: none;
  }

  /*
    Stacked: icon above a smaller label. Roughly two thirds the width of
    the inline style, so all seven entries fit beside the name in an 800px
    window. Labels stay bold uppercase at 12px with the icon as a second cue.
  */
  .site-header--stacked .nav a {
    flex-direction: column;
    justify-content: center;
    gap: 2px;
    min-height: 56px;
    padding: 2px 5px;
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 0.03em;
  }

  .site-header--stacked .nav .mdi {
    font-size: 1.35rem;
  }

  /*
    Wide window but even the stacked menu doesn't fit (very long name):
    back to the menu button. The menu stays laid out, invisible and out of
    the flow, so it never pushes the name off screen.
  */
  .site-header--collapsed .menu-button {
    display: inline-flex;
  }

  .site-header--collapsed .nav {
    position: absolute;
    right: 0;
    visibility: hidden;
    pointer-events: none;
  }
}

/* Very narrow phones: drop the tagline so the name has room */
@media (max-width: 360px) {
  .brand__tagline {
    display: none;
  }
}

/*
  Navigation drawer, sliding in from the left like the reference site's
  v-navigation-drawer: business name and tagline on a primary-colour header
  with a close button, the menu with icons, then a full-width Call Now.
  visibility: hidden while closed takes its links out of the tab order and
  away from screen readers; the delayed visibility transition lets the
  slide-out finish first.
*/
.drawer {
  position: fixed;
  top: 0;
  bottom: 0;
  left: 0;
  z-index: 70;
  width: min(280px, 85vw);
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  background-color: var(--color-surface);
  color: var(--color-text);
  box-shadow: 4px 0 24px rgba(0, 0, 0, 0.3);
  transform: translateX(-100%);
  visibility: hidden;
  transition: transform 0.25s ease, visibility 0s linear 0.25s;
}

.drawer--open {
  transform: translateX(0);
  visibility: visible;
  transition: transform 0.25s ease, visibility 0s;
}

.drawer__head {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 16px;
  background-color: var(--color-primary);
  color: var(--color-on-primary);
}

.drawer__name {
  font-family: var(--font-heading);
  font-size: 1.25rem;
  font-weight: var(--font-heading-weight, 700);
  line-height: 1.2;
  margin: 0;
  text-transform: uppercase;
}

.drawer__tagline {
  font-size: 0.875rem;
  font-weight: 700;
  margin: 4px 0 0;
}

.drawer__close {
  flex: 0 0 auto;
  margin-left: auto;
  width: 44px;
  height: 44px;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--color-on-primary);
  font-size: 1.5rem;
  cursor: pointer;
}

.drawer__close:hover {
  background-color: rgba(255, 255, 255, 0.15);
}

.drawer__nav {
  padding: 8px;
  border-bottom: 1px solid var(--color-border);
}

.drawer__nav a {
  display: flex;
  align-items: center;
  gap: 16px;
  min-height: 52px;
  padding: 0 12px;
  border-radius: 6px;
  color: var(--color-text) !important;
  text-decoration: none;
  font-size: 1.15rem;
  font-weight: 600;
}

.drawer__nav a:hover {
  background-color: var(--color-background);
}

.drawer__nav a[aria-current='location'] {
  background-color: var(--color-background);
  box-shadow: inset 4px 0 0 var(--color-accent);
}

/* Icons in the primary colour, which check-site.ps1 holds to 4.5:1 on surface */
.drawer__nav .mdi {
  font-size: 1.6rem;
  color: var(--color-primary);
}

.drawer__call {
  padding: 16px;
}

/* Call and Text side by side (menu.textButton), equal widths */
.drawer__call--pair {
  display: flex;
  gap: 8px;
}

.drawer__call--pair .btn {
  flex: 1 1 0;
  min-width: 0;
  padding-left: 12px;
  padding-right: 12px;
}

/* Dims the page behind the open drawer; tapping it closes the drawer */
.drawer-scrim {
  position: fixed;
  inset: 0;
  z-index: 65;
  background-color: rgba(0, 0, 0, 0.5);
}

/*
  Floating call button, as on the reference site: a round primary-colour button with
  a phone icon in the bottom-right corner, with a gentle pulse to draw the
  eye (the reduced-motion rule in theme.css turns the pulse off for
  visitors who ask for less motion). The safe-area inset keeps it clear of
  the iPhone home bar.
*/
.fab-call {
  position: fixed;
  right: 16px;
  bottom: calc(16px + env(safe-area-inset-bottom, 0px));
  z-index: 40;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background-color: var(--color-primary);
  color: var(--color-on-primary) !important;
  text-decoration: none;
  font-size: 2rem;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.35);
  animation: fab-pulse 2s infinite;
}

.fab-call:hover {
  transform: scale(1.05);
}

@keyframes fab-pulse {
  0% {
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.35), 0 0 0 0 rgba(0, 0, 0, 0.35);
  }

  70% {
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.35), 0 0 0 14px rgba(0, 0, 0, 0);
  }

  100% {
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.35), 0 0 0 0 rgba(0, 0, 0, 0);
  }
}

/*
  mobileCallBar: Call and Text in a bar fixed to the bottom of the screen on
  phones (600px and below; App.vue only renders it when the key is set).
  Paper background with a primary-colour top rule; two equal buttons at
  least 48px tall (base .btn), with room for the iPhone home bar
  (safe-area inset). 68px = 48px buttons + 2 x 8px padding + 3px rule,
  rounded up; the page padding below uses the same figure.
*/
.call-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 40;
  display: flex;
  gap: 10px;
  padding: 8px 12px calc(8px + env(safe-area-inset-bottom, 0px));
  background-color: var(--color-surface);
  border-top: 3px solid var(--color-primary);
}

.call-bar__btn {
  flex: 1 1 0;
  min-width: 0;
  min-height: 48px;
  padding-top: 6px;
  padding-bottom: 6px;
}

/* Never on wider screens, whatever its v-show says */
@media (min-width: 601px) {
  .call-bar {
    display: none !important;
  }
}

/* The page ends above the bar: bottom padding equal to the bar's height
   (plus the home-bar inset), so the last lines are never under it */
@media (max-width: 600px) {
  .has-call-bar {
    padding-bottom: calc(68px + env(safe-area-inset-bottom, 0px));
  }

  /* The footer's own extra bottom space was room for the round button,
     which the bar replaces here */
  .has-call-bar .footer {
    padding-bottom: 24px;
  }
}

/*
  "Preview" ribbon: a small pill in the bottom-left corner, away from the
  floating call button. Theme primary/onPrimary colours, a pair
  check-site.ps1 already holds to WCAG AA. pointer-events: none means it can
  never block a tap on whatever is underneath it.
*/
.preview-badge {
  position: fixed;
  left: 12px;
  bottom: 12px;
  z-index: 60;
  padding: 4px 12px;
  border-radius: 999px;
  background-color: var(--color-primary);
  color: var(--color-on-primary);
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.25);
  opacity: 0.92;
  pointer-events: none;
}
</style>

<template>
  <!--
    v-app is required by Vuetify (theme and form components). The page itself
    is plain HTML so it stays light and keyboard-friendly.
  -->
  <v-app :class="[themeClasses, { 'has-call-bar': callBarOn }]">
    <a class="skip-link" href="#main">Skip to content</a>

    <header :class="['site-header', `site-header--${navMode}`]">
      <div ref="bar" class="container-narrow site-header__bar">
        <!-- Phones and tablets: menu button first, on the left (as on the reference site) -->
        <button
          ref="menuButton"
          type="button"
          class="menu-button"
          :aria-expanded="menuOpen ? 'true' : 'false'"
          aria-controls="menu-drawer"
          aria-label="Open menu"
          @click="openMenu"
        >
          <span class="mdi mdi-menu" aria-hidden="true"></span>
        </button>

        <a ref="brand" class="brand" href="#top">
          <img
            v-if="logoSrc"
            class="brand__logo"
            :src="logoSrc"
            :alt="site.logo.alt"
            width="40"
            height="40"
          >
          <span class="brand__text">
            <span class="brand__name">{{ site.businessName }}</span>
            <!-- v-if: an empty site.tagline leaves no empty line under the name -->
            <span v-if="site.tagline" class="brand__tagline">{{ site.tagline }}</span>
          </span>
        </a>

        <!-- Desktop menu: plain anchor links, so it works without JavaScript -->
        <nav ref="nav" class="nav" aria-label="Main">
          <a
            v-for="item in nav"
            :key="item.id"
            :href="`#${item.id}`"
            :class="{ 'nav__cta': item.id === 'quote' }"
            :aria-current="activeSection === item.id ? 'location' : null"
          >
            <span :class="['mdi', item.icon]" aria-hidden="true"></span>
            {{ item.title }}
          </a>
        </nav>
      </div>
    </header>

    <!-- Drawer for phones and tablets: closes with X, Escape, a link or the scrim -->
    <div v-if="menuOpen" class="drawer-scrim" aria-hidden="true" @click="closeMenu()"></div>
    <div
      id="menu-drawer"
      ref="drawer"
      :class="['drawer', { 'drawer--open': menuOpen }]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-title"
    >
      <div class="drawer__head">
        <div>
          <p id="drawer-title" class="drawer__name">{{ site.businessName }}</p>
          <p v-if="site.tagline" class="drawer__tagline">{{ site.tagline }}</p>
        </div>
        <button
          ref="closeButton"
          type="button"
          class="drawer__close"
          aria-label="Close menu"
          @click="closeMenu()"
        >
          <span class="mdi mdi-close" aria-hidden="true"></span>
        </button>
      </div>

      <nav class="drawer__nav" aria-label="Menu">
        <a
          v-for="item in nav"
          :key="item.id"
          :href="`#${item.id}`"
          :aria-current="activeSection === item.id ? 'location' : null"
          @click="closeMenu({ restoreFocus: false })"
        >
          <span :class="['mdi', item.icon]" aria-hidden="true"></span>
          {{ item.title }}
        </a>
      </nav>

      <div :class="['drawer__call', { 'drawer__call--pair': drawerSmsHref }]">
        <a class="btn btn--primary btn--lg btn--block" :href="site.phoneHref">
          <span class="mdi mdi-phone" aria-hidden="true"></span>
          Call Now
        </a>
        <!-- Optional (menu.textButton): texting is as quick as calling -->
        <a v-if="drawerSmsHref" class="btn btn--outline btn--lg btn--block drawer__text" :href="drawerSmsHref">
          <span class="mdi mdi-message-text-outline" aria-hidden="true"></span>
          {{ drawerTextLabel }}
        </a>
      </div>
    </div>

    <main id="main" tabindex="-1">
      <HeroSection id="top" :site="site" />
      <!-- Page order from sections (the template's order unless
           layout.sectionOrder says otherwise) -->
      <component
        :is="section.component"
        v-for="section in sections"
        :key="section.name"
        v-bind="section.props"
        :class="section.className"
      />
    </main>

    <SiteFooter :site="site" />

    <!-- Round floating call button, bottom-right (hidden over the quote and
         contact sections, and while text is underneath it) -->
    <a
      v-show="showFloatingCall"
      ref="fab"
      class="fab-call"
      :href="site.phoneHref"
      :aria-label="callLabel"
    >
      <span class="mdi mdi-phone" aria-hidden="true"></span>
    </a>

    <!-- Optional (mobileCallBar): on phones, Call and Text as two equal
         buttons in a bar fixed to the bottom of the screen, instead of the
         round button. The page gets matching bottom padding (has-call-bar),
         so the bar never hides the end of the page. -->
    <nav v-if="callBarOn" v-show="showCallBar" class="call-bar" aria-label="Call or text">
      <a class="btn btn--accent call-bar__btn" :href="site.phoneHref" :aria-label="callLabel">
        <span class="mdi mdi-phone" aria-hidden="true"></span>
        Call
      </a>
      <a v-if="callBarSmsHref" class="btn btn--accent call-bar__btn" :href="callBarSmsHref" :aria-label="callBarTextLabel">
        <span class="mdi mdi-message-text-outline" aria-hidden="true"></span>
        Text
      </a>
    </nav>

    <!-- Off unless site-config.js asks for it (showPreviewBadge) on a preview build -->
    <div v-if="showPreviewBadge" class="preview-badge">Preview</div>
  </v-app>
</template>
