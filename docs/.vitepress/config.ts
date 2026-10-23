import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, postcssIsolateStyles, type DefaultTheme } from 'vitepress'

/**
 * Resolves a path relative to the repository root.
 * @param {string} path Path from the repository root.
 * @returns {string} Absolute path.
 */
const fromRoot = (path: string): string => fileURLToPath(new URL(`../../${path}`, import.meta.url))

const components: DefaultTheme.SidebarItem[] = [
  { text: 'Button', link: '/components/button' },
  { text: 'ButtonGroup', link: '/components/button-group' },
  { text: 'Link', link: '/components/link' },
  { text: 'Spinner', link: '/components/spinner' },
  { text: 'Chip', link: '/components/chip' },
  { text: 'Typography', link: '/components/typography' },
  { text: 'Table', link: '/components/table' },
  { text: 'Pagination', link: '/components/pagination' },
]

const formComponents: DefaultTheme.SidebarItem[] = [
  { text: 'FormField', link: '/components/form-field' },
  { text: 'Input', link: '/components/input' },
  { text: 'Textarea', link: '/components/textarea' },
  { text: 'Checkbox', link: '/components/checkbox' },
  { text: 'CheckboxGroup', link: '/components/checkbox-group' },
  { text: 'RadioGroup', link: '/components/radio-group' },
  { text: 'Switch', link: '/components/switch' },
  { text: 'Select', link: '/components/select' },
]

const overlayComponents: DefaultTheme.SidebarItem[] = [
  { text: 'Modal', link: '/components/modal' },
  { text: 'SideSheet', link: '/components/side-sheet' },
  { text: 'BottomSheet', link: '/components/bottom-sheet' },
  { text: 'Confirm', link: '/components/confirm' },
  { text: 'Popover', link: '/components/popover' },
  { text: 'DropdownMenu', link: '/components/dropdown-menu' },
]

const utilities: DefaultTheme.SidebarItem[] = [
  { text: 'cn', link: '/utilities/cn' },
  { text: 'validator', link: '/utilities/validator' },
  { text: 'mask', link: '/utilities/mask' },
  { text: 'timing', link: '/utilities/timing' },
  { text: 'Composables', link: '/utilities/composables' },
]

export default defineConfig({
  title: 'doro-ui',
  description: 'Personal collection of Vue 3 components copied into each project',
  base: '/doro-ui/',
  cleanUrls: true,
  themeConfig: {
    sidebar: [
      {
        text: 'Guide',
        items: [
          { text: 'Getting started', link: '/' },
          { text: 'CLI', link: '/guide/cli' },
          { text: 'Theme', link: '/guide/theme' },
          { text: 'Theme editor', link: '/guide/theme-editor' },
          { text: 'Conventions', link: '/guide/conventions' },
        ],
      },
      { text: 'General', items: components },
      { text: 'Forms', items: formComponents },
      { text: 'Overlays', items: overlayComponents },
      { text: 'Utilities', items: utilities },
    ],
    socialLinks: [{ icon: 'github', link: 'https://github.com/asdfprah/doro-ui' }],
    search: { provider: 'local' },
    outline: { level: [2, 3] },
  },
  vite: {
    plugins: [tailwindcss()],
    css: { postcss: { plugins: [postcssIsolateStyles({ includeFiles: [/vp-doc\.css/] })] } },
    resolve: {
      alias: [
        { find: /^@doro\//, replacement: `${fromRoot('registry')}/` },
        { find: /^@\/components\/ui\//, replacement: `${fromRoot('registry/components')}/` },
        { find: /^@\/composables\//, replacement: `${fromRoot('registry/composables')}/` },
        { find: /^@\/lib\//, replacement: `${fromRoot('registry/lib')}/` },
      ],
    },
  },
})
