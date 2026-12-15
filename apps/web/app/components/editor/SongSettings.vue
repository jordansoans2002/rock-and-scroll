<script setup lang="ts">
import {
  DEFAULT_BREAK_RULES,
  DEFAULT_SLIDE_STYLE,
  fontSizeFor,
  songSlidesOf,
  versionStyleOf,
  type SongSettings,
  type VersionTextSettings,
} from '@wallwriting/core'
import { asCentimetres, asHexColour, useSetting } from '~/composables/useSetting'
import { useEditorStore } from '~/stores/editor'

// Song settings, in the agreed order (docs/tech/ui.md#screen-layout): stanzas
// shown, layout, new slide at, fonts for each version, then "Style for this
// song". Everything except "Style for this song" is kept on the song; that
// section changes this song in this presentation only.
const { t } = useI18n()
const editor = useEditorStore()

type Layout = 'stacked' | 'sideBySide' | 'lineByLine'
const layouts: Layout[] = ['stacked', 'sideBySide', 'lineByLine']

/** A setting saved on the selected song, showing the default when the song doesn't set it. */
function songSetting<K extends keyof SongSettings>(key: K, fallback: NonNullable<SongSettings[K]>) {
  return computed({
    get: () => editor.selected?.song.settings[key] ?? fallback,
    set: (value: NonNullable<SongSettings[K]>) => {
      if (editor.selected) editor.selected.song.settings[key] = value
    },
  })
}

const useBreakMarker = songSetting('useBreakMarker', true)
// Shown as typed. While it's being typed, an empty marker counts as the
// default (core breakRulesOf); left empty, it switches the marker off and goes
// back to the default, ready for when it's switched on again.
const breakMarker = songSetting('breakMarker', '')

function breakMarkerDone() {
  if (breakMarker.value.trim() !== '') return
  useBreakMarker.value = false
  breakMarker.value = ''
}
const useBlankLines = songSetting('splitOnBlankLines', true)
const blankLines = songSetting('blankLines', DEFAULT_BREAK_RULES.blankLines ?? 1)
const repeatChorus = songSetting('repeatChorus', false)
const layout = songValue('layout', DEFAULT_SLIDE_STYLE.layout)
const linesPerGroup = songSetting('groupSize', DEFAULT_SLIDE_STYLE.groupSize)

/** A copy of an object without one key: the setting is no longer set at this level. */
function without<T extends object, K extends keyof T>(object: T, key: K): T {
  const copy = { ...object }
  Reflect.deleteProperty(copy, key)
  return copy
}

/**
 * A song setting with its "changed" mark: changed when the song sets it, and
 * reset drops back to the level below (docs/features/settings.md#settings-levels).
 */
function songValue<K extends keyof SongSettings>(key: K, below: NonNullable<SongSettings[K]>) {
  return reactive({
    value: computed({
      get: () => editor.selected?.song.settings[key] ?? below,
      set: (value: NonNullable<SongSettings[K]>) => {
        if (editor.selected) editor.selected.song.settings[key] = value
      },
    }),
    changed: computed(() => editor.selected?.song.settings[key] !== undefined),
    reset: () => {
      const song = editor.selected?.song
      if (song) song.settings = without(song.settings, key)
    },
  })
}

// Problems with the stanza selection, or with pairing the versions, shown under
// the selection.
const stanzaProblems = computed(() => {
  if (!editor.selected) return undefined
  const messages = songSlidesOf(editor.selected).warnings.map((w) => {
    if (w.kind === 'unknown-stanza') return t('songSettings.unknownStanza', { n: w.stanza })
    if (w.kind === 'invalid-selection') return t('songSettings.invalidStanza', { text: w.text })
    return t('songSettings.labelsDiffer')
  })
  return messages.length ? messages.join(' ') : undefined
})

const fonts = [
  'Noto Sans',
  'Noto Sans Kannada',
  'Noto Sans Devanagari',
  'Noto Sans Tamil',
  'Noto Sans Telugu',
  'Noto Sans Malayalam',
]

