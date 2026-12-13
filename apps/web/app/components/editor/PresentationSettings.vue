<script setup lang="ts">
import { asCentimetres, asHexColour, useSetting } from '~/composables/useSetting'
import { sampleSetting } from '~/lib/sample-setting'

// Presentation settings: the preset and how every slide looks
// (docs/tech/ui.md#screen-layout, docs/features/settings.md). The preset
// picker is a sample until My presets.
const { t } = useI18n()

type PresetId = 'appDefault' | 'sundayDark' | 'youthLight'
const preset = ref<PresetId>('sundayDark')
const presets = computed(() =>
  (['appDefault', 'sundayDark', 'youthLight'] satisfies PresetId[]).map((id) => ({
    label: t(`presentationSettings.presets.${id}`),
    value: id,
  })),
)
const alignments = computed(() => [
  { label: t('settings.left'), value: 'left' },
  { label: t('settings.centre'), value: 'center' },
  { label: t('settings.right'), value: 'right' },
])

// This presentation's changes for all songs, over the preset
// (docs/features/settings.md#settings-levels). Footer, blank slide between songs
// and fade come with the preset slide options.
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
  footer: sampleSetting(false),
  blankBetween: sampleSetting(true),
  fade: sampleSetting(true),
}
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
        v-model="preset"
        :items="presets"
        class="flex-1"
        :aria-label="t('presentationSettings.preset')"
      />
      <UTooltip :text="t('common.comingLater')">
        <span>
          <UButton color="neutral" variant="outline" disabled>
            {{ t('presentationSettings.savePreset') }}
          </UButton>
        </span>
      </UTooltip>
    </div>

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

      <EditorSettingsGroup :title="t('presentationSettings.extraSlides')">
        <EditorSettingsRow
          :label="t('presentationSettings.titleSlide')"
          :changed="s.titleSlide.changed"
          @reset="s.titleSlide.reset"
        >
          <USwitch
            v-model="s.titleSlide.value"
            :aria-label="t('presentationSettings.titleSlide')"
          />
        </EditorSettingsRow>
        <EditorSettingsRow
          :label="t('presentationSettings.footer')"
          :changed="s.footer.changed"
          @reset="s.footer.reset"
        >
          <USwitch v-model="s.footer.value" :aria-label="t('presentationSettings.footer')" />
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
      </EditorSettingsGroup>

      <EditorSettingsGroup :title="t('presentationSettings.display')">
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
