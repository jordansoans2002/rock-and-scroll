<script setup lang="ts">
import { sampleSetting } from '~/lib/sample-setting'

// Presentation settings: the preset and how every slide looks
// (docs/tech/ui.md#screen-layout, docs/features/settings.md). Not yet
// connected to the slides; values are samples.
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
  { label: t('settings.centre'), value: 'centre' },
  { label: t('settings.right'), value: 'right' },
])

const s = {
  aspect: sampleSetting('16:9'),
  background: sampleSetting<string | null>('#000000'),
  margins: sampleSetting(1.5),
  alignment: sampleSetting('centre'),
  first: {
    size: sampleSetting(40),
    largest: sampleSetting(54),
    colour: sampleSetting<string | null>('#FFFFFF'),
    box: sampleSetting<string | null>(null),
  },
  second: {
    size: sampleSetting(36),
    largest: sampleSetting(48),
    colour: sampleSetting<string | null>('#FDE047'),
    box: sampleSetting<string | null>(null, '#27272A'),
  },
  smallest: sampleSetting(28),
  maxLines: sampleSetting(4),
  titleSlide: sampleSetting(true),
  footer: sampleSetting(false),
  blankBetween: sampleSetting(true),
  fade: sampleSetting(true),
}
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
          <USelect v-model="s.aspect.value" :items="['16:9', '4:3']" size="sm" class="w-28" />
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
          <USelect v-model="s.alignment.value" :items="alignments" size="sm" class="w-28" />
        </EditorSettingsRow>
      </EditorSettingsGroup>

      <EditorSettingsGroup v-for="v in versions" :key="v.key" :title="v.title">
        <EditorSettingsRow
          :label="t('presentationSettings.fontSize')"
          :changed="s[v.key].size.changed"
          @reset="s[v.key].size.reset"
        >
          <UInputNumber v-model="s[v.key].size.value" :min="8" size="sm" class="w-28" />
        </EditorSettingsRow>
        <EditorSettingsRow
          :label="t('presentationSettings.largestSize')"
          :changed="s[v.key].largest.changed"
          @reset="s[v.key].largest.reset"
        >
          <UInputNumber v-model="s[v.key].largest.value" :min="8" size="sm" class="w-28" />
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
          <UInputNumber v-model="s.smallest.value" :min="8" size="sm" class="w-28" />
        </EditorSettingsRow>
        <EditorSettingsRow
          :label="t('presentationSettings.maxLines')"
          :changed="s.maxLines.changed"
          @reset="s.maxLines.reset"
        >
          <UInputNumber v-model="s.maxLines.value" :min="1" size="sm" class="w-28" />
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
