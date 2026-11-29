<script>
import SITE from '@site-config'
import { trustItems, smsLink, moduleOn, asset, uiText } from '@/utils/site'

/**
 * A hero button override from config, or null when it's missing or
 * incomplete (so a half-filled value falls back to the default buttons
 * rather than rendering an empty or dead button)
 * @param {*} cta - { label, href, icon? }
 * @returns {{ label: string, href: string, icon: string }|null}
 */
function validCta (cta) {
  if (!cta || !cta.label || !cta.href) return null
  return { label: cta.label, href: cta.href, icon: cta.icon || '' }
}

export default {
  name: 'HeroSection',

  props: {
    site: { type: Object, default: () => SITE }
  },

  computed: {
    // Credibility line: configured points, the licensing claim only when the
    // config flags allow it, then the ratings
    trust () {
      return trustItems(this.site)
    },
    smsHref () {
      return smsLink(this.site)
    },
    quoteOn () {
      return moduleOn(this.site, 'quoteForm')
    },
    image () {
      return asset(this.site.hero.image)
    },
    // Optional decorative layer (site.hero.pattern), e.g. a faint motif from
    // the logo. The asset itself should be subtle (low opacity strokes): the
    // component only positions it behind the text.
    pattern () {
      return asset(this.site.hero.pattern)
    },
    // Optional button overrides. Each is { label, href, icon? }; a value
    // without both label and href counts as missing.
    //   primaryCta   replaces the "Get a Free Quote" button
    //   secondaryCta replaces the Call / Text buttons, for a two-button hero
    //                (the floating call button, drawer and contact section
    //                still offer calling and texting)
    // Both missing: the buttons are exactly as before.
    primaryCta () {
      return validCta(this.site.hero.primaryCta)
    },
    secondaryCta () {
      return validCta(this.site.hero.secondaryCta)
    },
    // Optional hero.tagline: one short line under the headline, set in
    // theme.accentFont when there is one (e.g. a script face), otherwise in
    // the heading font. Missing: no line, as before.
    tagline () {
      const text = this.site.hero.tagline
      return typeof text === 'string' ? text.trim() : ''
    },
    // Optional hero.tone: 'light' puts the hero on the page background with
    // body-text colours (for a light, illustrated hero rather than a navy or
    // photo one). Missing or anything else: the primary-colour hero.
    light () {
      return this.site.hero.tone === 'light'
    },
    // Optional hero.art: an illustration beside the text on wide screens
    // (decorative: alt="" and aria-hidden, the headline carries the meaning).
    // On phones it shows small above the headline, or not at all with
    // hero.artOnPhones: 'hidden'. Missing: single centred column, as before.
    art () {
      return asset(this.site.hero.art)
    },
    artOnPhones () {
      return this.site.hero.artOnPhones === 'hidden' ? 'hidden' : 'small'
    },
    // The dark text shadow only helps white text over a photo; a light hero
    // or an illustrated one draws the headline without it
    plainTitle () {
      return this.light || !!this.art
    },
    // Outline buttons: white-on-dark normally, the primary colour on a light hero
    outlineClass () {
      return this.light ? 'btn--outline' : 'btn--outline-light'
    },
    trustLabel () {
      return uiText(this.site, 'hero.trustLabel', 'Why customers choose us')
    }
  }
}
</script>

<style scoped>
/*
  Full-width photo with a dark overlay so white text stays readable on any
  photo the client supplies. The section is sized by its content (not 100vh),
  so the headline and buttons are visible without scrolling on phones.
*/
.hero {
  position: relative;
  overflow: hidden;
  background-color: var(--color-primary);
  color: var(--color-on-primary);
}

/* <img> rather than a CSS background: it can be prioritised as the
   largest element on screen (fetchpriority) and has real alt handling */
.hero__image {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* Overlay in the primary colour; strong enough that white text meets
   WCAG AA over bright patches of any photo */
.hero__overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(0, 0, 0, 0.55) 0%, rgba(0, 0, 0, 0.72) 100%);
}

/* Decorative pattern (hero.pattern): fills the section behind the text and
   never catches clicks */
.hero__pattern {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  pointer-events: none;
}

.hero__content {
  position: relative;
  padding-top: clamp(56px, 10vw, 120px);
  padding-bottom: clamp(56px, 10vw, 120px);
  text-align: center;
}

.v-application .hero__title {
  color: var(--color-on-primary);
  font-size: clamp(2rem, 5.5vw, 3.6rem);
  text-transform: uppercase;
  max-width: 920px;
  margin: 0 auto 18px;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.5);
}

.hero__sub {
  max-width: 760px;
  margin: 0 auto 22px;
  font-size: clamp(1.05rem, 2.2vw, 1.3rem);
  line-height: 1.55;
}

/* Credibility points separated by bullets; wraps cleanly on narrow screens.
   theme.decorativeAlt (optional) recolours the bullets; unset, the accent. */
.hero__trust {
  list-style: none;
  padding: 0;
  margin: 0 auto 32px;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px 0;
  font-weight: 600;
}

.hero__trust li:not(:last-child)::after {
  content: '•';
  margin: 0 10px;
  color: var(--color-decor-alt, var(--color-accent));
}

.hero__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
}

