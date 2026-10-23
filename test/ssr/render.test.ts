import { describe, expect, it } from 'vitest'
import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'
import ComponentUsage from '../fixtures/ComponentUsage.vue'

describe('server rendering', () => {
  it('renders every component without a DOM and without errors', async () => {
    expect(typeof document).toBe('undefined')
    const errors: unknown[] = []
    const app = createSSRApp(ComponentUsage)
    app.config.errorHandler = (error) => {
      errors.push(error)
    }
    const html = await renderToString(app)
    await new Promise((resolve) => setTimeout(resolve))
    expect(errors).toEqual([])
    expect(html).toContain('Guardar')
    expect(html).toContain('Elige un país')
  })
})
