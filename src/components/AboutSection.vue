<script>
import SITE from '@site-config'
import { paragraphs, asset, isFilled } from '@/utils/site'

export default {
  name: 'AboutSection',

  props: {
    site: { type: Object, default: () => SITE }
  },

  computed: {
    textParagraphs () {
      return paragraphs(this.site.about.text)
    },
    photo () {
      return asset(this.site.about.photo)
    },
    badges () {
      return this.site.about.badges || []
    },
    // Optional about.photoAlt: the template assumes the photo shows the
    // owner; a site using another image (a mascot, a logo) must say what it
    // really is. Missing: "<owner>, owner of <business>", as before.
    photoAlt () {
      const alt = this.site.about.photoAlt
      return typeof alt === 'string' && alt.trim()
        ? alt.trim()
        : `${this.site.ownerName}, owner of ${this.site.businessName}`
    },
    // "Meet Luke" reads warmer than the full name; fall back to "Meet the
    // Owner" while the name is unfinished
    // Optional about.photoStyle: 'mascot' for an illustration rather than a
    // portrait: shown smaller (at most 220px wide) and, on phones, after the
    // text, so the person's own words come first. Missing: the 4:5 photo
    // frame before the text, as before.
    mascot () {
      return this.site.about.photoStyle === 'mascot'
    },
    // Optional about.signoff: one closing line from the owner after the
    // text, in the body font. Missing or unfinished: no line, as before.
    signoff () {
      const line = this.site.about.signoff
      return isFilled(line) ? line : ''
    },
    heading () {
      const first = isFilled(this.site.ownerName) ? this.site.ownerName.split(' ')[0] : ''
      return first ? `Meet ${first}` : 'Meet the Owner'
    }
  }
}
</script>

<style scoped>
.about {
  display: grid;
  gap: 32px;
  align-items: center;
  grid-template-columns: 1fr;
}

@media (min-width: 768px) {
  .about {
    grid-template-columns: minmax(240px, 2fr) 3fr;
  }
}

/* Fixed 4:5 frame with explicit size attributes so nothing jumps while the
   photo loads (layout shift) */
.about__photo {
  width: 100%;
  max-width: 420px;
  margin: 0 auto;
  aspect-ratio: 4 / 5;
  object-fit: cover;
  border-radius: var(--radius);
  box-shadow: var(--shadow-card);
  display: block;
  height: auto;
}

.about__text p {
  font-size: 1.125rem;
  margin: 0 0 16px;
}

/* about.signoff: the owner's closing line, set apart from the paragraphs */
.about__signoff {
  margin: 20px 0 0;
  font-weight: 600;
  color: var(--color-text);
}

.badges {
  list-style: none;
  padding: 0;
  margin: 24px 0 0;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border-radius: 8px;
  background-color: var(--color-primary);
  color: var(--color-on-primary);
  font-weight: 700;
}

/* theme.decorative (optional) recolours the tick; unset, the accent */
.badge .mdi {
  color: var(--color-decor, var(--color-accent));
  font-size: 1.25rem;
}

/* about.photoStyle: 'mascot' */
.about--mascot .about__photo {
  max-width: 220px;
  aspect-ratio: auto;
  object-fit: contain;
}

@media (max-width: 767px) {
  .about--mascot .about__photo {
    order: 2;
    max-width: 160px;
  }
}

@media (min-width: 768px) {
  .about--mascot {
    grid-template-columns: 240px 1fr;
  }
}
</style>

<template>
  <section id="about" class="section section--surface" aria-labelledby="about-title">
    <div class="container-narrow">
      <h2 id="about-title" class="section-title">{{ heading }}</h2>
      <p v-if="site.yearsExperience" class="section-lead">
        {{ site.yearsExperience }} years of experience
      </p>

      <div :class="['about', { 'about--mascot': mascot }]">
        <img
          v-if="photo"
          class="about__photo"
          :src="photo"
          :alt="photoAlt"
          width="800"
          height="1000"
          loading="lazy"
          decoding="async"
        >
        <div class="about__text">
          <p v-for="(paragraph, index) in textParagraphs" :key="index">{{ paragraph }}</p>
          <p v-if="signoff" class="about__signoff">{{ signoff }}</p>

          <ul v-if="badges.length" class="badges">
            <li v-for="(badge, index) in badges" :key="index" class="badge">
              <span class="mdi mdi-check-circle" aria-hidden="true"></span>
              {{ badge }}
            </li>
          </ul>
        </div>
      </div>
    </div>
  </section>
</template>
