<script setup lang="ts">
defineProps<{ title: string }>()
</script>

<template>
  <section class="mt-4 first:mt-2">
    <h3 class="mb-1 text-xs font-semibold tracking-wide text-muted uppercase">{{ title }}</h3>
    <slot />
  </section>
</template>