/** One text setting of a version, saved on the song, with its default when unset. */
function versionValue<K extends keyof VersionTextSettings>(
  versionId: string,
  key: K,
  below: () => NonNullable<VersionTextSettings[K]>,
) {
  const saved = () => editor.selected?.song.settings.versions?.[versionId]
  return reactive({
    value: computed({
      get: () => saved()?.[key] ?? below(),
      set: (value: NonNullable<VersionTextSettings[K]>) => {
        const song = editor.selected?.song
        if (!song) return
        song.settings.versions ??= {}
        song.settings.versions[versionId] = { ...song.settings.versions[versionId], [key]: value }
      },
    }),
    changed: computed(() => saved()?.[key] !== undefined),
    reset: () => {
      const versions = editor.selected?.song.settings.versions
      const entry = versions?.[versionId]
      if (versions && entry) versions[versionId] = without(entry, key)
    },
  })
}

// Text settings for each version shown, in the order shown.
const shown = computed(() => {
  const item = editor.selected
  if (!item) return []
  const count = item.shownVersions.filter((id) => id !== null).length
  return item.shownVersions.flatMap((id, i) => {
    const v = item.song.versions.find((x) => x.id === id)
    if (!v) return []
    // The default size is the position's; one version alone uses the first.
    const position = DEFAULT_SLIDE_STYLE.positions[count === 1 ? 0 : i]!
    const base = () => {
      const style = versionStyleOf({ ...item.song, settings: {} }, v.id)!
      return { ...style, size: fontSizeFor(style, position) }
    }
    return [
      {
        id: v.id,
        name: v.name,
        font: versionValue(v.id, 'font', () => base().font),
        size: versionValue(v.id, 'size', () => base().size),
        spacing: versionValue(v.id, 'lineSpacing', () => base().lineSpacing),
        bold: versionValue(v.id, 'bold', () => false),
        italic: versionValue(v.id, 'italic', () => false),
      },
    ]
  })
})

// Lines per slide comes from Presentation settings; shown with the other rules
// that split the song, and changed here for this song in this presentation only
// (docs/features/slides.md#splitting-lyrics-into-slides).
const linesPerSlide = useSetting('linesPerSlide', 'thisSong')
/** What the presentation uses, for turning it back on for this song. */
const presentationLines = useSetting('linesPerSlide', 'presentation')
const everyLines = computed({
  get: () => linesPerSlide.value !== null,
  set: (on: boolean) => {
    linesPerSlide.value = on ? (presentationLines.value ?? 2) : null
  },
})

// Style for this song: changes for this song in this presentation only, not saved.
const style = {
  slideBackground: useSetting('background', 'thisSong', asHexColour),
  firstBox: useSetting('firstBoxBackground', 'thisSong', asHexColour),
  secondBox: useSetting('secondBoxBackground', 'thisSong', asHexColour),
  firstText: useSetting('firstColour', 'thisSong', asHexColour),
  secondText: useSetting('secondColour', 'thisSong', asHexColour),
  margins: useSetting('margin', 'thisSong', asCentimetres),
}
</script>

