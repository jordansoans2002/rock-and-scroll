<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui'
import { useEditorStore } from '~/stores/editor'

// Library, then the presentation's name, editable in place
// (docs/features/presentations.md#name). On phones: ☰ and ⚙ open the drawers,
// the Library button moves into the ☰ drawer, and dark mode and Present move
// into a menu (docs/tech/ui.md#screen-layout).
const props = defineProps<{ phone?: boolean }>()
const emit = defineEmits<{ openLeft: []; openRight: [] }>()

const { t } = useI18n()
const colorMode = useColorMode()
const version = t('app.version', { version: useRuntimeConfig().public.appVersion })
const editor = useEditorStore()
const { label } = usePresentationLabel()

// Unnamed, the box shows the song titles in grey, as its placeholder.
const placeholder = computed(() => label({ ...editor.presentation, name: '' }).text)

// Rename in the Presentations panel: put the cursor in the name. On phones,
// after the drawer has closed and handed focus back.
const nameInput = useTemplateRef<{ inputRef?: HTMLInputElement }>('nameInput')
watch(
  () => editor.renameRequests,
  () => {
    setTimeout(
      () => {
        const input = nameInput.value?.inputRef
        input?.focus()
        input?.select()
      },
      props.phone ? 350 : 0,
    )
  },
)

function done(e: Event) {
  ;(e.target as HTMLInputElement).blur()
}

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
    <UInput
      ref="nameInput"
      v-model="editor.presentation.name"
      variant="ghost"
      size="lg"
      class="min-w-0 flex-1"
      :ui="{ base: 'font-medium placeholder:text-muted' }"
      :placeholder="placeholder"
      :aria-label="t('topBar.presentationName')"
      @keydown.enter="done"
      @keydown.escape="done"
    />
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
    <EditorLibraryButton />

    <UInput
      ref="nameInput"
      v-model="editor.presentation.name"
      variant="ghost"
      size="lg"
      class="w-full max-w-md min-w-0"
      :ui="{ base: 'font-medium placeholder:text-muted' }"
      :placeholder="placeholder"
      :aria-label="t('topBar.presentationName')"
      @keydown.enter="done"
      @keydown.escape="done"
    >
      <template #trailing>
        <UIcon name="i-lucide-pencil" class="size-4 text-dimmed" />
      </template>
    </UInput>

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
