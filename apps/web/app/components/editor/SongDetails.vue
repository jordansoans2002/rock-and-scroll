<script setup lang="ts">
import type { SongDetails } from '@rock-and-scroll/core'
import { useEditorStore } from '~/stores/editor'

// Song details (docs/features/songs.md#details): songbooks, titles, credits and
// notes, kept on the presentation's copy of the song. Saving to a library comes
// with Phase 3.
const { t } = useI18n()
const editor = useEditorStore()

const details = computed(() => editor.selected?.song.details)
const titles = computed({
  get: () => editor.selected?.song.titles ?? [],
  set: (value: string[]) => {
    if (editor.selected) editor.selected.song.titles = value
  },
})

const songbooks = ['KH', 'EH']
const newSongbook = ref<string>()
const newNumber = ref('')

function addSongbook() {
  if (!details.value || !newSongbook.value || !newNumber.value.trim()) return
  details.value.songbooks.push({ songbook: newSongbook.value, number: newNumber.value.trim() })
  newNumber.value = ''
}

type TextDetail = Exclude<keyof SongDetails, 'songbooks' | 'notes'>
const fields: TextDetail[] = [
  'language',
  'lyricist',
  'composer',
  'translator',
  'singer',
  'copyright',
  'ccli',
  'key',
]
</script>

<template>
  <div class="flex h-full min-h-0 flex-col">
    <EditorPanelHeader :title="t('panels.songDetails')" :subtitle="t('songDetails.subtitle')" />

    <div v-if="details" class="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
      <EditorSettingsGroup :title="t('songDetails.songbooks')">
        <div v-if="details.songbooks.length" class="mb-2 flex flex-wrap gap-1.5">
          <UBadge
            v-for="(entry, i) in details.songbooks"
            :key="`${entry.songbook}-${entry.number}`"
            color="neutral"
            variant="subtle"
            size="lg"
            class="gap-1 pr-1"
          >
            {{ entry.songbook }} {{ entry.number }}
            <UButton
              icon="i-lucide-x"
              size="xs"
              color="neutral"
              variant="link"
              class="p-0"
              :aria-label="
                t('songDetails.removeSongbook', { entry: `${entry.songbook} ${entry.number}` })
              "
              @click="details.songbooks.splice(i, 1)"
            />
          </UBadge>
        </div>
        <form class="flex gap-1.5" @submit.prevent="addSongbook">
          <USelect
            v-model="newSongbook"
            :items="songbooks"
            :placeholder="t('songDetails.songbook')"
            size="sm"
            class="w-28"
            :aria-label="t('songDetails.songbook')"
          />
          <UInput
            v-model="newNumber"
            :placeholder="t('songDetails.numberInSongbook')"
            size="sm"
            class="min-w-0 flex-1"
            :aria-label="t('songDetails.numberInSongbook')"
          />
          <UButton type="submit" size="sm" color="neutral" variant="outline">
            {{ t('songDetails.add') }}
          </UButton>
        </form>
      </EditorSettingsGroup>

      <EditorSettingsGroup :title="t('songDetails.titles')">
        <p class="mb-1.5 text-xs text-muted">{{ t('songDetails.titlesHint') }}</p>
        <UInputTags
          v-model="titles"
          :placeholder="t('songDetails.addTitle')"
          class="w-full"
          :aria-label="t('songDetails.titles')"
        />
      </EditorSettingsGroup>

      <div class="mt-5">
        <div class="flex flex-col gap-2">
          <label v-for="f in fields" :key="f" class="flex items-center gap-2 text-sm">
            <span class="w-28 shrink-0 text-default">{{ t(`songDetails.${f}`) }}</span>
            <UInput v-model="details[f]" size="sm" class="min-w-0 flex-1" />
          </label>
        </div>
        <UFormField :label="t('songDetails.notes')" :help="t('songDetails.notesHint')" class="mt-3">
          <UTextarea v-model="details.notes" :rows="3" autoresize class="w-full" />
        </UFormField>
      </div>

      <UTooltip :text="t('common.comingLater')">
        <span class="mt-4 block">
          <UButton icon="i-lucide-save" color="neutral" variant="outline" block disabled>
            {{ t('songDetails.save') }}
          </UButton>
        </span>
      </UTooltip>

      <EditorSettingsGroup :title="t('songDetails.wholeSong')">
        <UTooltip :text="t('common.comingLater')">
          <UFieldGroup class="w-full">
            <UButton icon="i-lucide-library" block class="flex-1" disabled>
              {{ t('songDetails.saveSong', { library: t('topBar.appLibrary') }) }}
            </UButton>
            <UButton
              icon="i-lucide-chevron-down"
              disabled
              :aria-label="t('songDetails.saveSongOptions')"
            />
          </UFieldGroup>
        </UTooltip>
      </EditorSettingsGroup>
    </div>
  </div>
</template>
