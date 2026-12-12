<script setup lang="ts">
const { t } = useI18n()
</script>

<template>
  <header class="flex h-14 shrink-0 items-center gap-2 border-b border-default bg-default px-4">
    <span class="mr-4 font-semibold text-highlighted">{{ t('app.name') }}</span>

    <!-- Library picker: Phase 3. Shown now so the layout can be reviewed. -->
    <UTooltip :text="t('common.comingLater')">
      <span>
        <UButton color="neutral" variant="outline" trailing-icon="i-lucide-chevron-down" disabled>
          <span class="text-muted">{{ t('topBar.library') }}</span>
          {{ t('topBar.appLibrary') }}
        </UButton>
      </span>
    </UTooltip>

    <div class="flex-1" />

    <UColorModeButton />

    <!-- Present: Phase 2. -->
    <UTooltip :text="t('common.comingLater')">
      <span>
        <UButton icon="i-lucide-play" color="neutral" variant="outline" disabled>
          {{ t('topBar.present') }}
        </UButton>
      </span>
    </UTooltip>

    <UTooltip :text="t('common.comingLater')">
      <span>
        <UButton icon="i-lucide-download" disabled>{{ t('topBar.exportPpt') }}</UButton>
      </span>
    </UTooltip>
  </header>
</template>
