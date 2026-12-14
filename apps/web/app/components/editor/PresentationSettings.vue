<script setup lang="ts">
import type { SelectItem } from '@nuxt/ui'
import { asCentimetres, asHexColour, useSetting } from '~/composables/useSetting'
import { useEditorStore } from '~/stores/editor'
import { usePresetsStore } from '~/stores/presets'

// Presentation settings: the preset and how every slide looks
// (docs/tech/ui.md#screen-layout, docs/features/settings.md).
const { t } = useI18n()

const toast = useToast()
const editor = useEditorStore()
const presetsStore = usePresetsStore()

// The preset picker: the app defaults, My presets, then the preset actions
// (docs/features/settings.md#presets).
const APP = '__app__'
const SAVE_NEW = '__save_new__'
const UPDATE = '__update__'
const MANAGE = '__manage__'

const saveOpen = ref(false)
const manageOpen = ref(false)

const presetItems = computed<SelectItem[]>(() => [
  { label: t('presets.appDefaults'), value: APP },
  ...presetsStore.sorted.map((p) => ({ label: p.name, value: p.id })),
  { type: 'separator' },
  { label: t('presets.saveAsNew'), value: SAVE_NEW, icon: 'i-lucide-plus' },
  ...(editor.preset && editor.hasChanges
    ? [
        {
          label: t('presets.update', { name: editor.preset.name }),
          value: UPDATE,
          icon: 'i-lucide-save',
        },
      ]
    : []),
  { label: t('presets.manage'), value: MANAGE, icon: 'i-lucide-settings-2' },
])

async function pickPreset(value: string) {
  if (value === SAVE_NEW) saveOpen.value = true
  else if (value === MANAGE) manageOpen.value = true
  else if (value === UPDATE) {
    const name = editor.preset?.name ?? ''
    await editor.updatePreset()
    toast.add({ title: t('presets.updated', { name }), icon: 'i-lucide-save' })
  } else {
    const id = value === APP ? null : value
    if (id === editor.presentationSettings.presetId) return
    // Choosing a preset drops this presentation's changes, with Undo.
    const hadChanges = editor.hasChanges
    const undo = editor.choosePreset(id)
    if (hadChanges) {
      toast.add({
        title: t('presets.changesDropped'),
        duration: 8000,
        actions: [{ label: t('common.undo'), color: 'neutral', variant: 'outline', onClick: undo }],
      })
    }
  }
}

const alignments = computed(() => [
  { label: t('settings.left'), value: 'left' },
  { label: t('settings.centre'), value: 'center' },
  { label: t('settings.right'), value: 'right' },
])

// This presentation's changes for all songs, over the preset
// (docs/features/settings.md#settings-levels).
const s = {
  aspect: useSetting('aspectRatio', 'presentation'),
  background: useSetting('background', 'presentation', asHexColour),
  margins: useSetting('margin', 'presentation', asCentimetres),
  alignment: useSetting('align', 'presentation'),
  vertical: useSetting('anchor', 'presentation'),
  first: {
    size: useSetting('firstSize', 'presentation'),
    largest: useSetting('firstLargest', 'presentation'),
    colour: useSetting('firstColour', 'presentation', asHexColour),
    box: useSetting('firstBoxBackground', 'presentation', asHexColour),
  },
  second: {
    size: useSetting('secondSize', 'presentation'),
    largest: useSetting('secondLargest', 'presentation'),
    colour: useSetting('secondColour', 'presentation', asHexColour),
    box: useSetting('secondBoxBackground', 'presentation', asHexColour),
  },
  smallest: useSetting('smallestSize', 'presentation'),
  maxLines: useSetting('maxLines', 'presentation'),
  titleSlide: useSetting('titleSlide', 'presentation'),
  titleSize: useSetting('titleSize', 'presentation'),
  titleColour: useSetting('titleColour', 'presentation', asHexColour),
  footer: useSetting('footer', 'presentation'),
  footerSize: useSetting('footerSize', 'presentation'),
  footerColour: useSetting('footerColour', 'presentation', asHexColour),
  sectionLabel: useSetting('sectionLabel', 'presentation'),
  blankBetween: useSetting('blankBetweenSongs', 'presentation'),
  fade: useSetting('fade', 'presentation'),
}

// What the title slide and the footer show, each on or off.
const titleParts = [
  { key: 'titleShowSongbook', label: 'songbook' },
  { key: 'titleShowCredits', label: 'credits' },
  { key: 'titleShowCopyright', label: 'copyright' },
] as const
const footerParts = [
  { key: 'footerShowTitle', label: 'songTitle' },
  { key: 'footerShowSongbook', label: 'songbook' },
  { key: 'footerShowCopyright', label: 'copyright' },
  { key: 'footerShowSlideNumber', label: 'slideNumber' },
] as const
const parts = Object.fromEntries(
  [...titleParts, ...footerParts].map((p) => [p.key, useSetting(p.key, 'presentation')]),
) as Record<
  (typeof titleParts)[number]['key'] | (typeof footerParts)[number]['key'],
  ReturnType<typeof useSetting<'footer'>>
