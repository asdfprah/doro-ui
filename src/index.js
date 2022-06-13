import components from './components/index.js'
import debounce from './utils/Debounce.js'
import throttle from './utils/Throttle.js'

import './sass/main.scss'

const plugin = {
  install (Vue) {
    for (const prop in components) {
      const component = components[prop]
      Vue.component(component.name, component)
    }
    Vue.config.globalProperties.$debounce = debounce
    Vue.config.globalProperties.$throttle = throttle
  }
}

export default plugin