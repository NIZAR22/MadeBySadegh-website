<script>
import SITE from '@site-config'
import { whyChooseUs, uiText } from '@/utils/site'

/**
 * The "why choose" points as a section of their own. Only used when
 * layout.sectionOrder lists 'why' (see App.vue); otherwise the same points
 * render inside ServicesSection, exactly as in the template.
 *
 * As its own section the title is an <h2> and each point an <h3>, so the
 * heading outline stays in order (inside Services they are h3 / h4).
 */
export default {
  name: 'WhyChooseSection',

  props: {
    site: { type: Object, default: () => SITE }
  },

  computed: {
    // The licensing point is only added when the config flags allow it
    reasons () {
      return whyChooseUs(this.site)
    },
    // ui.text 'why.title' (shared with the in-Services version). Unset:
    // the template's "Why Choose <business>"
    title () {
      return uiText(this.site, 'why.title', 'Why Choose {business}')
    }
  }
}
</script>

<style scoped>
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
  margin: 0 auto;
  max-width: 60ch;
  color: var(--color-muted);
}
</style>

<template>
  <section id="why" class="section" aria-labelledby="why-title">
    <div class="container-narrow">
      <h2 id="why-title" class="section-title">{{ title }}</h2>
      <ul class="grid" style="--min: 220px; list-style: none; padding: 0; margin: 0;">
        <li v-for="(reason, index) in reasons" :key="index" class="reason">
          <span :class="['mdi', reason.icon]" aria-hidden="true"></span>
          <h3 class="reason__title">{{ reason.title }}</h3>
          <p class="reason__text">{{ reason.description }}</p>
        </li>
      </ul>
    </div>
  </section>
</template>
