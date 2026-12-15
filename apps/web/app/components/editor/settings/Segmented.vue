<script setup lang="ts" generic="T extends string">
// A small switch between a few choices, for settings with two or three values
// (aspect ratio, alignments, stacked layout).
defineProps<{ items: { label: string; value: T }[]; label: string }>()
const model = defineModel<T>({ required: true })
</script>

<template>
  <div
    role="radiogroup"
    :aria-label="label"
    class="flex shrink-0 overflow-hidden rounded-md border border-accented"
  >
    <button
      v-for="item in items"
      :key="item.value"
      type="button"
      role="radio"
      :aria-checked="model === item.value"
      class="cursor-pointer px-2 py-1 text-xs transition-colors not-first:border-l not-first:border-accented focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
      :class="
        model === item.value ? 'bg-primary/10 font-semibold text-primary' : 'hover:bg-elevated'
      "
      @click="model = item.value"
    >
      {{ item.label }}
    </button>
  </div>
</template>
