<script setup lang="ts">
import { presetFromFile, presetToFile, type Preset } from '@rock-and-scroll/core'
import { useEditorStore } from '~/stores/editor'
import { usePresetsStore } from '~/stores/presets'

// Manage presets: rename, delete (Undo in the dialog: nothing behind a dialog
// can be clicked), export to a file, import from one (docs/features/settings.md#presets).
const open = defineModel<boolean>('open', { required: true })
const { t } = useI18n()
const editor = useEditorStore()
const presets = usePresetsStore()

const drafts = ref<Record<string, string>>({})
const problems = ref<Record<string, string | undefined>>({})
const removed = ref<{ id: string; name: string; undo: () => Promise<void> }[]>([])
/** What happened on the last import, shown in the dialog. */
const notice = ref<{ kind: 'ok' | 'error'; text: string } | null>(null)
const fileInput = useTemplateRef<HTMLInputElement>('file')

watch(open, (isOpen) => {
  if (!isOpen) return
  drafts.value = Object.fromEntries(presets.presets.map((p) => [p.id, p.name]))
  problems.value = {}
  removed.value = []
  notice.value = null
})

async function rename(preset: Preset) {
  const name = drafts.value[preset.id] ?? preset.name
  if (name.trim() === preset.name) {
    problems.value[preset.id] = undefined
    return
  }
  const problem = presets.nameProblem(name, preset.id)
  if (problem) {
    problems.value[preset.id] = t(`presets.problem.${problem}`)
    return
  }
  problems.value[preset.id] = undefined
  await presets.update(preset.id, { name: name.trim() })
}

async function remove(preset: Preset) {
  removed.value.push({
    id: preset.id,
    name: preset.name,
    undo: await editor.deletePreset(preset.id),
  })
}

async function undoRemove(id: string) {
  const at = removed.value.findIndex((r) => r.id === id)
  const [entry] = removed.value.splice(at, 1)
  await entry?.undo()
}

function exportPreset(preset: Preset) {
  const blob = new Blob([presetToFile(preset)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${preset.name.replace(/[\\/:*?"<>|]+/g, '-')}.json`
  link.click()
  URL.revokeObjectURL(url)
}

async function importFile(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  const result = presetFromFile(await file.text())
  if (!result.ok) {
    notice.value = { kind: 'error', text: t(`presets.importError.${result.reason}`) }
    return
  }
  // A name already used gets a number, like versions.
  let name = result.name
  for (let n = 2; presets.nameProblem(name); n++) name = `${result.name} ${n}`
  const created = await presets.create(name, result.settings, result.unknown)
  drafts.value[created.id] = created.name
  notice.value = {
    kind: 'ok',
    text:
      result.dropped.length > 0
        ? t('presets.importedSome', { name, dropped: result.dropped.join(', ') })
        : t('presets.imported', { name }),
  }
}
</script>

<template>
  <UModal
    v-model:open="open"
    :title="t('presets.manageTitle')"
    :description="t('presets.manageHint')"
  >
    <template #body>
      <p v-if="presets.presets.length === 0 && removed.length === 0" class="text-sm text-muted">
        {{ t('presets.none') }}
      </p>
      <ul v-else class="flex flex-col gap-3">
        <li v-for="p in presets.sorted" :key="p.id" class="flex items-start gap-2">
          <UFormField :error="problems[p.id]" class="min-w-0 flex-1">
            <UInput
              v-model="drafts[p.id]"
              class="w-full"
              :aria-label="t('presets.name')"
              @blur="rename(p)"
              @keydown.enter.prevent="rename(p)"
            />
          </UFormField>
          <UTooltip :text="t('presets.export')">
            <UButton
              icon="i-lucide-download"
              color="neutral"
              variant="ghost"
              :aria-label="t('presets.exportName', { name: p.name })"
              @click="exportPreset(p)"
            />
          </UTooltip>
          <UButton
            icon="i-lucide-trash-2"
            color="error"
            variant="ghost"
            :aria-label="t('presets.delete', { name: p.name })"
            @click="remove(p)"
          />
        </li>
        <li
          v-for="r in removed"
          :key="r.id"
          class="flex items-center gap-2 rounded-md bg-elevated px-3 py-1.5 text-sm text-muted"
        >
          <span class="flex-1 truncate">{{ t('presets.deleted', { name: r.name }) }}</span>
          <UButton
            :label="t('common.undo')"
            size="xs"
            color="neutral"
            variant="outline"
            @click="undoRemove(r.id)"
          />
        </li>
      </ul>
      <p
        v-if="notice"
        role="status"
        class="mt-3 text-sm"
        :class="notice.kind === 'error' ? 'text-error' : 'text-success'"
      >
        {{ notice.text }}
      </p>
    </template>
    <template #footer>
      <div class="flex w-full justify-between gap-2">
        <input
          ref="file"
          type="file"
          accept=".json,application/json"
          class="hidden"
          :aria-label="t('presets.import')"
          @change="importFile"
        />
        <UButton
          icon="i-lucide-upload"
          color="neutral"
          variant="outline"
          :label="t('presets.import')"
          @click="fileInput?.click()"
        />
        <UButton :label="t('common.done')" @click="open = false" />
      </div>
    </template>
  </UModal>
</template>
