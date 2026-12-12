<script setup lang="ts">
import { IN_DRAWER } from '~/lib/editor-context'

defineProps<{ title: string; subtitle?: string }>()
const inDrawer = inject(IN_DRAWER, false)
</script>

<template>
  <div
    v-if="!inDrawer || subtitle || $slots.actions"
    class="flex shrink-0 items-start gap-2 border-b border-default px-4"
    :class="inDrawer ? 'py-2' : 'py-3'"
  >
    <div class="min-w-0 flex-1">
      <h2 v-if="!inDrawer" class="font-semibold text-highlighted">{{ title }}</h2>
      <p v-if="subtitle" class="truncate text-xs text-muted">{{ subtitle }}</p>
    </div>
    <slot name="actions" />
  </div>
</template>
