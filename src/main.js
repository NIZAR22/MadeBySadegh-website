import Vue from 'vue'
import App from './App.vue'
import vuetify from './plugins/vuetify'
import './styles/theme.css'
// Optional looks switched on per site (theme.buttonStyle, cardStyle, ...);
// every rule is scoped to its switch, so sites without them are unchanged
import './styles/style-options.css'

Vue.config.productionTip = false

new Vue({
  vuetify,
  render: h => h(App)
}).$mount('#app')
