<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui'

// On phones: ☰ and ⚙ open the drawers, and dark mode and Present move into a
// menu (docs/tech/ui.md#screen-layout).
defineProps<{ phone?: boolean }>()
const emit = defineEmits<{ openLeft: []; openRight: [] }>()

const { t } = useI18n()
const colorMode = useColorMode()
const version = t('app.version', { version: useRuntimeConfig().public.appVersion })

const menu = computed<DropdownMenuItem[][]>(() => [
  [{ label: t('topBar.present'), icon: 'i-lucide-play', disabled: true }],
  [
    {
      label: t('topBar.darkMode'),
      icon: 'i-lucide-moon',
      type: 'checkbox',
      checked: colorMode.value === 'dark',
      onUpdateChecked: (dark: boolean) => (colorMode.preference = dark ? 'dark' : 'light'),
      onSelect: (e: Event) => e.preventDefault(),
    },
  ],
  [{ label: version, disabled: true }],
])
</script>

<template>
  <header
    v-if="phone"
    class="flex h-14 shrink-0 items-center gap-1.5 border-b border-default bg-default px-2"
  >
    <UButton
      icon="i-lucide-menu"
      color="neutral"
      variant="ghost"
      size="lg"
      class="size-11 justify-center"
      :aria-label="t('panels.leftDrawer')"
      @click="emit('openLeft')"
    />
    <UButton
      color="neutral"
      variant="outline"
      trailing-icon="i-lucide-chevron-down"
      class="h-11 min-w-0 flex-1 sm:max-w-xs"
      disabled
    >
      <span class="truncate">{{ t('topBar.appLibrary') }}</span>
    </UButton>
    <div class="hidden flex-1 sm:block" />
    <UButton icon="i-lucide-download" class="h-11" disabled>{{ t('topBar.export') }}</UButton>
    <UDropdownMenu :items="menu" :content="{ align: 'end' }">
      <UButton
        icon="i-lucide-ellipsis-vertical"
        color="neutral"
        variant="ghost"
        size="lg"
        class="size-11 justify-center"
        :aria-label="t('topBar.menu')"
      />
    </UDropdownMenu>
    <UButton
      icon="i-lucide-settings"
      color="neutral"
      variant="ghost"
      size="lg"
      class="size-11 justify-center"
      :aria-label="t('panels.rightDrawer')"
      @click="emit('openRight')"
    />
  </header>

  <header
    v-else
    class="flex h-14 shrink-0 items-center gap-2 border-b border-default bg-default px-4"
  >
    <UTooltip :text="version">
      <span class="mr-4 font-semibold text-highlighted">{{ t('app.name') }}</span>
    </UTooltip>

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
