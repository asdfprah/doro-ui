import { mount, type VueWrapper } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Pagination from './Pagination.vue'

/**
 * Mounts a pagination keeping `page` in sync like `v-model:page`.
 * @param {Record<string, unknown>} props Props, including the initial `page`.
 * @returns {VueWrapper} Mounted pagination.
 */
function mountPagination(props: Record<string, unknown>) {
  const wrapper: VueWrapper = mount(Pagination, {
    props: {
      /**
       * Applies the new page, as `v-model:page` would.
       * @param {number} value New page.
       * @returns {Promise<void>} Resolves when the prop is updated.
       */
      'onUpdate:page': (value: number) => wrapper.setProps({ page: value }),
      ...props,
    },
  })
  return wrapper
}

/**
 * Texts of the visible page controls and ellipses, in order.
 * @param {VueWrapper} wrapper Mounted pagination.
 * @returns {string[]} Texts.
 */
function pages(wrapper: VueWrapper): string[] {
  return wrapper.findAll('[class*="@md:flex"] > *').map((element) => element.text())
}

/**
 * Finds a control by its accessible name.
 * @param {VueWrapper} wrapper Mounted pagination.
 * @param {string} label Accessible name.
 * @returns {import('@vue/test-utils').DOMWrapper<Element>} Control.
 */
function control(wrapper: VueWrapper, label: string) {
  return wrapper.get(`[aria-label="${label}"]`)
}

describe('Pagination', () => {
  it('is a labelled navigation with the current page marked', () => {
    const wrapper = mountPagination({ page: 7, total: 200 })
    expect(wrapper.element.tagName).toBe('NAV')
    expect(wrapper.attributes('aria-label')).toBe('Pagination')
    expect(pages(wrapper)).toEqual(['1', '…', '6', '7', '8', '…', '20'])
    expect(wrapper.get('[aria-current="page"]').text()).toBe('7')
    expect(wrapper.findAll('[aria-hidden="true"]').filter((el) => el.text() === '…')).toHaveLength(
      2,
    )
  })

  it('moves to a page, and the highlight moves with it', async () => {
    const wrapper = mountPagination({ page: 1, pageCount: 5 })
    await control(wrapper, 'Page 3').trigger('click')
    expect(wrapper.emitted('update:page')).toEqual([[3]])
    const current = wrapper.get('[aria-current="page"]')
    expect(current.text()).toBe('3')
    expect(current.classes()).toContain('bg-(--btn)')
    expect(control(wrapper, 'Page 1').attributes('aria-current')).toBeUndefined()
  })

  it('moves with the previous, next, first and last buttons, disabled at the ends', async () => {
    const wrapper = mountPagination({ page: 1, pageCount: 10 })
    expect(control(wrapper, 'Previous page').attributes('disabled')).toBeDefined()
    expect(control(wrapper, 'First page').attributes('disabled')).toBeDefined()
    await control(wrapper, 'Next page').trigger('click')
    await control(wrapper, 'Last page').trigger('click')
    await control(wrapper, 'Previous page').trigger('click')
    await control(wrapper, 'First page').trigger('click')
    expect(wrapper.emitted('update:page')).toEqual([[2], [10], [9], [1]])
    await wrapper.setProps({ page: 10 })
    expect(control(wrapper, 'Next page').attributes('disabled')).toBeDefined()
  })

  it('hides the edge and arrow buttons when asked', () => {
    const wrapper = mountPagination({ page: 1, pageCount: 3, showEdges: false, showArrows: false })
    expect(wrapper.find('[aria-label="First page"]').exists()).toBe(false)
    expect(wrapper.find('[aria-label="Next page"]').exists()).toBe(false)
  })

  it('shows a compact view for narrow containers', () => {
    const wrapper = mountPagination({ page: 3, pageCount: 20 })
    expect(wrapper.classes()).toContain('@container')
    expect(wrapper.find('[class*="@md:hidden"]').text()).toBe('Page 3 of 20')
  })

  it('renders links that update the page on plain clicks and keep modified clicks', async () => {
    const wrapper = mountPagination({
      page: 2,
      pageCount: 5,
      getHref: (page: number) => `/facturas?pagina=${page}`,
    })
    const third = control(wrapper, 'Page 3')
    expect(third.element.tagName).toBe('A')
    expect(third.attributes('href')).toBe('/facturas?pagina=3')

    const plain = new MouseEvent('click', { bubbles: true, cancelable: true, button: 0 })
    third.element.dispatchEvent(plain)
    expect(plain.defaultPrevented).toBe(true)
    expect(wrapper.emitted('update:page')).toEqual([[3]])

    const modified = new MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true })
    control(wrapper, 'Page 5').element.dispatchEvent(modified)
    expect(modified.defaultPrevented).toBe(false)
    expect(wrapper.emitted('update:page')).toHaveLength(1)
  })

  it('renders disabled ends as buttons without a link', async () => {
    const wrapper = mountPagination({
      page: 1,
      pageCount: 5,
      getHref: (page: number) => `?p=${page}`,
    })
    expect(control(wrapper, 'Previous page').element.tagName).toBe('BUTTON')
    expect(control(wrapper, 'Next page').attributes('href')).toBe('?p=2')
  })

  it('disables every control and renders nothing without pages', () => {
    const disabled = mountPagination({ page: 2, pageCount: 3, disabled: true })
    expect(
      disabled.findAll('button').every((button) => button.attributes('disabled') !== undefined),
    ).toBe(true)
    expect(mountPagination({ page: 1, total: 0 }).find('nav').exists()).toBe(false)
  })

  it('uses custom labels', () => {
    const wrapper = mountPagination({
      page: 2,
      pageCount: 4,
      label: 'Paginación',
      pageLabel: (page: number) => `Página ${page}`,
      compactLabel: (page: number, count: number) => `${page} de ${count}`,
    })
    expect(wrapper.attributes('aria-label')).toBe('Paginación')
    expect(wrapper.find('[aria-label="Página 4"]').exists()).toBe(true)
    expect(wrapper.find('[class*="@md:hidden"]').text()).toBe('2 de 4')
  })
})
