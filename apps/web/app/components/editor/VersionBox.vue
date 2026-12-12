<script setup lang="ts">
import type { SelectItem } from '@nuxt/ui'
import type { SongItem } from '@rock-and-scroll/core'
import { useEditorStore } from '~/stores/editor'

// One lyrics box. The dropdown above it picks which version it shows, so the
// order of versions is set here (docs/tech/ui.md#screen-layout).
const props = defineProps<{ item: SongItem; position: 0 | 1 }>()

const { t } = useI18n()
const editor = useEditorStore()

const NONE = '__none__'

const positionLabel = computed(() =>
  props.position === 0 ? t('editor.first') : t('editor.second'),
)

const versionId = computed({
  get: () => props.item.shownVersions[props.position] ?? NONE,
  set: (id: string) => editor.showVersion(props.item.id, props.position, id === NONE ? null : id),
})

const version = computed(() => props.item.song.versions.find((v) => v.id === versionId.value))

const options = computed<SelectItem[]>(() => [
  ...props.item.song.versions.map((v) => ({ label: v.name, value: v.id })),
  { label: t('common.none'), value: NONE },
  { type: 'separator' },
  { label: t('editor.newVersion'), value: '__new__', disabled: true },
  { label: t('editor.manageVersions'), value: '__manage__', disabled: true },
])
</script>

<template>
  <section
    class="version-box flex min-h-0 flex-col overflow-hidden rounded-md border border-accented bg-default focus-within:border-primary"
  >
    <header
      class="flex shrink-0 items-center gap-2 border-b border-default bg-elevated/50 px-2 py-1.5"
    >
      <span class="w-8 text-center text-xs font-medium text-muted @max-[764px]:hidden">
        {{ positionLabel }}
      </span>
      <USelect
        v-model="versionId"
        :items="options"
        size="sm"
        variant="ghost"
        class="min-w-40 font-semibold"
        :aria-label="t('editor.versionShown', { position: positionLabel })"
      />
    </header>

    <div class="min-h-0 flex-1 overflow-hidden">
      <LyricsEditor
        v-if="version"
        :key="version.id"
        v-model="version.lyrics"
        class="h-full"
        :placeholder="t('editor.lyricsPlaceholder')"
        :aria-label="t('editor.lyricsLabel', { version: version.name })"
      />
      <p v-else class="p-4 text-sm text-muted">{{ t('editor.chooseVersion') }}</p>
    </div>

    <footer
      class="flex shrink-0 items-center gap-2 border-t border-default bg-elevated/30 px-2 py-1.5"
    >
      <!-- Saving lyrics to the song: with the app library (Phase 3). -->
      <UTooltip :text="t('common.comingLater')">
        <span>
          <UButton icon="i-lucide-save" size="xs" color="neutral" variant="outline" disabled>
            {{ t('editor.saveLyrics') }}
          </UButton>
        </span>
      </UTooltip>
    </footer>
  </section>
</template>

<style scoped>
/* The box draws the border; the editor fills it and scrolls inside. */
.version-box :deep(.lyrics-editor),
.version-box :deep(.cm-editor) {
  height: 100%;
}
.version-box :deep(.cm-editor) {
  border: 0;
  border-radius: 0;
}
.version-box :deep(.cm-editor.cm-focused) {
  outline: none;
}
</style>
