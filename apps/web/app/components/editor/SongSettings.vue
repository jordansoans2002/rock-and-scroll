<script setup lang="ts">
import { DEFAULT_BREAK_RULES, songSlidesOf, type SongSettings } from '@rock-and-scroll/core'
import { sampleSetting } from '~/lib/sample-setting'
import { useEditorStore } from '~/stores/editor'

// Song settings, in the agreed order (docs/tech/ui.md#screen-layout): stanzas
// shown, layout, new slide at, fonts for each version, then "Style for this
// song". "Stanzas shown", the break rules and chorus repeat are kept on the
// song; the rest are samples so far.
const { t } = useI18n()
const editor = useEditorStore()

type Layout = 'stacked' | 'sideBySide' | 'lineByLine'
const layout = sampleSetting<Layout>('stacked')
const linesPerGroup = ref(1)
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

const fonts = ['Noto Sans Kannada', 'Noto Sans Devanagari', 'Noto Sans']

function fontFor(name: string) {
  if (/kannada/i.test(name)) return 'Noto Sans Kannada'
  if (/hindi|marathi/i.test(name)) return 'Noto Sans Devanagari'
  return 'Noto Sans'
}

const shown = computed(() => {
  const item = editor.selected
  if (!item) return []
  return item.shownVersions
    .map((id) => item.song.versions.find((v) => v.id === id))
    .filter((v) => v !== undefined)
    .map((v, i) => ({
      id: v.id,
      name: v.name,
      font: sampleSetting(fontFor(v.name)),
      size: sampleSetting(i === 0 ? 40 : 36),
      spacing: sampleSetting(1.1),
      bold: ref(false),
      italic: ref(false),
    }))
})

const style = {
  slideBackground: sampleSetting<string | null>('#000000', '#1E3A8A'),
  firstBox: sampleSetting<string | null>(null),
  secondBox: sampleSetting<string | null>(null),
  firstText: sampleSetting<string | null>('#FFFFFF'),
  secondText: sampleSetting<string | null>('#FDE047'),
  margins: sampleSetting(1.5),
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
        </div>
      </EditorSettingsGroup>

      <EditorSettingsGroup v-for="v in shown" :key="v.id" :title="v.name">
        <EditorSettingsRow
          :label="t('songSettings.font')"
          :changed="v.font.changed"
          @reset="v.font.reset"
        >
          <USelect v-model="v.font.value" :items="fonts" size="sm" class="w-44" />
        </EditorSettingsRow>
        <EditorSettingsRow
          :label="t('songSettings.size')"
          :changed="v.size.changed"
          @reset="v.size.reset"
        >
          <UInputNumber v-model="v.size.value" :min="8" size="sm" class="w-28" />
        </EditorSettingsRow>
        <EditorSettingsRow
          :label="t('songSettings.lineSpacing')"
          :changed="v.spacing.changed"
          @reset="v.spacing.reset"
        >
          <UInputNumber v-model="v.spacing.value" :min="0.8" :step="0.05" size="sm" class="w-28" />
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
