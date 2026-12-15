<script setup lang="ts">
// One setting: label, control, and a mark with a reset button when the value was
// changed from the level below (docs/features/settings.md#settings-levels). The
// reset keeps its place when hidden, so controls never move while being used.
// `hint` adds an ⓘ beside the label that explains the setting; `disabled` greys
// the label (the control is disabled by its owner).
defineProps<{ label: string; changed?: boolean; hint?: string; disabled?: boolean }>()
const emit = defineEmits<{ reset: [] }>()
const { t } = useI18n()
</script>

<template>
  <div class="flex min-h-10 items-center gap-2 py-0.5 pointer-coarse:min-h-11">
    <span
      class="size-2 shrink-0 rounded-full"
      :class="changed ? 'bg-primary' : 'bg-transparent'"
      :title="changed ? t('settings.changed') : undefined"
    />
    <span class="flex min-w-0 flex-1 items-center gap-1 text-sm">
      <span
        :class="[
          changed ? 'font-semibold' : '',
          disabled ? 'text-dimmed' : changed ? 'text-highlighted' : 'text-default',
        ]"
      >
        {{ label }}
      </span>
      <UPopover v-if="hint">
        <UButton
          icon="i-lucide-info"
          size="xs"
          color="neutral"
          variant="link"
          class="-my-1 p-0.5 text-dimmed"
          :aria-label="t('settings.about', { label })"
        />
        <template #content>
          <p class="max-w-64 p-3 text-xs text-default">{{ hint }}</p>
        </template>
      </UPopover>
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
