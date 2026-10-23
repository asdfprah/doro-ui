<script setup lang="ts">
/**
 * Interactive editor of the doro-ui theme. It applies the edited colors to the page, checks their
 * contrast with the same rules as `doro-ui theme check` and writes the CSS to paste into the
 * project's theme.
 */
import { computed, onBeforeUnmount, reactive, ref, watch } from 'vue'
import paletteCss from 'tailwindcss/theme.css?raw'
import themeCss from '../../../../registry/theme.css?raw'
import { extractThemeVariables } from '../../../../cli/src/theme/stylesheet.ts'
import { Button } from '@/components/ui/Button'
import { Checkbox } from '@/components/ui/Checkbox'
import { Chip } from '@/components/ui/Chip'
import { FormField } from '@/components/ui/FormField'
import { Input } from '@/components/ui/Input'
import { Link } from '@/components/ui/Link'
import { Switch } from '@/components/ui/Switch'
import {
  evaluateTheme,
  hexOf,
  overridesCss,
  paletteHues,
  readDraft,
  ROLE_TOKENS,
  STATUS_TOKENS,
  SURFACE_TOKENS,
  themeVariables,
  type Mode,
} from '../theme-editor.ts'

const palette = extractThemeVariables(paletteCss).theme
const hues = paletteHues(palette)
const colorNames = [...palette.keys()]
  .filter((name) => /^--color-[a-z]+-\d+$/.test(name))
  .map((name) => `var(${name})`)
const defaults = readDraft(themeCss)
const draft = reactive(structuredClone(defaults))
const surfaceMode = ref<Mode>('light')
const scale = [
  'bg-primary-50',
  'bg-primary-100',
  'bg-primary-200',
  'bg-primary-300',
  'bg-primary-400',
  'bg-primary-500',
  'bg-primary-600',
  'bg-primary-700',
  'bg-primary-800',
  'bg-primary-900',
  'bg-primary-950',
]
const copied = ref(false)

const overrides = computed(() => overridesCss(draft, defaults))
const fullCss = computed(() => `${themeCss}\n${overrides.value}`)
const variables = computed(() => themeVariables(fullCss.value, palette))
const evaluation = computed(() => evaluateTheme(fullCss.value, palette))
const failures = computed(() => evaluation.value.results.filter((result) => !result.passes).length)

/**
 * Returns the hexadecimal value of a color for the color picker.
 * @param {string} value CSS color value.
 * @param {Mode} mode Mode whose variables resolve the value.
 * @returns {string} Hexadecimal color, black when it cannot be resolved.
 */
function pickerValue(value: string, mode: Mode): string {
  return hexOf(value, variables.value[mode]) ?? '#000000'
}

/**
 * Turns a token name into a readable label.
 * @param {string} name Variable name such as `--color-primary-foreground`.
 * @returns {string} Label such as `primary-foreground`.
 */
function tokenLabel(name: string): string {
  return name.replace(/^--color-/, '')
}

/**
 * Restores the colors of the original theme.
 * @returns {void}
 */
function reset(): void {
  Object.assign(draft, structuredClone(defaults))
}

/**
 * Copies the CSS overrides to the clipboard.
 * @returns {Promise<void>} Resolves once copied.
 */
async function copy(): Promise<void> {
  await navigator.clipboard.writeText(overrides.value)
  copied.value = true
  setTimeout(() => (copied.value = false), 1500)
}

let style: HTMLStyleElement | null = null

watch(
  overrides,
  (css) => {
    if (typeof document === 'undefined') return
    style ??= document.head.appendChild(document.createElement('style'))
    style.textContent = css
  },
  { immediate: true },
)

onBeforeUnmount(() => {
  style?.remove()
  style = null
})
</script>

