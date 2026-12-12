<script setup lang="ts">
import { useEditorStore } from '~/stores/editor'

// The selected song: title bar, then a lyrics box for each version shown,
// side by side when there's room and one above the other when narrow.
const { t } = useI18n()
const editor = useEditorStore()
</script>

<template>
  <div v-if="editor.selected" class="@container flex h-full min-h-0 w-full flex-col">
    <div class="shrink-0 px-4 pt-3 pb-2">
      <UFormField :label="t('editor.titleLabel')">
        <UInput
          v-model="editor.selected.title"
          size="xl"
          class="w-full"
          :placeholder="t('editor.titlePlaceholder')"
        />
      </UFormField>
    </div>
    <div class="grid min-h-0 flex-1 auto-rows-fr grid-cols-1 gap-3 px-4 pb-3 @2xl:grid-cols-2">
      <EditorVersionBox :key="`${editor.selected.id}-0`" :item="editor.selected" :position="0" />
      <EditorVersionBox :key="`${editor.selected.id}-1`" :item="editor.selected" :position="1" />
    </div>
  </div>
  <UEmpty
    v-else
    icon="i-lucide-music"
    :title="t('editor.noSong')"
    :description="t('editor.noSongHint')"
    class="m-4 flex-1"
  />
</template>
