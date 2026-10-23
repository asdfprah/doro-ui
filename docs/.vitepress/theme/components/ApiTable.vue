<script setup lang="ts">
/**
 * Table of the props, events or slots of a component, generated from the JSDoc of the
 * interface with that name in the component's `types.ts`.
 */
import { computed } from 'vue'
import { data } from '../api.data'

const props = defineProps<{
  name: string
  hideDescription?: boolean
}>()

const api = computed(() => {
  const item = data[props.name]
  if (!item) throw new Error(`Interface "${props.name}" is not documented.`)
  return item
})

const description = computed(() =>
  /^(Props|Events|Slots) of the [\w.]+ component\.$/.test(api.value.description)
    ? ''
    : api.value.description,
)

const columns = computed(() => {
  if (props.name.endsWith('Emits')) return ['Event', 'Payload']
  if (props.name.endsWith('Slots')) return ['Slot', 'Scope']
  if (props.name.endsWith('Props')) return ['Prop', 'Type']
  return ['Property', 'Type']
})

/**
 * Shortens a member type for the table: the scope of a slot function and an empty event payload
 * become a dash when there is nothing to show.
 * @param {string} type Member type as written in the JSDoc.
 * @returns {string} Type to show.
 */
function displayType(type: string): string {
  if (type === '[]' || type === '() => unknown') return '—'
  const scope = /^\(scope: ([\s\S]+)\) => unknown$/.exec(type)
  return scope?.[1] ?? type
}

/**
 * Splits a JSDoc description into text and inline code segments.
 * @param {string} text Description in Markdown with inline code only.
 * @returns {Array<{ code: boolean, text: string }>} Segments in order.
 */
function segments(text: string): Array<{ code: boolean; text: string }> {
  return text.split(/`([^`]+)`/).map((part, index) => ({ code: index % 2 === 1, text: part }))
}
</script>

<template>
  <p v-if="!hideDescription && description">
    <template v-for="(part, index) in segments(description)" :key="index">
      <code v-if="part.code">{{ part.text }}</code>
      <template v-else>{{ part.text }}</template>
    </template>
  </p>
  <table class="api-table">
    <thead>
      <tr>
        <th>{{ columns[0] }}</th>
        <th>{{ columns[1] }}</th>
        <th>Description</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="member in api.members" :key="member.name">
        <td>
          <code>{{ member.name }}</code
          ><span v-if="!member.optional && columns[0] === 'Prop'" title="Required">*</span>
        </td>
        <td>
          <code v-if="displayType(member.type) !== '—'">{{ displayType(member.type) }}</code>
          <template v-else>—</template>
        </td>
        <td>
          <template v-for="(part, index) in segments(member.description)" :key="index">
            <code v-if="part.code">{{ part.text }}</code>
            <template v-else>{{ part.text }}</template>
          </template>
        </td>
      </tr>
    </tbody>
  </table>
</template>
