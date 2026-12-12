<script setup lang="ts">
import { useEditorStore } from '~/stores/editor'

// The selected song: title bar, then a lyrics box for each version shown, side
// by side when the lyrics area has room for two boxes of 360 px. When it doesn't
// (side panels open, phones), 1st / 2nd tabs show one box at a time; the boxes
// are never stacked (docs/tech/ui.md#screen-layout). The width rule is the
// container query @min-[764px] below: 2 x 360 + gap + padding.
// `compact`: phones, with less padding and a smaller title box.
defineProps<{ compact?: boolean }>()

const { t } = useI18n()
const editor = useEditorStore()

// Which box the tabs show; kept while panels open and close.
const shownAlone = ref<0 | 1>(0)

function versionName(position: 0 | 1) {
  const item = editor.selected
  const id = item?.shownVersions[position]
  return item?.song.versions.find((v) => v.id === id)?.name ?? t('common.none')
}
</script>

<template>
  <div v-if="editor.selected" class="@container flex h-full min-h-0 w-full flex-col">
    <div class="shrink-0" :class="compact ? 'px-2 pt-2 pb-2' : 'px-4 pt-3 pb-2'">
      <UFormField :label="compact ? undefined : t('editor.titleLabel')">
        <UInput
          v-model="editor.selected.title"
          :size="compact ? 'lg' : 'xl'"
          class="w-full"
          :placeholder="t('editor.titlePlaceholder')"
          :aria-label="t('editor.titleLabel')"
        />
      </UFormField>
    </div>

    <div
      role="tablist"
      class="mb-2 grid shrink-0 grid-cols-2 overflow-hidden rounded-md border border-accented @min-[764px]:hidden"
      :class="compact ? 'mx-2' : 'mx-4'"
    >
      <button
        v-for="position in [0, 1] as const"
        :key="position"
        type="button"
        role="tab"
        :aria-selected="shownAlone === position"
        class="flex h-11 min-w-0 cursor-pointer items-center justify-center gap-1 px-2 text-sm"
        :class="
          shownAlone === position
            ? 'bg-primary/10 font-semibold text-primary shadow-[inset_0_-3px_0_var(--ui-primary)]'
            : 'text-muted'
        "
        @click="shownAlone = position"
      >
        <span class="shrink-0"
          >{{ position === 0 ? t('editor.first') : t('editor.second') }} ·</span
        >
        <span class="truncate">{{ versionName(position) }}</span>
      </button>
    </div>

    <div
      class="grid min-h-0 flex-1 auto-rows-fr grid-cols-1 gap-3 @min-[764px]:grid-cols-2"
      :class="compact ? 'px-2 pb-2' : 'px-4 pb-3'"
    >
      <div
        v-for="position in [0, 1] as const"
        :key="`${editor.selected.id}-${position}`"
        :class="shownAlone === position ? 'contents' : 'hidden @min-[764px]:contents'"
      >
        <EditorVersionBox :item="editor.selected" :position="position" />
      </div>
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