@media (max-width: 600px) {
  .hero__actions .btn {
    width: 100%;
  }

  /* Accessibility fix (all sites): on phones the points wrap onto separate
     lines, and a bullet left at the end of a line read as a stray mark.
     One point per line, centred, no bullets. */
  .hero__trust {
    flex-direction: column;
    align-items: center;
    gap: 4px;
  }

  .hero__trust li:not(:last-child)::after {
    content: none;
  }
}

/* ---- Optional hero keys (see TEMPLATE-CHANGES.md) ---- */

.v-application .hero__title--plain {
  text-shadow: none;
}

/* hero.tagline: one decorative line in the accent font */
.hero__tagline {
  font-family: var(--font-accent, var(--font-heading));
  font-size: clamp(1.75rem, 1.25rem + 2vw, 2.5rem);
  line-height: 1.2;
  margin: -6px auto 18px;
}

/* hero.tone: 'light' */
.hero--light {
  background-color: var(--color-background);
  color: var(--color-text);
}

.v-application .hero--light .hero__title {
  color: var(--color-primary);
}

/* The tagline in the link colour, which check-site.ps1 holds to 4.5:1 on the background */
.hero--light .hero__tagline {
  color: var(--color-accent-text);
}

.hero--light .hero__sub {
  color: var(--color-muted);
}

/* hero.art: text and illustration side by side from 768px */
.hero__art {
  display: block;
  pointer-events: none;
  height: auto;
}

.hero__layout--art .hero__art {
  width: 112px;
  margin: 0 auto 12px;
}

.hero__layout--art.hero__layout--art-hidden .hero__art {
  display: none;
}

@media (min-width: 768px) {
  .hero__layout--art {
    display: grid;
    grid-template-columns: minmax(0, 3fr) minmax(220px, 2fr);
    align-items: center;
    gap: 40px;
    text-align: left;
  }

  .hero__layout--art .hero__text {
    order: 1;
  }

  /* Width keeps the whole illustration inside the section at any width, so
     the sticky header can never overlap its top edge */
  .hero__layout--art .hero__art,
  .hero__layout--art.hero__layout--art-hidden .hero__art {
    display: block;
    order: 2;
    width: 100%;
    max-width: 380px;
    margin: 0 auto;
  }

  .hero__layout--art .hero__title,
  .hero__layout--art .hero__tagline,
  .hero__layout--art .hero__sub {
    margin-left: 0;
    margin-right: 0;
  }

  .hero__layout--art .hero__trust,
  .hero__layout--art .hero__actions {
    justify-content: flex-start;
  }
}
</style>

<template>
  <section :class="['hero', { 'hero--light': light }]" aria-labelledby="hero-title">
    <!-- Decorative: the headline says what matters, so the photo has empty alt -->
    <img
      v-if="image"
      class="hero__image"
      :src="image"
      alt=""
      width="1920"
      height="1080"
      fetchpriority="high"
      decoding="async"
    >
    <!-- The overlay only darkens a photo. Without one, the section's primary
         colour shows as-is (it would otherwise turn navy into near-black). -->
    <div v-if="image" class="hero__overlay" aria-hidden="true"></div>
    <img
      v-if="pattern"
      class="hero__pattern"
      :src="pattern"
      alt=""
      aria-hidden="true"
      decoding="async"
    >

    <div
      :class="['container-narrow', 'hero__content', {
        'hero__layout--art': art,
        'hero__layout--art-hidden': art && artOnPhones === 'hidden'
      }]"
    >
      <!-- Optional (hero.art): decorative, so screen readers skip it -->
      <img
        v-if="art"
        class="hero__art"
        :src="art"
        alt=""
        aria-hidden="true"
        width="380"
        height="380"
        decoding="async"
      >
      <div class="hero__text">
        <h1 id="hero-title" :class="['hero__title', { 'hero__title--plain': plainTitle }]">{{ site.hero.h1 }}</h1>
        <p v-if="tagline" class="hero__tagline">{{ tagline }}</p>
        <p class="hero__sub">{{ site.hero.sub }}</p>

        <ul v-if="trust.length" class="hero__trust" :aria-label="trustLabel">
          <li v-for="(item, index) in trust" :key="index">{{ item }}</li>
        </ul>

        <div class="hero__actions">
          <a v-if="primaryCta" class="btn btn--accent btn--lg hero__cta--primary" :href="primaryCta.href">
            <span v-if="primaryCta.icon" :class="['mdi', primaryCta.icon]" aria-hidden="true"></span>
            {{ primaryCta.label }}
          </a>
          <a v-else-if="quoteOn" class="btn btn--accent btn--lg" href="#quote">
            <span class="mdi mdi-clipboard-text-outline" aria-hidden="true"></span>
            Get a Free Quote
          </a>
          <a v-if="secondaryCta" :class="['btn', outlineClass, 'btn--lg', 'hero__cta--secondary']" :href="secondaryCta.href">
            <span v-if="secondaryCta.icon" :class="['mdi', secondaryCta.icon]" aria-hidden="true"></span>
            {{ secondaryCta.label }}
          </a>
          <template v-else>
            <a :class="['btn', outlineClass, 'btn--lg']" :href="site.phoneHref">
              <span class="mdi mdi-phone" aria-hidden="true"></span>
              Call {{ site.phoneDisplay }}
            </a>
            <a v-if="smsHref" :class="['btn', outlineClass, 'btn--lg']" :href="smsHref">
              <span class="mdi mdi-message-text-outline" aria-hidden="true"></span>
              Text Us
            </a>
          </template>
        </div>
      </div>
    </div>
  </section>
</template>
