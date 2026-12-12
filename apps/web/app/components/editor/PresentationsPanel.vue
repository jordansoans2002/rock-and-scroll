<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui'
import type { RecentPresentation } from '~/lib/sample-data'
import { useEditorStore } from '~/stores/editor'

// Phase 1 shows only "Recent on this device". "Saved in [library]" comes with
// Phase 7 (docs/features/presentations.md#presentations-list).
const { t, locale } = useI18n()
const toast = useToast()
const editor = useEditorStore()

const weekday = computed(
  () => new Intl.DateTimeFormat(locale.value, { weekday: 'short', day: 'numeric', month: 'short' }),
)

function nameOf(p: { name: string }) {
  return p.name || t('presentations.untitled')
}

function remove(p: RecentPresentation) {
  const undo = editor.deleteRecent(p.id)
  toast.add({
    title: t('presentations.deleted'),
    description: nameOf(p),
    duration: 6000,
    actions: [{ label: t('common.undo'), color: 'neutral', variant: 'outline', onClick: undo }],
  })
}

function menu(p: RecentPresentation): DropdownMenuItem[][] {
  return [
    [
      { label: t('presentations.open'), icon: 'i-lucide-folder-open', disabled: true },
      { label: t('presentations.exportPpt'), icon: 'i-lucide-download', disabled: true },
      {
        label: t('presentations.duplicate'),
        icon: 'i-lucide-copy',
        onSelect: () => editor.duplicateRecent(p.id),
      },
    ],
    [
      {
        label: t('presentations.delete'),
        icon: 'i-lucide-trash-2',
        color: 'error',
        onSelect: () => remove(p),
      },
    ],
  ]
}
</script>

<template>
  <div class="flex h-full w-full min-w-0 flex-col bg-muted/40">
    <EditorPanelHeader :title="t('panels.presentations')" />

    <div class="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-2">
      <UTooltip :text="t('common.comingLater')">
        <span>
          <UButton
            icon="i-lucide-plus"
            color="neutral"
            variant="outline"
            block
            class="border-dashed"
            disabled
          >
            {{ t('presentations.new') }}
          </UButton>
        </span>
      </UTooltip>

      <h3 class="px-1 pt-2 text-xs font-medium text-muted">{{ t('presentations.recent') }}</h3>
      <ul class="flex flex-col gap-1">
        <li
          class="flex items-center gap-1 rounded-md border border-primary bg-primary/10 py-2 pr-1 pl-3"
        >
          <div class="min-w-0 flex-1">
            <div class="truncate font-medium text-highlighted">
              {{ nameOf(editor.presentation) }}
            </div>
            <div class="text-xs text-muted">
              {{ t('presentations.songCount', editor.items.length) }} ·
              {{ t('presentations.isOpen') }}
            </div>
          </div>
        </li>
        <li
          v-for="p in editor.recent"
          :key="p.id"
          class="flex items-center gap-1 rounded-md border border-default bg-default py-2 pr-1 pl-3"
        >
          <div class="min-w-0 flex-1">
            <div class="truncate font-medium text-highlighted">{{ nameOf(p) }}</div>
            <div class="text-xs text-muted">
              {{ t('presentations.songCount', p.songCount) }} · {{ weekday.format(p.changed) }}
            </div>
          </div>
          <UDropdownMenu :items="menu(p)" :content="{ align: 'end' }">
            <UButton
              icon="i-lucide-ellipsis"
              color="neutral"
              variant="ghost"
              size="sm"
              :aria-label="t('common.moreActions')"
            />
          </UDropdownMenu>
        </li>
      </ul>
    </div>
  </div>
</template>
