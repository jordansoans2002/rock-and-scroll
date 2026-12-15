<script setup lang="ts">
// Library picker: Phase 3. Shown now so the layout can be reviewed. In the top
// bar on desktop, at the top of the ☰ drawer on phones (docs/tech/ui.md#screen-layout).
defineProps<{ block?: boolean }>()
const { t } = useI18n()
</script>

<template>
  <UTooltip :text="t('common.comingLater')">
    <span :class="block ? 'block' : undefined">
      <UButton
        color="neutral"
        variant="outline"
        trailing-icon="i-lucide-chevron-down"
        :block="block"
        :class="block ? 'h-11 justify-between' : undefined"
        disabled
      >
        <span class="truncate">
          <span class="text-muted">{{ t('topBar.library') }}</span>
          {{ t('topBar.appLibrary') }}
        </span>
      </UButton>
    </span>
  </UTooltip>
</template>
