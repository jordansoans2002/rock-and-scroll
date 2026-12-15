<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui'
import { isBlankPresentation, type Presentation } from '@wallwriting/core'
import { useEditorStore } from '~/stores/editor'
import { useRecentStore } from '~/stores/recent'

// Phase 1 shows only "Recent on this device". "Saved in [library]" comes with
// Phase 7 (docs/features/presentations.md#presentations-list).
// Opening, starting or renaming a presentation: the phone drawer closes to show it.
const emit = defineEmits<{ picked: [] }>()

const { t } = useI18n()
const toast = useToast()
const editor = useEditorStore()
const recent = useRecentStore()
const { label, changedAt } = usePresentationLabel()
const version = t('app.version', { version: useRuntimeConfig().public.appVersion })

const openIsBlank = computed(() => isBlankPresentation(editor.presentation))

async function startNew() {
  await recent.newPresentation()
  emit('picked')
}

async function open(id: string) {
  if (await recent.open(id)) emit('picked')
  else toast.add({ title: t('presentations.openElsewhere'), icon: 'i-lucide-info' })
}

function rename() {
  emit('picked')
  editor.requestRename()
}

async function remove(p: Presentation) {
  const name = label(p).text
  const undo = await recent.remove(p.id)
  toast.add({
    title: t('presentations.deleted'),
    description: name,
    duration: 6000,
    actions: [{ label: t('common.undo'), color: 'neutral', variant: 'outline', onClick: undo }],
  })
}

function clearSongs() {
  const undo = editor.clearSongs()
  toast.add({
    title: t('presentations.cleared'),
    duration: 6000,
    actions: [{ label: t('common.undo'), color: 'neutral', variant: 'outline', onClick: undo }],
  })
}

const exportItem = computed<DropdownMenuItem>(() => ({
  label: t('presentations.exportPpt'),
  icon: 'i-lucide-download',
  disabled: true,
}))

const openMenu = computed<DropdownMenuItem[][]>(() => [
  [
    { label: t('presentations.rename'), icon: 'i-lucide-pencil', onSelect: rename },
    exportItem.value,
    {
      label: t('presentations.duplicate'),
      icon: 'i-lucide-copy',
      disabled: openIsBlank.value,
      onSelect: () => void recent.duplicate(editor.presentation.id),
    },
    {
      label: t('presentations.clearSongs'),
      icon: 'i-lucide-eraser',
      disabled: openIsBlank.value,
      onSelect: clearSongs,
    },
  ],
  [
    {
      label: t('presentations.delete'),
      icon: 'i-lucide-trash-2',
      color: 'error',
      disabled: openIsBlank.value,
      onSelect: () => void remove(editor.presentation),
    },
  ],
])

function menu(p: Presentation): DropdownMenuItem[][] {
  return [
    [
      {
        label: t('presentations.open'),
        icon: 'i-lucide-folder-open',
        disabled: recent.openElsewhere.has(p.id),
        onSelect: () => void open(p.id),
      },
      exportItem.value,
      {
        label: t('presentations.duplicate'),
        icon: 'i-lucide-copy',
        onSelect: () => void recent.duplicate(p.id),
      },
    ],
    [
      {
        label: t('presentations.delete'),
        icon: 'i-lucide-trash-2',
        color: 'error',
        onSelect: () => void remove(p),
      },
    ],
  ]
}
</script>

<template>
  <div class="flex h-full w-full min-w-0 flex-col bg-muted/40">
    <EditorPanelHeader :title="t('panels.presentations')" />

    <div class="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-2">
      <UButton
        icon="i-lucide-plus"
        color="neutral"
        variant="outline"
        block
        class="border-dashed"
        @click="startNew"
      >
        {{ t('presentations.new') }}
      </UButton>

      <h3 class="px-1 pt-2 text-xs font-medium text-muted">{{ t('presentations.recent') }}</h3>
      <ul class="flex flex-col gap-1" :aria-label="t('presentations.recent')">
        <li
          class="flex items-center gap-1 rounded-md border border-primary bg-primary/10 py-2 pr-1 pl-3"
          :aria-current="true"
        >
          <div class="min-w-0 flex-1">
            <div
              class="truncate font-medium"
              :class="label(editor.presentation).named ? 'text-highlighted' : 'text-muted'"
            >
              {{ label(editor.presentation).text }}
            </div>
            <div class="text-xs text-muted">
              {{ t('presentations.songCount', editor.items.length) }} ·
              {{ t('presentations.isOpen') }}
            </div>
          </div>
          <UDropdownMenu
            :items="openMenu"
            :content="{ align: 'end', onCloseAutoFocus: (e: Event) => e.preventDefault() }"
          >
            <UButton
              icon="i-lucide-ellipsis"
              color="neutral"
              variant="ghost"
              size="sm"
              :aria-label="t('presentations.actionsFor', { name: label(editor.presentation).text })"
            />
          </UDropdownMenu>
        </li>
        <li
          v-for="c in recent.others"
          :key="c.presentation.id"
          class="flex items-center gap-1 rounded-md border border-default bg-default pr-1 hover:bg-elevated/60"
        >
          <button
            type="button"
            class="min-w-0 flex-1 cursor-pointer py-2 pl-3 text-left disabled:cursor-default"
            :disabled="recent.openElsewhere.has(c.presentation.id)"
            @click="open(c.presentation.id)"
          >
            <div
              class="truncate font-medium"
              :class="label(c.presentation).named ? 'text-highlighted' : 'text-toned'"
            >
              {{ label(c.presentation).text }}
            </div>
            <div class="text-xs text-muted">
              {{ t('presentations.songCount', c.presentation.items.length) }} ·
              {{
                recent.openElsewhere.has(c.presentation.id)
                  ? t('presentations.inAnotherTab')
                  : changedAt(c.changed)
              }}
            </div>
          </button>
          <UDropdownMenu :items="menu(c.presentation)" :content="{ align: 'end' }">
            <UButton
              icon="i-lucide-ellipsis"
              color="neutral"
              variant="ghost"
              size="sm"
              :aria-label="t('presentations.actionsFor', { name: label(c.presentation).text })"
            />
          </UDropdownMenu>
        </li>
      </ul>
    </div>

    <p class="shrink-0 px-3 py-2 text-xs text-dimmed">{{ t('app.name') }} · {{ version }}</p>
  </div>
</template>
