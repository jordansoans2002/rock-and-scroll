<script setup lang="ts">
defineProps<{ title: string; subtitle?: string }>()
</script>

<template>
  <div class="flex shrink-0 items-start gap-2 border-b border-default px-4 py-3">
    <div class="min-w-0 flex-1">
      <h2 class="font-semibold text-highlighted">{{ title }}</h2>
      <p v-if="subtitle" class="truncate text-xs text-muted">{{ subtitle }}</p>
    </div>
    <slot name="actions" />
  </div>
</template>
