<script setup lang="ts">
import type { SplitterItem } from '@nuxt/ui'
import { placeholderSlides } from '~/lib/preview/placeholder-slides'
import { useEditorStore } from '~/stores/editor'

// The presentation editor's frame (docs/tech/ui.md#screen-layout): top bar,
// edge tabs with their panels, the selected song's lyrics, and the preview.
const { t } = useI18n()
useHead({
  title: () => t('app.name'),
  // The editor fits the window exactly; its panels scroll inside themselves.
  // Without this, overlays such as Nuxt DevTools make the page scroll.
  htmlAttrs: { class: 'h-full overflow-hidden' },
})

const editor = useEditorStore()
const { left, right, previewOpen } = useEditorLayout()

const leftTabs = computed(() => [
  { id: 'presentations' as const, label: t('panels.presentations') },
  { id: 'songs' as const, label: t('panels.songs') },
])
const rightTabs = computed(() => [
  { id: 'presentation-settings' as const, label: t('panels.presentationSettings') },
  { id: 'song-settings' as const, label: t('panels.songSettings') },
  { id: 'song-details' as const, label: t('panels.songDetails') },
])

// Resizable: the left panel's width, and the split between lyrics and preview.
const columns = computed<SplitterItem[]>(() => [
  ...(left.value
    ? [
        {
          id: 'left',
          slot: 'left',
          order: 1,
          sizeUnit: 'px' as const,
          defaultSize: 260,
          minSize: 200,
          maxSize: 440,
        },
      ]
    : []),
  { id: 'centre', slot: 'centre', order: 2 },
])
const rows = computed<SplitterItem[]>(() => [
  { id: 'lyrics', slot: 'lyrics', order: 1 },
  ...(previewOpen.value
    ? [
        {
          id: 'preview',
          slot: 'preview',
          order: 2,
          sizeUnit: 'px' as const,
          defaultSize: 230,
          minSize: 140,
          maxSize: 560,
        },
      ]
    : []),
])

const slides = computed(() => placeholderSlides(editor.selected))
</script>

<template>
  <div class="flex h-dvh flex-col bg-default">
    <EditorTopBar />

    <div class="flex min-h-0 flex-1">
      <EditorEdgeTabs v-model="left" side="left" :label="t('panels.left')" :tabs="leftTabs" />

      <USplitter
        id="editor-columns"
        :items="columns"
        auto-save-id="rock-and-scroll:editor-columns"
        class="min-w-0 flex-1"
        :ui="{
          handle:
            'w-1 transition-colors hover:bg-primary/40 data-[resize-handle-state=drag]:bg-primary/60',
        }"
      >
        <template #left>
          <div :id="`panel-${left}`" class="flex h-full w-full border-r border-default">
            <EditorPresentationsPanel v-if="left === 'presentations'" />
            <EditorSongsPanel v-else />
          </div>
        </template>

        <template #centre>
          <main class="flex h-full w-full min-w-0 flex-col">
            <USplitter
              id="editor-rows"
              orientation="vertical"
              :items="rows"
              auto-save-id="rock-and-scroll:editor-rows"
              class="min-h-0 flex-1"
              :ui="{
                handle:
                  'h-1 transition-colors hover:bg-primary/40 data-[resize-handle-state=drag]:bg-primary/60',
              }"
            >
              <template #lyrics>
                <EditorSongArea />
              </template>
              <template #preview>
                <EditorPreviewPanel
                  :key="editor.selectedId ?? ''"
                  v-model:open="previewOpen"
                  :slides="slides"
                />
              </template>
            </USplitter>
            <EditorPreviewPanel v-if="!previewOpen" v-model:open="previewOpen" :slides="slides" />
          </main>
        </template>
      </USplitter>

      <aside
        v-if="right"
        :id="`panel-${right}`"
        class="w-88 shrink-0 border-l border-default bg-default"
      >
        <KeepAlive>
          <EditorPresentationSettings v-if="right === 'presentation-settings'" />
          <EditorSongSettings v-else-if="right === 'song-settings'" />
          <EditorSongDetails v-else />
        </KeepAlive>
      </aside>

      <EditorEdgeTabs v-model="right" side="right" :label="t('panels.right')" :tabs="rightTabs" />
    </div>
  </div>
</template>