<template>
  <div class="flex h-full min-h-0 flex-col">
    <EditorPanelHeader
      :title="t('panels.songSettings')"
      :subtitle="
        editor.selected
          ? t('songSettings.subtitle', { title: editor.selected.title || t('songs.untitled') })
          : undefined
      "
    />

    <div v-if="editor.selected" class="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
      <UFormField
        :label="t('songSettings.stanzas')"
        :help="t('songSettings.stanzasHint')"
        :error="stanzaProblems"
        class="mt-3"
      >
        <UInput
          v-model="editor.selected.stanzas"
          :placeholder="t('songSettings.stanzasPlaceholder')"
          class="w-full"
        />
      </UFormField>

      <EditorSettingsGroup :title="t('songSettings.layout')">
        <div
          role="radiogroup"
          :aria-label="t('songSettings.layout')"
          class="grid grid-cols-3 gap-2"
        >
          <button
            v-for="l in layouts"
            :key="l"
            type="button"
            role="radio"
            :aria-checked="layout.value === l"
            class="flex cursor-pointer flex-col items-center gap-1.5 rounded-md border p-2 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-primary"
            :class="
              layout.value === l
                ? 'border-primary bg-primary/10 font-semibold text-primary'
                : 'border-default hover:bg-elevated'
            "
            @click="layout.value = l"
          >
            <span
              aria-hidden="true"
              class="flex h-7 w-12 justify-center gap-1 rounded-sm bg-inverted/80 px-1.5"
              :class="l === 'sideBySide' ? 'flex-row items-center' : 'flex-col'"
            >
              <template v-if="l === 'stacked'">
                <span class="h-1 rounded-full bg-white" />
                <span class="h-1 rounded-full bg-yellow-300" />
              </template>
              <template v-else-if="l === 'sideBySide'">
                <span class="h-3 flex-1 rounded-xs bg-white" />
                <span class="h-3 flex-1 rounded-xs bg-yellow-300" />
              </template>
              <template v-else>
                <span class="h-0.5 rounded-full bg-white" />
                <span class="h-0.5 rounded-full bg-yellow-300" />
                <span class="h-0.5 rounded-full bg-white" />
                <span class="h-0.5 rounded-full bg-yellow-300" />
              </template>
            </span>
            {{ t(`songSettings.${l}`) }}
          </button>
        </div>
        <div
          v-if="layout.value === 'lineByLine'"
          class="mt-2 flex items-center justify-between gap-2 text-sm"
        >
          {{ t('songSettings.linesPerGroup') }}
          <UInputNumber v-model="linesPerGroup" :min="1" :max="4" size="sm" class="w-24" />
        </div>
      </EditorSettingsGroup>

      <EditorSettingsGroup :title="t('songSettings.newSlideAt')">
        <div class="flex flex-col gap-2.5 py-1 text-sm">
          <span class="flex items-center gap-2 text-muted">
            <UIcon name="i-lucide-check" class="size-4" />
            {{ t('songSettings.sectionLabels') }}
          </span>
          <div class="flex items-center gap-2">
            <UCheckbox v-model="useBreakMarker" :label="t('songSettings.breakMarker')" />
            <UInput
              v-model="breakMarker"
              :placeholder="DEFAULT_BREAK_RULES.breakMarker ?? undefined"
              size="sm"
              class="w-16 font-mono"
              :disabled="!useBreakMarker"
              :aria-label="t('songSettings.breakMarker')"
              @blur="breakMarkerDone"
            />
          </div>
          <div class="flex items-center gap-2">
            <UCheckbox v-model="useBlankLines" :label="t('songSettings.blankLines')" />
            <UInputNumber
              v-model="blankLines"
              :min="1"
              size="sm"
              class="w-20"
              :disabled="!useBlankLines"
              :aria-label="t('songSettings.blankLines')"
            />
            <span class="text-muted">{{ t('songSettings.inARow') }}</span>
          </div>
          <UCheckbox v-model="repeatChorus" :label="t('songSettings.repeatChorus')" />
          <div class="border-t border-dashed border-default pt-2">
            <div class="flex items-center gap-2">
              <span
                class="size-2 shrink-0 rounded-full"
                :class="linesPerSlide.changed ? 'bg-primary' : 'bg-transparent'"
                :title="linesPerSlide.changed ? t('settings.changed') : undefined"
              />
              <UCheckbox
                v-model="everyLines"
                :label="t('songSettings.everyNLines')"
                :ui="{ label: linesPerSlide.changed ? 'font-semibold' : '' }"
              />
              <UInputNumber
                v-model="linesPerSlide.value"
                :min="1"
                size="sm"
                class="w-20"
                :disabled="!everyLines"
                :placeholder="t('presentationSettings.off')"
                :aria-label="t('presentationSettings.linesPerSlide')"
              />
              <span class="flex-1 text-muted">{{ t('songSettings.lines') }}</span>
              <UTooltip v-if="linesPerSlide.changed" :text="t('settings.reset')">
                <UButton
                  icon="i-lucide-rotate-ccw"
                  size="xs"
                  color="neutral"
                  variant="ghost"
                  :aria-label="`${t('settings.reset')}: ${t('presentationSettings.linesPerSlide')}`"
                  @click="linesPerSlide.reset"
                />
              </UTooltip>
            </div>
            <p class="pl-4 text-xs text-muted">{{ t('songSettings.linesPerSlideHint') }}</p>
          </div>
        </div>
      </EditorSettingsGroup>

      <EditorSettingsGroup v-for="v in shown" :key="v.id" :title="v.name">
        <EditorSettingsRow
          :label="t('songSettings.font')"
          :changed="v.font.changed"
          @reset="v.font.reset"
        >
          <USelect
            v-model="v.font.value"
            :items="fonts"
            size="sm"
            class="w-44"
            :aria-label="`${v.name}: ${t('songSettings.font')}`"
          />
        </EditorSettingsRow>
        <EditorSettingsRow
          :label="t('songSettings.size')"
          :changed="v.size.changed"
          @reset="v.size.reset"
        >
          <UInputNumber
            v-model="v.size.value"
            :min="8"
            size="sm"
            class="w-28"
            :aria-label="`${v.name}: ${t('songSettings.size')}`"
          />
        </EditorSettingsRow>
        <EditorSettingsRow
          :label="t('songSettings.lineSpacing')"
          :changed="v.spacing.changed"
          @reset="v.spacing.reset"
        >
          <UInputNumber
            v-model="v.spacing.value"
            :min="0.8"
            :step="0.05"
            size="sm"
            class="w-28"
            :aria-label="`${v.name}: ${t('songSettings.lineSpacing')}`"
          />
        </EditorSettingsRow>
        <div class="flex justify-end gap-1 py-1 pr-8">
          <UButton
            icon="i-lucide-bold"
            size="sm"
            :color="v.bold.value ? 'primary' : 'neutral'"
            :variant="v.bold.value ? 'soft' : 'ghost'"
            :aria-label="t('songSettings.bold')"
            :aria-pressed="v.bold.value"
            @click="v.bold.value = !v.bold.value"
          />
          <UButton
            icon="i-lucide-italic"
            size="sm"
            :color="v.italic.value ? 'primary' : 'neutral'"
            :variant="v.italic.value ? 'soft' : 'ghost'"
            :aria-label="t('songSettings.italic')"
            :aria-pressed="v.italic.value"
            @click="v.italic.value = !v.italic.value"
          />
        </div>
      </EditorSettingsGroup>

      <UCollapsible class="mt-4 rounded-md border border-default" :default-open="false">
        <UButton
          color="neutral"
          variant="ghost"
          block
          trailing-icon="i-lucide-chevron-down"
          class="justify-between px-3 data-[state=open]:[&_.iconify]:rotate-180"
        >
          <span>
            {{ t('songSettings.styleForSong') }}
            <span class="font-normal text-muted">({{ t('songSettings.notSaved') }})</span>
          </span>
        </UButton>
        <template #content>
          <div class="px-3 pb-2">
            <p class="text-xs text-muted">{{ t('songSettings.styleHint') }}</p>
            <EditorSettingsRow
              :label="t('songSettings.slideBackground')"
              :changed="style.slideBackground.changed"
              @reset="style.slideBackground.reset"
            >
              <EditorSettingsColor
                v-model="style.slideBackground.value"
                :label="t('songSettings.slideBackground')"
              />
            </EditorSettingsRow>
            <EditorSettingsRow
              :label="t('songSettings.firstBox')"
              :changed="style.firstBox.changed"
              @reset="style.firstBox.reset"
            >
              <EditorSettingsColor
                v-model="style.firstBox.value"
                allow-none
                :label="t('songSettings.firstBox')"
              />
            </EditorSettingsRow>
            <EditorSettingsRow
              :label="t('songSettings.secondBox')"
              :changed="style.secondBox.changed"
              @reset="style.secondBox.reset"
            >
              <EditorSettingsColor
                v-model="style.secondBox.value"
                allow-none
                :label="t('songSettings.secondBox')"
              />
            </EditorSettingsRow>
            <EditorSettingsRow
              :label="t('songSettings.firstText')"
              :changed="style.firstText.changed"
              @reset="style.firstText.reset"
            >
              <EditorSettingsColor
                v-model="style.firstText.value"
                :label="t('songSettings.firstText')"
              />
            </EditorSettingsRow>
            <EditorSettingsRow
              :label="t('songSettings.secondText')"
              :changed="style.secondText.changed"
              @reset="style.secondText.reset"
            >
              <EditorSettingsColor
                v-model="style.secondText.value"
                :label="t('songSettings.secondText')"
              />
            </EditorSettingsRow>
            <EditorSettingsRow
              :label="t('presentationSettings.margins')"
              :changed="style.margins.changed"
              @reset="style.margins.reset"
            >
              <UInputNumber
                v-model="style.margins.value"
                :aria-label="t('presentationSettings.margins')"
                :step="0.1"
                :min="0"
                size="sm"
                class="w-28"
                :format-options="{ style: 'unit', unit: 'centimeter' }"
              />
            </EditorSettingsRow>
          </div>
        </template>
      </UCollapsible>

      <UTooltip :text="t('common.comingLater')">
        <span class="mt-4 block">
          <UButton icon="i-lucide-save" color="neutral" variant="outline" block disabled>
            {{ t('songSettings.save') }}
          </UButton>
        </span>
      </UTooltip>
    </div>
  </div>
</template>
