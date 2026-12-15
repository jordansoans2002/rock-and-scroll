<script setup lang="ts" generic="T extends string">
// A small switch between a few choices, for settings with two or three values
// (aspect ratio, alignments, stacked layout). With an icon, the label is its
// name for screen readers and its tooltip.
defineProps<{ items: { label: string; value: T; icon?: string }[]; label: string }>()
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
      :aria-label="item.icon ? item.label : undefined"
      :title="item.icon ? item.label : undefined"
      class="flex cursor-pointer items-center justify-center px-2 py-1 text-xs transition-colors not-first:border-l not-first:border-accented focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
      :class="[
        model === item.value ? 'bg-primary/10 font-semibold text-primary' : 'hover:bg-elevated',
        item.icon && 'w-8',
      ]"
      @click="model = item.value"
    >
      <UIcon v-if="item.icon" :name="item.icon" class="size-4" />
      <template v-else>{{ item.label }}</template>
    </button>
  </div>
</template>