<template>
  <div class="vp-raw mt-6 flex flex-col gap-8">
    <datalist id="theme-editor-colors">
      <option v-for="name in colorNames" :key="name" :value="name" />
    </datalist>

    <section class="flex flex-col gap-3">
      <h2 class="text-lg font-semibold">Brand colors</h2>
      <p class="text-sm text-(--vp-c-text-2)">
        The 50–950 scale of each color is computed from it. Use any CSS color or a Tailwind variable
        such as <code>var(--color-indigo-600)</code>.
      </p>
      <div class="grid gap-3 sm:grid-cols-3">
        <label v-for="token in ROLE_TOKENS" :key="token" class="flex flex-col gap-1 text-sm">
          <span class="font-medium">--{{ token }}</span>
          <span class="flex gap-2">
            <input
              type="color"
              :value="pickerValue(draft.roles[token], 'light')"
              :aria-label="`Pick --${token}`"
              class="h-9 w-10 shrink-0 cursor-pointer rounded border border-(--vp-c-divider)"
              @input="draft.roles[token] = ($event.target as HTMLInputElement).value"
            />
            <input
              v-model.trim="draft.roles[token]"
              list="theme-editor-colors"
              spellcheck="false"
              class="h-9 min-w-0 flex-1 rounded border border-(--vp-c-divider) bg-(--vp-c-bg) px-2 font-mono text-xs"
            />
          </span>
        </label>
      </div>
      <div class="flex gap-1">
        <span
          v-for="swatch in scale"
          :key="swatch"
          :title="swatch.replace('bg-', '')"
          :class="['h-6 flex-1 first:rounded-s last:rounded-e', swatch]"
        />
      </div>
    </section>

    <section class="flex flex-col gap-3">
      <h2 class="text-lg font-semibold">Status colors</h2>
      <p class="text-sm text-(--vp-c-text-2)">
        Danger and success use a full Tailwind scale; pick the hue.
      </p>
      <div class="grid gap-3 sm:grid-cols-3">
        <label v-for="token in STATUS_TOKENS" :key="token" class="flex flex-col gap-1 text-sm">
          <span class="font-medium">--{{ token }}</span>
          <select
            v-model="draft.status[token]"
            class="h-9 rounded border border-(--vp-c-divider) bg-(--vp-c-bg) px-2"
          >
            <option v-for="hue in hues" :key="hue" :value="hue">{{ hue }}</option>
          </select>
        </label>
      </div>
    </section>

    <section class="flex flex-col gap-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h2 class="text-lg font-semibold">Surfaces</h2>
        <div class="flex rounded border border-(--vp-c-divider) p-0.5 text-sm" role="group">
          <button
            v-for="mode in ['light', 'dark'] as const"
            :key="mode"
            type="button"
            :aria-pressed="surfaceMode === mode"
            class="rounded px-3 py-1 aria-pressed:bg-(--vp-c-default-soft) aria-pressed:font-medium"
            @click="surfaceMode = mode"
          >
            {{ mode }}
          </button>
        </div>
      </div>
      <div class="grid gap-3 sm:grid-cols-3">
        <label v-for="token in SURFACE_TOKENS" :key="token" class="flex flex-col gap-1 text-sm">
          <span class="font-medium">--{{ token }}</span>
          <span class="flex gap-2">
            <input
              type="color"
              :value="pickerValue(draft[surfaceMode][token], surfaceMode)"
              :aria-label="`Pick --${token} in ${surfaceMode} mode`"
              class="h-9 w-10 shrink-0 cursor-pointer rounded border border-(--vp-c-divider)"
              @input="draft[surfaceMode][token] = ($event.target as HTMLInputElement).value"
            />
            <input
              v-model.trim="draft[surfaceMode][token]"
              list="theme-editor-colors"
              spellcheck="false"
              class="h-9 min-w-0 flex-1 rounded border border-(--vp-c-divider) bg-(--vp-c-bg) px-2 font-mono text-xs"
            />
          </span>
        </label>
      </div>
      <p class="text-sm text-(--vp-c-text-2)">
        The page follows your light or dark choice in the top bar, so switch it to preview each
        mode.
      </p>
    </section>

    <section class="flex flex-col gap-3">
      <h2 class="text-lg font-semibold">Preview</h2>
      <div
        class="flex flex-col gap-4 rounded-lg border border-border bg-background p-6 text-foreground"
      >
        <div class="flex flex-wrap gap-2">
          <Button>Primary</Button>
          <Button color="secondary">Secondary</Button>
          <Button color="accent">Accent</Button>
          <Button color="danger" variant="soft">Delete</Button>
          <Button color="success" variant="outline">Approve</Button>
          <Button variant="ghost">Ghost</Button>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <Chip color="primary">Primary</Chip>
          <Chip color="danger">Overdue</Chip>
          <Chip color="success" variant="solid">Paid</Chip>
          <Link href="#" @click.prevent>A link</Link>
        </div>
        <div class="grid gap-4 sm:grid-cols-2">
          <FormField label="Email" description="We never share it.">
            <Input type="email" placeholder="ana@example.com" />
          </FormField>
          <FormField label="Name" error="Enter your name.">
            <Input />
          </FormField>
        </div>
        <div class="flex flex-wrap gap-6">
          <Checkbox :model-value="true">Remember me</Checkbox>
          <Switch :model-value="true">Notifications</Switch>
        </div>
        <p class="rounded bg-muted p-3 text-sm text-muted-foreground">
          Muted surface with secondary text.
        </p>
      </div>
    </section>

    <section class="flex flex-col gap-3">
      <h2 class="text-lg font-semibold">
        Contrast
        <span
          class="ms-2 rounded-full px-2 py-0.5 text-xs font-medium"
          :class="
            failures === 0
              ? 'bg-(--vp-c-green-soft) text-(--vp-c-green-1)'
              : 'bg-(--vp-c-red-soft) text-(--vp-c-red-1)'
          "
        >
          {{ failures === 0 ? 'All pairs pass' : `${failures} failing` }}
        </span>
      </h2>
      <p class="text-sm text-(--vp-c-text-2)">
        Text needs 4.5:1 against its background (WCAG AA); borders of form controls need 3:1.
      </p>
      <ul v-if="evaluation.errors.length" class="text-sm text-(--vp-c-red-1)">
        <li v-for="error in evaluation.errors" :key="error">{{ error }}</li>
      </ul>
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead class="text-left text-(--vp-c-text-2)">
            <tr>
              <th class="py-1 pe-3 font-medium">Mode</th>
              <th class="py-1 pe-3 font-medium">Text</th>
              <th class="py-1 pe-3 font-medium">Background</th>
              <th class="py-1 pe-3 text-right font-medium">Ratio</th>
              <th class="py-1 font-medium">Result</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="result in evaluation.results"
              :key="`${result.mode}${result.foreground}${result.background}`"
              class="border-t border-(--vp-c-divider)"
            >
              <td class="py-1 pe-3">{{ result.mode }}</td>
              <td class="py-1 pe-3 font-mono text-xs">{{ tokenLabel(result.foreground) }}</td>
              <td class="py-1 pe-3 font-mono text-xs">{{ tokenLabel(result.background) }}</td>
              <td class="py-1 pe-3 text-right tabular-nums">{{ result.ratio.toFixed(2) }}:1</td>
              <td
                class="py-1 font-medium"
                :class="result.passes ? 'text-(--vp-c-green-1)' : 'text-(--vp-c-red-1)'"
              >
                {{ result.passes ? 'Pass' : `Below ${result.minimum}:1` }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="flex flex-col gap-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h2 class="text-lg font-semibold">Your theme</h2>
        <div class="flex gap-2">
          <Button size="sm" variant="ghost" color="neutral" @click="reset">Reset</Button>
          <Button size="sm" variant="outline" :disabled="!overrides" @click="copy">
            {{ copied ? 'Copied' : 'Copy CSS' }}
          </Button>
        </div>
      </div>
      <p class="text-sm text-(--vp-c-text-2)">
        Paste it at the end of your copy of the theme, or replace the same variables in it.
      </p>
      <pre
        class="overflow-x-auto rounded-lg bg-(--vp-code-block-bg) p-4 text-xs leading-relaxed"
      ><code>{{ overrides || '/* No changes yet */' }}</code></pre>
    </section>
  </div>
</template>
