import components from './components/index.js'
import debounce from './utils/Debounce.js'
import throttle from './utils/Throttle.js'
import { injectApi, alert, confirm } from './api.js'

import './sass/main.scss'

const plugin = {
  install (Vue) {
    injectApi()
    for (const prop in components) {
      const component = components[prop]
      Vue.component(component.name, component)
    }
    Vue.config.globalProperties.$doro = {debounce,throttle,alert,confirm}
  }
}

export default plugin