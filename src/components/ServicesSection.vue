<script>
import SITE from '@site-config'
import { whyChooseUs, isFilled, uiText } from '@/utils/site'

export default {
  name: 'ServicesSection',

  props: {
    site: { type: Object, default: () => SITE },
    // App.vue passes false when layout.sectionOrder gives the "why choose"
    // points a section of their own (WhyChooseSection); default: shown here
    showWhy: { type: Boolean, default: true }
  },

  computed: {
    groups () {
      return this.site.serviceGroups || []
    },
    // Fixed wording, overridable through ui.text 'services.lead' and
    // 'why.title' (see uiText). Unset: the template's wording.
    lead () {
      return uiText(this.site, 'services.lead', 'What {business} can help you with')
    },
    whyTitle () {
      return uiText(this.site, 'why.title', 'Why Choose {business}')
    },
    // Optional services.hideSingleGroupTitle: with exactly one group its
    // <h3> only repeats the section title, so it can be left out. The
    // service names then move up from <h4> to <h3>, so the heading outline
    // never skips a level. Missing, false, or two or more groups: every
    // group keeps its title, as before.
    groupTitleShown () {
      return !((this.site.services || {}).hideSingleGroupTitle === true && this.groups.length === 1)
    },
    serviceNameTag () {
      return this.groupTitleShown ? 'h4' : 'h3'
    },
    // Hidden when empty or still unfinished, so a half-written note never shows
    footnote () {
      return isFilled(this.site.servicesFootnote) ? this.site.servicesFootnote : ''
    },
    // Optional servicesFootnoteLink { text, href }: that exact phrase of the
    // footnote becomes a link (e.g. to the quote form). Missing, unfinished,
    // or the phrase not in the footnote: plain text, as before.
    footnoteParts () {
      const link = this.site.servicesFootnoteLink
      const note = this.footnote
      if (!note || !link || !isFilled(link.text) || !isFilled(link.href)) return null
      const at = note.indexOf(link.text)
      if (at < 0) return null
      return { before: note.slice(0, at), text: link.text, href: link.href, after: note.slice(at + link.text.length) }
    },
    // The licensing point is only added when the config flags allow it
    reasons () {
      return whyChooseUs(this.site)
    },
    // Optional services.maxColumns: never more than this many cards in a
    // row, and cards may shrink (to no less than 240px) so that many fit on
    // a wide screen. Missing, or not a whole number of 1 or more: the
    // template's grid, unchanged.
    maxColumns () {
      const n = (this.site.services || {}).maxColumns
      return Number.isInteger(n) && n >= 1 ? n : 0
    },
    gridStyle () {
      const base = 'list-style: none; padding: 0; margin: 0;'
      if (!this.maxColumns) return `--min: 280px; ${base}`
      // 20px is the .grid gap; 100% resolves against the grid's own width
      const n = this.maxColumns
      return `--min: max(240px, calc((100% - ${n - 1} * 20px) / ${n})); ${base}`
    }
  }
}
</script>

<style scoped>
.group + .group {
  margin-top: 40px;
}

.group__title {
  font-size: 1.5rem;
  text-transform: uppercase;
  margin: 0 0 16px;
}

.service {
  display: flex;
  gap: 16px;
  padding: 20px;
}

.service__icon {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background-color: var(--color-primary);
  color: var(--color-on-primary);
  font-size: 1.6rem;
}

.service__name {
  font-family: var(--font-body);
  font-size: 1.125rem;
  font-weight: 700;
  color: var(--color-text);
  margin: 0 0 4px;
}

.service__description {
  margin: 0;
  color: var(--color-muted);
}

/* Footnote callout: left accent bar marks it as an aside */
.footnote {
  margin: 32px auto 0;
  max-width: 760px;
  padding: 16px 20px;
  border-left: 4px solid var(--color-accent);
  background-color: var(--color-surface);
  border-radius: 0 var(--radius) var(--radius) 0;
  font-size: 1.0625rem;
  font-weight: 600;
}

/* servicesFootnoteLink: an ordinary underlined text link in accentText */
.footnote__link {
  color: var(--color-accent-text);
  text-decoration: underline;
  text-underline-offset: 3px;
}

.why {
  margin-top: 56px;
}

.why__title {
  text-align: center;
  font-size: 1.75rem;
  text-transform: uppercase;
  margin: 0 0 24px;
}

.reason {
  text-align: center;
  padding: 8px 12px;
}

.reason .mdi {
  font-size: 2.4rem;
  color: var(--color-accent-text);
}

.reason__title {
  font-family: var(--font-body);
  font-size: 1.125rem;
  font-weight: 700;
  color: var(--color-text);
  margin: 6px 0 4px;
}

.reason__text {
  margin: 0;
  color: var(--color-muted);
}
</style>

<template>
  <section id="services" class="section" aria-labelledby="services-title">
    <div class="container-narrow">
      <h2 id="services-title" class="section-title">Services</h2>
      <p class="section-lead">{{ lead }}</p>

      <div v-for="(group, groupIndex) in groups" :key="groupIndex" class="group">
        <h3 v-if="groupTitleShown" class="group__title">{{ group.title }}</h3>
        <ul class="grid" :style="gridStyle">
          <li v-for="(item, index) in group.items" :key="index" class="card service">
            <span :class="['service__icon', 'mdi', item.icon]" aria-hidden="true"></span>
            <div>
              <component :is="serviceNameTag" class="service__name">{{ item.name }}</component>
              <p class="service__description">{{ item.description }}</p>
            </div>
          </li>
        </ul>
      </div>

      <p v-if="footnoteParts" class="footnote">{{ footnoteParts.before }}<a class="footnote__link" :href="footnoteParts.href">{{ footnoteParts.text }}</a>{{ footnoteParts.after }}</p>
      <p v-else-if="footnote" class="footnote">{{ footnote }}</p>

      <div v-if="showWhy && reasons.length" class="why">
        <h3 class="why__title">{{ whyTitle }}</h3>
        <ul class="grid" style="--min: 220px; list-style: none; padding: 0; margin: 0;">
          <li v-for="(reason, index) in reasons" :key="index" class="reason">
            <span :class="['mdi', reason.icon]" aria-hidden="true"></span>
            <h4 class="reason__title">{{ reason.title }}</h4>
            <p class="reason__text">{{ reason.description }}</p>
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>
