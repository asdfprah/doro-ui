# validator

Optional rule-based validation with rules written as text, such as `'required|min_length:3'`,
plus your own rules. Components do not depend on it: they only show the error you give to a
[FormField](../components/form-field), so you can use this, another library or plain code.

```sh
npx doro-ui add validator
```

## Usage

```ts
import { validate } from '@/lib/validator'

validate('ana@doro.cl', 'required|email') // { valid: true, errors: [] }
validate('ab', ['required', 'min_length:3'])
// { valid: false, errors: [{ rule: 'min_length', params: ['3'] }] }
```

Rules are separated by `|` or given as an array, and take parameters after `:` separated by
commas: `between_value:1,10`. When the value is empty (`null`, `undefined`, a blank string or an
empty array) only `required` is checked, so optional fields can be left blank.

The result says which rules failed, in the order they were declared, and leaves the messages to
you, in your language.

## Custom rules

A rule receives the value and its parameters and returns whether it passes:

```ts
validate(username, 'required|not_taken', {
  rules: { not_taken: (value) => !takenNames.includes(String(value)) },
})
```

## Example

The field validates on every change and shows the first error after the first blur.

<DemoBlock src="validator/Field">

<<< @/demos/validator/Field.vue

</DemoBlock>

## Rules

| Rule                        | Passes when the value                                             |
| --------------------------- | ----------------------------------------------------------------- |
| `required`                  | is not empty                                                      |
| `nullable`                  | always; documents that the field may be empty                     |
| `email`                     | looks like an email address (`something@domain.tld`)              |
| `alpha`                     | has only letters, in any language                                 |
| `alpha_dash`                | has only letters, `-` and `_`                                     |
| `alpha_numeric`             | has only letters and digits                                       |
| `min_length:n`              | has at least `n` characters, or items for arrays                  |
| `max_length:n`              | has at most `n` characters, or items for arrays                   |
| `is_number`                 | is a number or a numeric string                                   |
| `integer`                   | is a whole number or a string with one                            |
| `min_value:n`               | is a number greater than or equal to `n`                          |
| `max_value:n`               | is a number less than or equal to `n`                             |
| `between_value:min,max`     | is a number between `min` and `max`, both included                |
| `is_boolean`                | is `true`, `false`, `1`, `0`, `'1'`, `'0'`, `'true'` or `'false'` |
| `different:text`            | is not `text`                                                     |
| `is_date`                   | is a valid date: a `Date`, a timestamp or a date string           |
| `after_date:date`           | is a date after `date`                                            |
| `after_or_equal_date:date`  | is a date on or after `date`                                      |
| `before_date:date`          | is a date before `date`                                           |
| `before_or_equal_date:date` | is a date on or before `date`                                     |
| `date_equals:date`          | is the same instant as `date`                                     |

`validate` throws when a rule does not exist or is missing parameters, so typos surface during
development.

## API

| Export                               | Description                                                                                |
| ------------------------------------ | ------------------------------------------------------------------------------------------ |
| `validate(value, ruleset, options?)` | Returns `{ valid, errors }`; each error is `{ rule, params }`. `options.rules` adds rules. |
| `rules`                              | The built-in rules, by name.                                                               |
| `isEmpty(value)`                     | Whether a value counts as empty for `required`.                                            |
| `ValidationRule`                     | Type of a rule: `(value: unknown, params: string[]) => boolean`.                           |