>
const verticals = computed(() => [
  { label: t('settings.top'), value: 'top' },
  { label: t('settings.middle'), value: 'middle' },
  { label: t('settings.bottom'), value: 'bottom' },
])
const versions = computed(() => [
  { key: 'first' as const, title: t('presentationSettings.firstVersion') },
  { key: 'second' as const, title: t('presentationSettings.secondVersion') },
])
</script>

<template>
  <div class="flex h-full min-h-0 flex-col">
    <EditorPanelHeader
      :title="t('panels.presentationSettings')"
      :subtitle="t('presentationSettings.subtitle')"
    />
    <div class="flex shrink-0 gap-2 border-b border-default px-4 py-3">
      <USelect
        :model-value="editor.presentationSettings.presetId ?? APP"
        :items="presetItems"
        class="flex-1"
        :ui="{ content: 'min-w-fit' }"
        :aria-label="t('presentationSettings.preset')"
        @update:model-value="pickPreset($event as string)"
      />
    </div>
    <EditorSavePreset v-model:open="saveOpen" />
    <EditorManagePresets v-model:open="manageOpen" />

    <div class="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
      <EditorSettingsGroup :title="t('presentationSettings.slide')">
        <EditorSettingsRow
          :label="t('presentationSettings.aspectRatio')"
          :changed="s.aspect.changed"
          @reset="s.aspect.reset"
        >
          <USelect
            v-model="s.aspect.value"
            :items="['16:9', '4:3']"
            size="sm"
            class="w-28"
            :aria-label="t('presentationSettings.aspectRatio')"
          />
        </EditorSettingsRow>
        <EditorSettingsRow
          :label="t('presentationSettings.background')"
          :changed="s.background.changed"
          @reset="s.background.reset"
        >
          <EditorSettingsColor
            v-model="s.background.value"
            :label="t('presentationSettings.background')"
          />
        </EditorSettingsRow>
        <EditorSettingsRow
          :label="t('presentationSettings.margins')"
          :changed="s.margins.changed"
          @reset="s.margins.reset"
        >
          <UInputNumber
            v-model="s.margins.value"
            :aria-label="t('presentationSettings.margins')"
            :step="0.1"
            :min="0"
            size="sm"
            class="w-28"
            :format-options="{ style: 'unit', unit: 'centimeter' }"
          />
        </EditorSettingsRow>
        <EditorSettingsRow
          :label="t('presentationSettings.alignment')"
          :changed="s.alignment.changed"
          @reset="s.alignment.reset"
        >
          <USelect
            v-model="s.alignment.value"
            :items="alignments"
            size="sm"
            class="w-28"
            :aria-label="t('presentationSettings.alignment')"
          />
        </EditorSettingsRow>
        <EditorSettingsRow
          :label="t('presentationSettings.verticalAlignment')"
          :changed="s.vertical.changed"
          @reset="s.vertical.reset"
        >
          <USelect
            v-model="s.vertical.value"
            :items="verticals"
            size="sm"
            class="w-28"
            :aria-label="t('presentationSettings.verticalAlignment')"
          />
        </EditorSettingsRow>
      </EditorSettingsGroup>

      <EditorSettingsGroup v-for="v in versions" :key="v.key" :title="v.title">
        <EditorSettingsRow
          :label="t('presentationSettings.fontSize')"
          :changed="s[v.key].size.changed"
          @reset="s[v.key].size.reset"
        >
          <UInputNumber
            v-model="s[v.key].size.value"
            :min="8"
            size="sm"
            class="w-28"
            :aria-label="`${v.title}: ${t('presentationSettings.fontSize')}`"
          />
        </EditorSettingsRow>
        <EditorSettingsRow
          :label="t('presentationSettings.largestSize')"
          :changed="s[v.key].largest.changed"
          @reset="s[v.key].largest.reset"
        >
          <UInputNumber
            v-model="s[v.key].largest.value"
            :min="8"
            size="sm"
            class="w-28"
            :aria-label="`${v.title}: ${t('presentationSettings.largestSize')}`"
          />
        </EditorSettingsRow>
        <EditorSettingsRow
          :label="t('presentationSettings.textColour')"
          :changed="s[v.key].colour.changed"
          @reset="s[v.key].colour.reset"
        >
          <EditorSettingsColor
            v-model="s[v.key].colour.value"
            :label="t('presentationSettings.textColour')"
          />
        </EditorSettingsRow>
        <EditorSettingsRow
          :label="t('presentationSettings.boxBackground')"
          :changed="s[v.key].box.changed"
          @reset="s[v.key].box.reset"
        >
          <EditorSettingsColor
            v-model="s[v.key].box.value"
            allow-none
            :label="t('presentationSettings.boxBackground')"
          />
        </EditorSettingsRow>
      </EditorSettingsGroup>

      <EditorSettingsGroup :title="t('presentationSettings.limits')">
        <EditorSettingsRow
          :label="t('presentationSettings.smallestSize')"
          :changed="s.smallest.changed"
          @reset="s.smallest.reset"
        >
          <UInputNumber
            v-model="s.smallest.value"
            :min="8"
            size="sm"
            class="w-28"
            :aria-label="t('presentationSettings.smallestSize')"
          />
        </EditorSettingsRow>
        <EditorSettingsRow
          :label="t('presentationSettings.maxLines')"
          :changed="s.maxLines.changed"
          @reset="s.maxLines.reset"
        >
          <UInputNumber
            v-model="s.maxLines.value"
            :aria-label="t('presentationSettings.maxLines')"
            :min="1"
            size="sm"
            class="w-28"
            :placeholder="t('presentationSettings.noLimit')"
          />
        </EditorSettingsRow>
      </EditorSettingsGroup>

      <EditorSettingsGroup :title="t('presentationSettings.titleSlide')">
        <EditorSettingsRow
          :label="t('presentationSettings.showTitleSlide')"
          :changed="s.titleSlide.changed"
          @reset="s.titleSlide.reset"
        >
          <USwitch
            v-model="s.titleSlide.value"
            :aria-label="t('presentationSettings.showTitleSlide')"
          />
        </EditorSettingsRow>
        <template v-if="s.titleSlide.value">
          <EditorSettingsRow
            :label="t('presentationSettings.fontSize')"
            :changed="s.titleSize.changed"
            @reset="s.titleSize.reset"
          >
            <UInputNumber
              v-model="s.titleSize.value"
              :min="8"
              size="sm"
              class="w-28"
              :aria-label="`${t('presentationSettings.titleSlide')}: ${t('presentationSettings.fontSize')}`"
            />
          </EditorSettingsRow>
          <EditorSettingsRow
            :label="t('presentationSettings.textColour')"
            :changed="s.titleColour.changed"
            @reset="s.titleColour.reset"
          >
            <EditorSettingsColor
              v-model="s.titleColour.value"
              :label="`${t('presentationSettings.titleSlide')}: ${t('presentationSettings.textColour')}`"
            />
          </EditorSettingsRow>
          <EditorSettingsRow
            v-for="p in titleParts"
            :key="p.key"
            :label="t(`presentationSettings.part.${p.label}`)"
            :changed="parts[p.key].changed"
            @reset="parts[p.key].reset"
          >
            <USwitch
              v-model="parts[p.key].value"
              :aria-label="`${t('presentationSettings.titleSlide')}: ${t(`presentationSettings.part.${p.label}`)}`"
            />
          </EditorSettingsRow>
        </template>
      </EditorSettingsGroup>

      <EditorSettingsGroup :title="t('presentationSettings.footer')">
        <EditorSettingsRow
          :label="t('presentationSettings.showFooter')"
          :changed="s.footer.changed"
          @reset="s.footer.reset"
        >
          <USwitch v-model="s.footer.value" :aria-label="t('presentationSettings.showFooter')" />
        </EditorSettingsRow>
        <template v-if="s.footer.value">
          <EditorSettingsRow
            :label="t('presentationSettings.fontSize')"
            :changed="s.footerSize.changed"
            @reset="s.footerSize.reset"
          >
            <UInputNumber
              v-model="s.footerSize.value"
              :min="6"
              size="sm"
              class="w-28"
              :aria-label="`${t('presentationSettings.footer')}: ${t('presentationSettings.fontSize')}`"
            />
          </EditorSettingsRow>
          <EditorSettingsRow
            :label="t('presentationSettings.textColour')"
            :changed="s.footerColour.changed"
            @reset="s.footerColour.reset"
          >
            <EditorSettingsColor
              v-model="s.footerColour.value"
              :label="`${t('presentationSettings.footer')}: ${t('presentationSettings.textColour')}`"
            />
          </EditorSettingsRow>
          <EditorSettingsRow
            v-for="p in footerParts"
            :key="p.key"
            :label="t(`presentationSettings.part.${p.label}`)"
            :changed="parts[p.key].changed"
            @reset="parts[p.key].reset"
          >
            <USwitch
              v-model="parts[p.key].value"
              :aria-label="`${t('presentationSettings.footer')}: ${t(`presentationSettings.part.${p.label}`)}`"
            />
          </EditorSettingsRow>
        </template>
      </EditorSettingsGroup>

      <EditorSettingsGroup :title="t('presentationSettings.extraSlides')">
        <EditorSettingsRow
          :label="t('presentationSettings.sectionLabel')"
          :changed="s.sectionLabel.changed"
          @reset="s.sectionLabel.reset"
        >
          <USwitch
            v-model="s.sectionLabel.value"
            :aria-label="t('presentationSettings.sectionLabel')"
          />
        </EditorSettingsRow>
        <EditorSettingsRow
          :label="t('presentationSettings.blankBetween')"
          :changed="s.blankBetween.changed"
          @reset="s.blankBetween.reset"
        >
          <USwitch
            v-model="s.blankBetween.value"
            :aria-label="t('presentationSettings.blankBetween')"
          />
        </EditorSettingsRow>
        <EditorSettingsRow
          :label="t('presentationSettings.fade')"
          :changed="s.fade.changed"
          @reset="s.fade.reset"
        >
          <USwitch v-model="s.fade.value" :aria-label="t('presentationSettings.fade')" />
        </EditorSettingsRow>
      </EditorSettingsGroup>
    </div>
  </div>
</template>
