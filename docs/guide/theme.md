# Theme

The theme is a single CSS file copied into your project by `init`. It declares the colors as CSS
variables and maps them to Tailwind utilities such as `bg-primary`, `text-muted-foreground` or
`border-input`. Change the variables and every component follows.

Try your colors live in the [theme editor](./theme-editor).

## Colors

| Variable                         | Used for                                                      | Default             |
| -------------------------------- | ------------------------------------------------------------- | ------------------- |
| `--primary`                      | Main actions, selection, focus ring                           | Tailwind blue 600   |
| `--secondary`                    | Secondary actions                                             | Tailwind cyan 500   |
| `--accent`                       | Highlights                                                    | Tailwind violet 600 |
| `--danger`                       | Destructive actions and errors                                | Tailwind red 600    |
| `--success`                      | Confirmations                                                 | Tailwind green 700  |
| `--background` / `--foreground`  | Page surface and text                                         | White / slate 900   |
| `--muted` / `--muted-foreground` | Subtle surfaces and secondary text                            | Slate 100 / 600     |
| `--border`                       | Dividers and container borders                                | Slate 200           |
| `--input`                        | Borders of form controls; needs 3:1 contrast with the surface | Slate 500           |
| `--focus`                        | Focus ring                                                    | `--primary`         |
| `--overlay`                      | Backdrop of modals and sheets                                 | Black at 40%        |

```css
:root {
  --primary: var(--color-indigo-600);
  --accent: #db2777;
}
```

Any CSS color works: a Tailwind color variable, hexadecimal or `oklch()`.

## Scales

`primary`, `secondary` and `accent` have a 50–950 scale (`bg-primary-100`, `text-accent-700`, …)
computed from their one color with relative `oklch()` colors. To fine-tune it, define some or all
steps yourself; the steps you leave out are still computed:

```css
:root {
  --primary: var(--color-blue-600);
  --primary-200: var(--color-blue-200);
}
```

`danger` and `success` use explicit Tailwind scales (`--danger-50` … `--danger-950`), because a
computed red or green is rarely the one you want. Replace them the same way.

Text on each color (`--primary-foreground`, …) is chosen automatically, white or black depending on
how light the color is, and can also be set.

## Dark mode

The theme redefines the surface colors for dark mode. `init` asks how it is enabled and writes
the choice to `doro.json`:

| Mode    | Dark when                                                                               |
| ------- | --------------------------------------------------------------------------------------- |
| `both`  | The system prefers dark and `<html>` does not have `.light`, or an ancestor has `.dark` |
| `class` | An ancestor, usually `<html>`, has the `.dark` class                                    |
| `media` | The system prefers dark                                                                 |

The `dark:` variant of Tailwind follows the same rule. To set dark colors of your own, add them
to the `.dark` block of the theme (or to the media query in `media` mode).

## Checking contrast

```sh
npx doro-ui theme check
```

`theme check` resolves every text color of the theme against its background, in light and dark
mode, and fails when one is below the 4.5:1 ratio of WCAG AA. It reads your copy of the theme and
the palette of the Tailwind version you have installed, so run it after changing colors.
