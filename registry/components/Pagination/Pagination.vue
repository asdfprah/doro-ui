<script setup lang="ts">
/**
 * Page navigation with first, previous, next and last buttons and a range of pages that keeps its
 * length while moving, always showing the first and last pages. In narrow containers it switches
 * to a compact "Page N of M" view. Pages can be links for search engines and new tabs, while plain
 * clicks update `v-model:page` without leaving the app.
 */
import { computed } from 'vue'
import { cn } from '@doro/lib/cn'
import PaginationControl from './PaginationControl.vue'
import { paginationVariants } from './pagination.variants'
import { usePagination } from './use-pagination'
import type { PaginationProps, PaginationSlots } from './types'

const props = withDefaults(defineProps<PaginationProps>(), {
  total: undefined,
  pageSize: 10,
  pageCount: undefined,
  siblings: 1,
  boundaries: 1,
  showArrows: true,
  showEdges: true,
  color: 'primary',
  size: 'md',
  getHref: undefined,
  label: 'Pagination',
  previousLabel: 'Previous page',
  nextLabel: 'Next page',
  firstLabel: 'First page',
  lastLabel: 'Last page',
  /**
   * Default screen reader text of a page.
   * @param {number} page Page number.
   * @returns {string} Text.
   */
  pageLabel: (page: number) => `Page ${page}`,
  /**
   * Default text of the compact view.
   * @param {number} page Current page.
   * @param {number} pageCount Number of pages.
   * @returns {string} Text.
   */
  compactLabel: (page: number, pageCount: number) => `Page ${page} of ${pageCount}`,
  class: undefined,
})

const page = defineModel<number>('page', { default: 1 })

defineSlots<PaginationSlots>()

const { pageCount, current, items, hasPrevious, hasNext } = usePagination({
  page,
  pageCount: () => props.pageCount,
  total: () => props.total,
  pageSize: () => props.pageSize,
  siblings: () => props.siblings,
  boundaries: () => props.boundaries,
})

const styles = computed(() => paginationVariants({ size: props.size }))

const shared = computed(() => ({ color: props.color, size: props.size }))

/**
 * URL of a page when pages are links.
 * @param {number} target Page number.
 * @returns {string | undefined} URL, or undefined without `getHref`.
 */
function hrefOf(target: number): string | undefined {
  return props.getHref?.(target)
}

/**
 * Moves to a page within the range.
 * @param {number} target Page to show.
 * @returns {void}
 */
function select(target: number): void {
  if (props.disabled || target < 1 || target > pageCount.value || target === current.value) return
  page.value = target
}
</script>

<template>
  <nav v-if="pageCount > 0" :aria-label="label" :class="cn(styles.root(), props.class)">
    <div :class="styles.list()">
      <PaginationControl
        v-if="showEdges"
        v-bind="shared"
        :page="1"
        :label="firstLabel"
        :disabled="disabled || !hasPrevious"
        :href="hrefOf(1)"
        @select="select"
      >
        <slot name="first">
          <svg class="size-4 rtl:rotate-180" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="m8 4-4 4 4 4M12 4 8 8l4 4"
              stroke="currentColor"
              stroke-width="1.75"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </slot>
      </PaginationControl>
      <PaginationControl
        v-if="showArrows"
        v-bind="shared"
        :page="current - 1"
        :label="previousLabel"
        :disabled="disabled || !hasPrevious"
        :href="hasPrevious ? hrefOf(current - 1) : undefined"
        @select="select"
      >
        <slot name="previous">
          <svg class="size-4 rtl:rotate-180" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="m10 4-4 4 4 4"
              stroke="currentColor"
              stroke-width="1.75"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </slot>
      </PaginationControl>

      <div :class="styles.pages()">
        <template v-for="(item, index) in items" :key="`${item}-${index}`">
          <span v-if="typeof item === 'string'" aria-hidden="true" :class="styles.ellipsis()"
            >…</span
          >
          <PaginationControl
            v-else
            v-bind="shared"
            :page="item"
            :label="pageLabel(item)"
            :current="item === current"
            :disabled="disabled"
            :href="hrefOf(item)"
            @select="select"
          >
            {{ item }}
          </PaginationControl>
        </template>
      </div>
      <span :class="styles.compact()">{{ compactLabel(current, pageCount) }}</span>

      <PaginationControl
        v-if="showArrows"
        v-bind="shared"
        :page="current + 1"
        :label="nextLabel"
        :disabled="disabled || !hasNext"
        :href="hasNext ? hrefOf(current + 1) : undefined"
        @select="select"
      >
        <slot name="next">
          <svg class="size-4 rtl:rotate-180" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="m6 4 4 4-4 4"
              stroke="currentColor"
              stroke-width="1.75"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </slot>
      </PaginationControl>
      <PaginationControl
        v-if="showEdges"
        v-bind="shared"
        :page="pageCount"
        :label="lastLabel"
        :disabled="disabled || !hasNext"
        :href="hrefOf(pageCount)"
        @select="select"
      >
        <slot name="last">
          <svg class="size-4 rtl:rotate-180" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="m4 4 4 4-4 4M8 4l4 4-4 4"
              stroke="currentColor"
              stroke-width="1.75"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </slot>
      </PaginationControl>
    </div>
  </nav>
</template>
