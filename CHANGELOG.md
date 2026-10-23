# Changelog

## 2.0.0-beta.0

Complete rewrite. doro-ui is now a collection of components copied into your project by a CLI
instead of a runtime library.

### Added

- `doro-ui` CLI with `init`, `add`, `list`, `diff` and `theme check`.
- Theme on Tailwind CSS 4 with semantic tokens, scales computed from one base color, light and
  dark modes (`class`, `media` or both) and WCAG AA contrast checks.
- Components: Button, ButtonGroup, Spinner, Chip, FormField, Checkbox, CheckboxGroup, Switch,
  RadioGroup, Input with masks, Textarea with autosize, Typography, Modal, SideSheet,
  BottomSheet, Popover, DropdownMenu (also as a context menu), Select, MultiSelect, Pagination,
  Link, Table and the `alert`, `confirm` and `prompt` dialogs.
- Compound components use dot notation: `Modal.Header`, `SideSheet.Body`, `BottomSheet.Footer`,
  `DropdownMenu.Item`, `RadioGroup.Item`, `CheckboxGroup.Item` and `Table.Row`.
- Optional utilities: `validator`, `mask`, `timing` (debounce and throttle) and the composables
  behind the components.
- Documentation site with live examples, API tables generated from the components' types and an
  interactive theme editor with contrast checks.
- Components render on the server (SSR) without touching the DOM.

### Changed

- Vue 3.5 with `<script setup>` and TypeScript; Tailwind CSS 4 instead of the custom Sass.
- Components have no `doro-` prefix and are not registered globally.
- Accessibility follows the WAI-ARIA patterns for each component, with keyboard support.

### Removed

- The Vue plugin, `$doro`, the Sass utility classes and the 1.x components.
