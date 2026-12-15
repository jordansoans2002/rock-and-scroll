<script setup lang="ts">
import type { SplitterItem } from '@nuxt/ui'
import { useElementSize, useLocalStorage } from '@vueuse/core'
import { useEditorStore } from '~/stores/editor'
import { useRecentStore } from '~/stores/recent'
import { EDITOR_WIDTHS, type LeftPanel, type RightPanel } from '~/composables/useEditorLayout'

// The presentation editor's frame (docs/tech/ui.md#screen-layout): top bar,
// edge tabs with their panels, the selected song's lyrics, and the preview.
const { t } = useI18n()
const editor = useEditorStore()
const recent = useRecentStore()
const { label } = usePresentationLabel()
useHead({
  // The presentation's name or song titles first, so tabs can be told apart.
  title: () => {
    const { text, named } = label(editor.presentation)
    return named || editor.items.some((i) => i.title.trim())
      ? `${text} · ${t('app.name')}`
      : t('app.name')
  },
  // The editor fits the window exactly; its panels scroll inside themselves.
  // Without this, overlays such as Nuxt DevTools make the page scroll.
  htmlAttrs: { class: 'h-full overflow-hidden' },
})

// This tab's presentation after a refresh, or a blank one; My presets and the
// last used settings (docs/features/presentations.md#kept-on-this-device).
onMounted(() => void recent.start())
const { left, right, drawer, previewOpen, isPhone, openDrawer } = useEditorLayout()

// Phones: the preview minimises itself while the on-screen keyboard is open,
// without changing the remembered choice.
const keyboardOpen = useKeyboardOpen()
const phonePreviewOpen = computed({
  get: () => previewOpen.value && !keyboardOpen.value,
  set: (open: boolean) => (previewOpen.value = open),
})

const leftDrawerOpen = computed({
  get: () => drawer.value === 'left',
  set: (open: boolean) => (drawer.value = open ? 'left' : null),
})
const rightDrawerOpen = computed({
  get: () => drawer.value === 'right',
  set: (open: boolean) => (drawer.value = open ? 'right' : null),
})
const leftTab = computed({
  get: () => left.value ?? 'songs',
  set: (tab: LeftPanel) => (left.value = tab),
})
const rightTab = computed({
  get: () => right.value ?? 'song-settings',
  set: (tab: RightPanel) => (right.value = tab),
})
const rightDrawerTabs = computed(() => [
  { id: 'presentation-settings' as const, label: t('panels.short.presentationSettings') },
  { id: 'song-settings' as const, label: t('panels.short.songSettings') },
  { id: 'song-details' as const, label: t('panels.short.songDetails') },
])

const leftTabs = computed(() => [
  { id: 'presentations' as const, label: t('panels.presentations') },
  { id: 'songs' as const, label: t('panels.songs') },
])
const rightTabs = computed(() => [
  { id: 'presentation-settings' as const, label: t('panels.presentationSettings') },
  { id: 'song-settings' as const, label: t('panels.songSettings') },
  { id: 'song-details' as const, label: t('panels.songDetails') },
])

// The left panel's width, in px, remembered. It never squeezes the lyrics below
// one box: the room left for it depends on whether the right panel is open.
const leftWidth = useLocalStorage('wallwriting:left-panel-width', EDITOR_WIDTHS.leftPanel)
const columnsRow = useTemplateRef<HTMLElement>('columnsRow')
const { width: rowWidth } = useElementSize(columnsRow)
const leftMax = computed(() =>
  Math.min(
    EDITOR_WIDTHS.leftPanelMax,
    rowWidth.value -
      2 * EDITOR_WIDTHS.edgeTabs -
      EDITOR_WIDTHS.resizeHandle -
      (right.value ? EDITOR_WIDTHS.rightPanel : 0) -
      EDITOR_WIDTHS.centreMin,
  ),
)
const leftShown = computed(() =>
  Math.max(EDITOR_WIDTHS.leftPanelMin, Math.min(leftWidth.value, leftMax.value)),
)

// The split between lyrics and preview.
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

const slides = computed(() => editor.preview.slides)
</script>

<template>
  <div v-if="!recent.ready" class="h-dvh bg-default" />

  <div v-else-if="isPhone" class="flex h-dvh flex-col bg-default">
    <!-- Phone: the same panels, in drawers over the editor. -->
    <EditorTopBar phone @open-left="openDrawer('left')" @open-right="openDrawer('right')" />

    <main class="flex min-h-0 flex-1 flex-col">
      <EditorContinueBar />
      <EditorSongArea compact />
    </main>
    <div
      :class="
        phonePreviewOpen ? 'flex h-44 shrink-0 [@media(max-height:500px)]:h-28' : 'flex shrink-0'
      "
    >
      <EditorPreviewPanel
        :key="editor.selectedId ?? ''"
        v-model:open="phonePreviewOpen"
        :slides="slides"
        compact
      />
    </div>

    <EditorPhoneDrawer
      v-model:open="leftDrawerOpen"
      v-model:tab="leftTab"
      side="left"
      :title="t('panels.leftDrawer')"
      :tabs="leftTabs"
    >
      <template #top>
        <EditorLibraryButton block />
      </template>
      <EditorPresentationsPanel v-if="leftTab === 'presentations'" @picked="drawer = null" />
      <EditorSongsPanel v-else @picked="drawer = null" />
    </EditorPhoneDrawer>
    <EditorPhoneDrawer
      v-model:open="rightDrawerOpen"
      v-model:tab="rightTab"
      side="right"
      :title="t('panels.rightDrawer')"
      :tabs="rightDrawerTabs"
    >
      <KeepAlive>
        <EditorPresentationSettings v-if="rightTab === 'presentation-settings'" />
        <EditorSongSettings v-else-if="rightTab === 'song-settings'" />
        <EditorSongDetails v-else />
      </KeepAlive>
    </EditorPhoneDrawer>
  </div>

  <div v-else class="flex h-dvh flex-col bg-default">
    <EditorTopBar />

    <div ref="columnsRow" class="flex min-h-0 flex-1">
      <EditorEdgeTabs v-model="left" side="left" :label="t('panels.left')" :tabs="leftTabs" />

      <template v-if="left">
        <div
          :id="`panel-${left}`"
          class="flex shrink-0 border-r border-default"
          :style="{ width: `${leftShown}px` }"
        >
          <EditorPresentationsPanel v-if="left === 'presentations'" />
          <EditorSongsPanel v-else />
        </div>
        <EditorPanelResizer
          v-model="leftWidth"
          :min="EDITOR_WIDTHS.leftPanelMin"
          :max="leftMax"
          :label="t('panels.resize')"
        />
      </template>

      <main class="flex min-w-0 flex-1 flex-col">
        <EditorContinueBar />
        <USplitter
          id="editor-rows"
          orientation="vertical"
          :items="rows"
          auto-save-id="wallwriting:editor-rows"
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

      <aside
        v-if="right"
        :id="`panel-${right}`"
        class="shrink-0 border-l border-default bg-default"
        :style="{ width: `${EDITOR_WIDTHS.rightPanel}px` }"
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
