<script setup lang="ts">
// One setting: label, control, and a mark with a reset button when the value was
// changed from the level below (docs/features/settings.md#settings-levels).
defineProps<{ label: string; changed?: boolean }>()
const emit = defineEmits<{ reset: [] }>()
const { t } = useI18n()
</script>

<template>
  <div
    class="flex min-h-10 items-center pointer-coarse:min-h-11 gap-2 border-b border-default/60 py-1 last:border-b-0"
  >
    <span
      class="size-2 shrink-0 rounded-full"
      :class="changed ? 'bg-primary' : 'bg-transparent'"
      :title="changed ? t('settings.changed') : undefined"
    />
    <span
      class="min-w-0 flex-1 text-sm"
      :class="changed ? 'font-semibold text-highlighted' : 'text-default'"
    >
      {{ label }}
    </span>
    <slot />
    <UTooltip v-if="changed" :text="t('settings.reset')">
      <UButton
        icon="i-lucide-rotate-ccw"
        size="xs"
        color="neutral"
        variant="ghost"
        :aria-label="`${t('settings.reset')}: ${label}`"
        @click="emit('reset')"
      />
    </UTooltip>
    <span v-else class="w-6 shrink-0" />
  </div>
</template>
