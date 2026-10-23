# CLI

```sh
npx doro-ui <command> [items...] [options]
```

## Commands

| Command                   | What it does                                                                                           |
| ------------------------- | ------------------------------------------------------------------------------------------------------ |
| `doro-ui init`            | Creates `doro.json` and adds the base items (`cn` and `theme`)                                         |
| `doro-ui add [items...]`  | Copies items and the items they depend on, and installs their packages. Without names it lets you pick |
| `doro-ui list`            | Lists the available items and marks the ones in your project                                           |
| `doro-ui diff [items...]` | Shows how your copies differ from doro-ui; exits with 1 when they do                                   |
| `doro-ui theme check`     | Checks that every text color of your theme reaches WCAG AA contrast in light and dark mode             |

## Options

| Option               |                                                                                                        |
| -------------------- | ------------------------------------------------------------------------------------------------------ |
| `--cwd <dir>`        | Project root; the current directory by default                                                         |
| `-y, --yes`          | Use the default answers in `init`                                                                      |
| `--dark-mode <mode>` | Dark mode in `init`: `both` (system preference, overridable with `.dark`/`.light`), `class` or `media` |
| `-o, --overwrite`    | Replace files that differ from doro-ui                                                                 |
| `--with-tests`       | Also copy each item's tests                                                                            |
| `--no-install`       | Print the install command instead of running it                                                        |
| `-h, --help`         | Show the help                                                                                          |
| `-v, --version`      | Show the version                                                                                       |

Copied files are never overwritten unless you pass `--overwrite`; use `diff` to review upstream
changes first.

## doro.json

`init` writes the answers to `doro.json` at the project root. With the default answers it looks
like this:

```json
{
  "paths": {
    "components": "src/components/ui",
    "composables": "src/composables",
    "lib": "src/lib"
  },
  "aliases": {
    "components": "@/components/ui",
    "composables": "@/composables",
    "lib": "@/lib"
  },
  "css": "src/assets/doro-theme.css",
  "darkMode": "both"
}
```

| Field      | Meaning                                                                                      |
| ---------- | -------------------------------------------------------------------------------------------- |
| `paths`    | Folders where each kind of item is copied                                                    |
| `aliases`  | Import paths of those folders; the imports of copied files are rewritten to use them         |
| `css`      | Where the theme is copied                                                                    |
| `darkMode` | How dark mode is enabled; see [Theme](./theme#dark-mode). Changing it needs a new theme copy |

The folders must be inside the source folder the alias points to, so that every copied file
can be imported with the alias.

## Items

Every component, composable and utility is an item. Items list the items they need, so adding
`select` also adds `popover`, `chip`, `spinner`, `use-form-field` and the rest of what it uses
when they are missing.
`npx doro-ui list` shows every item with its description and marks the ones you already have.

## Tests

Every component comes with tests written with Vitest and Vue Test Utils. Pass `--with-tests` to
copy them next to the component; the CLI also installs `vitest` and `@vue/test-utils` as dev
dependencies when they are missing. Tests need a DOM environment such as `happy-dom` or `jsdom`.
