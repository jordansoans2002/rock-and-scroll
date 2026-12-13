<script setup lang="ts">
import type { SongItem, SongVersion, VersionType } from '@rock-and-scroll/core'
import { useEditorStore } from '~/stores/editor'

// Manage versions (docs/features/song-editor.md#adding-and-managing-versions):
// rename, script or translation, and remove with Undo. Undo is in the dialog,
// not a toast: while the dialog is open, nothing behind it can be clicked.
const props = defineProps<{ item: SongItem }>()
const open = defineModel<boolean>('open', { required: true })

const { t } = useI18n()
const editor = useEditorStore()

// Names being typed: checked and applied when the field loses focus or on Enter.
const drafts = ref<Record<string, string>>({})
const problems = ref<Record<string, string | undefined>>({})
// Versions removed while the dialog is open, each with its Undo.
const removed = ref<{ id: string; name: string; undo: () => void }[]>([])

watch(open, (isOpen) => {
  if (!isOpen) return
  drafts.value = Object.fromEntries(props.item.song.versions.map((v) => [v.id, v.name]))
  removed.value = []
  problems.value = {}
})

function applyName(version: SongVersion) {
  const name = drafts.value[version.id] ?? version.name
  if (name.trim() === version.name) {
    drafts.value[version.id] = version.name
    problems.value[version.id] = undefined
    return
  }
  const problem = editor.versionNameProblem(props.item.id, version.id, name)
  if (problem) {
    problems.value[version.id] = t(`versions.problem.${problem}`)
    return
  }
  editor.renameVersion(props.item.id, version.id, name)
  drafts.value[version.id] = version.name
  problems.value[version.id] = undefined
}

function setType(version: SongVersion, type: VersionType) {
  editor.setVersionType(props.item.id, version.id, type)
  drafts.value[version.id] = version.name
  problems.value[version.id] = undefined
}

function remove(version: SongVersion) {
  removed.value.push({
    id: version.id,
    name: version.name,
    undo: editor.removeVersion(props.item.id, version.id),
  })
}

function undoRemove(id: string) {
  const at = removed.value.findIndex((r) => r.id === id)
  const [entry] = removed.value.splice(at, 1)
  entry?.undo()
}

const types = computed(() => [
  { label: t('versions.script'), value: 'script' },
  { label: t('versions.translation'), value: 'translation' },
])
</script>

<template>
  <UModal v-model:open="open" :title="t('versions.title')" :description="t('versions.description')">
    <template #body>
      <p v-if="item.song.versions.length === 0 && removed.length === 0" class="text-sm text-muted">
        {{ t('versions.none') }}
      </p>
      <ul v-else class="flex flex-col gap-3">
        <li v-for="v in item.song.versions" :key="v.id" class="flex items-start gap-2">
          <UFormField :error="problems[v.id]" class="min-w-0 flex-1">
            <UInput
              v-model="drafts[v.id]"
              class="w-full"
              :aria-label="t('versions.name')"
              @blur="applyName(v)"
              @keydown.enter.prevent="applyName(v)"
            />
          </UFormField>
          <USelect
            :model-value="v.type"
            :items="types"
            class="w-36 shrink-0"
            :aria-label="t('versions.type', { name: v.name })"
            @update:model-value="setType(v, $event as VersionType)"
          />
          <UButton
            icon="i-lucide-trash-2"
            color="error"
            variant="ghost"
            :aria-label="t('versions.remove', { name: v.name })"
            @click="remove(v)"
          />
        </li>
        <li
          v-for="r in removed"
          :key="r.id"
          class="flex items-center gap-2 rounded-md bg-elevated px-3 py-1.5 text-sm text-muted"
        >
          <span class="flex-1 truncate">{{ t('versions.removed', { name: r.name }) }}</span>
          <UButton
            :label="t('common.undo')"
            size="xs"
            color="neutral"
            variant="outline"
            @click="undoRemove(r.id)"
          />
        </li>
      </ul>
    </template>
    <template #footer>
      <div class="flex w-full justify-end">
        <UButton :label="t('common.done')" @click="open = false" />
      </div>
    </template>
  </UModal>
</template>
