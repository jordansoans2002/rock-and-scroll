<script setup lang="ts" generic="T extends string">
// Vertical tabs on a screen edge. Each tab opens and closes its panel; one panel
// at a time on each side (docs/tech/ui.md#screen-layout).
// Padding is pt/pb, not py: py is logical and turns sideways in vertical text.
const props = defineProps<{
  side: 'left' | 'right'
  label: string
  tabs: { id: T; label: string }[]
}>()

const model = defineModel<T | null>({ required: true })

function toggle(id: T) {
  model.value = model.value === id ? null : id
}
</script>

<template>
  <nav
    :aria-label="label"
    class="flex w-10 shrink-0 flex-col gap-1 bg-muted pt-2"
    :class="props.side === 'left' ? 'border-r border-default' : 'border-l border-default'"
  >
    <button
      v-for="tab in tabs"
      :key="tab.id"
      type="button"
      :aria-pressed="model === tab.id"
      :aria-controls="`panel-${tab.id}`"
      class="cursor-pointer pt-4 pb-4 text-sm [writing-mode:vertical-rl] transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
      :class="[
        props.side === 'left' ? 'border-l-3' : 'border-r-3',
        model === tab.id
          ? 'border-primary bg-primary/10 font-semibold text-primary'
          : 'border-transparent text-muted hover:bg-elevated hover:text-default',
      ]"
      @click="toggle(tab.id)"
    >
      {{ tab.label }}
    </button>
  </nav>
</template>
