import type { HTMLAttributes, LabelHTMLAttributes } from 'vue'

export type TitleLevel = 1 | 2 | 3 | 4 | 5 | 6

export type TitleSize = 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl'

export type TextSize = 'xs' | 'sm' | 'md' | 'lg'

export type TextTone = 'default' | 'muted'

/**
 * Props of the Title component. Native attributes are passed to the heading element.
 * @property {TitleLevel} [level] Heading level, which renders `h1` to `h6`; `2` by default.
 * @property {TitleSize} [size] Visual size; by default it follows the level, from `3xl` for `h1` to `sm` for `h6`.
 * @property {HTMLAttributes['class']} [class] Extra classes; they win over conflicting default classes.
 */
export interface TitleProps extends /* @vue-ignore */ HTMLAttributes {
  level?: TitleLevel
  size?: TitleSize
  class?: HTMLAttributes['class']
}

/**
 * Props of the Subtitle component. Native attributes are passed to the paragraph.
 * @property {TextSize} [size] Text size; `md` by default.
 * @property {HTMLAttributes['class']} [class] Extra classes; they win over conflicting default classes.
 */
export interface SubtitleProps extends /* @vue-ignore */ HTMLAttributes {
  size?: TextSize
  class?: HTMLAttributes['class']
}

/**
 * Props of the Text component. Native attributes are passed to the rendered element.
 * @property {'p' | 'span' | 'div'} [as] Element to render; `p` by default.
 * @property {TextSize} [size] Text size; `md` by default.
 * @property {TextTone} [tone] Text color; `default` by default, `muted` for secondary text.
 * @property {HTMLAttributes['class']} [class] Extra classes; they win over conflicting default classes.
 */
export interface TextProps extends /* @vue-ignore */ HTMLAttributes {
  as?: 'p' | 'span' | 'div'
  size?: TextSize
  tone?: TextTone
  class?: HTMLAttributes['class']
}

/**
 * Props of the Label component. Native label attributes such as `for` are passed to the label.
 * @property {boolean} [required] Shows a required indicator that screen readers ignore.
 * @property {'sm' | 'md'} [size] Text size; `sm` by default.
 * @property {HTMLAttributes['class']} [class] Extra classes; they win over conflicting default classes.
 */
export interface LabelProps extends /* @vue-ignore */ LabelHTMLAttributes {
  required?: boolean
  size?: 'sm' | 'md'
  class?: HTMLAttributes['class']
}

/**
 * Slots of the typography components.
 * @property {() => unknown} [default] Text content.
 */
export interface TypographySlots {
  default?: () => unknown
}
