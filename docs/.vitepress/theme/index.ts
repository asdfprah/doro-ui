import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import ApiTable from './components/ApiTable.vue'
import DemoBlock from './components/DemoBlock.vue'
import './style.css'

export default {
  extends: DefaultTheme,
  /**
   * Registers the components used by the Markdown pages.
   * @param {Parameters<NonNullable<Theme['enhanceApp']>>[0]} context App context.
   * @returns {void}
   */
  enhanceApp({ app }: Parameters<NonNullable<Theme['enhanceApp']>>[0]): void {
    app.component('ApiTable', ApiTable)
    app.component('DemoBlock', DemoBlock)
  },
} satisfies Theme
