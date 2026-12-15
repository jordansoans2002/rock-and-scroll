<script setup lang="ts">
import type { SelectItem } from '@nuxt/ui'
import { asCentimetres, asHexColour, useSetting, type SettingView } from '~/composables/useSetting'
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

const aspectRatios = [
  { label: '16:9', value: '16:9' as const },
  { label: '4:3', value: '4:3' as const },
]
const alignments = computed(() => [
  { label: t('settings.left'), value: 'left' as const },
  { label: t('settings.centre'), value: 'center' as const },
  { label: t('settings.right'), value: 'right' as const },
])

/** Lines per slide and most lines: 0 (− pressed at 1, or typed) turns it off. */
const linesOrOff: SettingView<number | null> = {
  show: (n) => (typeof n === 'number' ? n : null),
  store: (n) => (n && n >= 1 ? n : null),
}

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
  maxLines: useSetting('maxLines', 'presentation', linesOrOff),
  linesPerSlide: useSetting('linesPerSlide', 'presentation', linesOrOff),
  gap: useSetting('gap', 'presentation', asCentimetres),
  stacking: useSetting('stacking', 'presentation'),
  textBackground: useSetting('textBackground', 'presentation'),
  textBackgroundColour: useSetting('textBackgroundColour', 'presentation', asHexColour),
  textBackgroundPadding: useSetting('textBackgroundPadding', 'presentation', asCentimetres),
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
  { label: t('settings.top'), value: 'top' as const },
  { label: t('settings.middle'), value: 'middle' as const },
  { label: t('settings.bottom'), value: 'bottom' as const },
])
// Lower thirds (docs/features/slides.md#styling): band and box need the
// stacked layout's "together".
type Stacking = 'halves' | 'together'
type TextBackground = 'area' | 'band' | 'box'
const stackings = computed(() => [
  { label: t('presentationSettings.halves'), value: 'halves' as const },
  { label: t('presentationSettings.together'), value: 'together' as const },
])
const shapes: TextBackground[] = ['area', 'band', 'box']
/** The background in use: band and box fall back to area with equal halves. */
const shapeInUse = computed<TextBackground>(() =>
  s.stacking.value === 'together' ? s.textBackground.value : 'area',
)

/**
 * Switching to equal halves while a band or box is picked switches the
 * background to area, with Undo.
 */
function setStacking(value: Stacking) {
  if (value === s.stacking.value) return
  const changes = editor.presentationSettings.changes
  const before = { stacking: changes.stacking, textBackground: changes.textBackground }
  const hadShape = shapeInUse.value !== 'area'
  s.stacking.value = value
  if (value !== 'halves' || !hadShape) return
  s.textBackground.value = 'area'
  toast.add({
    title: t('presentationSettings.backgroundToArea'),
    duration: 8000,
    actions: [
      {
        label: t('common.undo'),
        color: 'neutral',
        variant: 'outline',
        onClick: () => {
          for (const key of ['stacking', 'textBackground'] as const) {
            const value = before[key]
            if (value === undefined) editor.resetPresentationSetting(key)
            else editor.setPresentationSetting(key, value)
          }
        },
      },
    ],
  })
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
          <EditorSettingsSegmented
            v-model="s.aspect.value"
            :items="aspectRatios"
            :label="t('presentationSettings.aspectRatio')"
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
          <EditorSettingsSegmented
            v-model="s.alignment.value"
            :items="alignments"
            :label="t('presentationSettings.alignment')"
          />
        </EditorSettingsRow>
        <EditorSettingsRow
          :label="t('presentationSettings.verticalAlignment')"
          :changed="s.vertical.changed"
          @reset="s.vertical.reset"
        >
          <EditorSettingsSegmented
            v-model="s.vertical.value"
            :items="verticals"
            :label="t('presentationSettings.verticalAlignment')"
          />
        </EditorSettingsRow>
      </EditorSettingsGroup>

      <EditorSettingsGroup :title="t('presentationSettings.splitting')">
        <EditorSettingsRow
          :label="t('presentationSettings.linesPerSlide')"
          :changed="s.linesPerSlide.changed"
          @reset="s.linesPerSlide.reset"
        >
          <UInputNumber
            v-model="s.linesPerSlide.value"
            :aria-label="t('presentationSettings.linesPerSlide')"
            :min="0"
            :starting-value="1"
            :decrement-disabled="s.linesPerSlide.value === null"
            size="sm"
            class="w-28"
            :placeholder="t('presentationSettings.off')"
          />
        </EditorSettingsRow>
        <p class="pb-1 pl-4 text-xs text-muted">
          {{ t('presentationSettings.linesPerSlideHint') }}
        </p>
        <EditorSettingsRow
          :label="t('presentationSettings.maxLines')"
          :changed="s.maxLines.changed"
          @reset="s.maxLines.reset"
        >
          <UInputNumber
            v-model="s.maxLines.value"
            :aria-label="t('presentationSettings.maxLines')"
            :min="0"
            :starting-value="1"
            :decrement-disabled="s.maxLines.value === null"
            size="sm"
            class="w-28"
            :placeholder="t('presentationSettings.noLimit')"
          />
        </EditorSettingsRow>
        <p class="pb-1 pl-4 text-xs text-muted">{{ t('presentationSettings.maxLinesHint') }}</p>
      </EditorSettingsGroup>

      <EditorSettingsGroup :title="t('presentationSettings.twoVersions')">
        <EditorSettingsRow
          :label="t('presentationSettings.stackedLayout')"
          :changed="s.stacking.changed"
          @reset="s.stacking.reset"
        >
          <EditorSettingsSegmented
            :model-value="s.stacking.value"
            :items="stackings"
            :label="t('presentationSettings.stackedLayout')"
            @update:model-value="setStacking"
          />
        </EditorSettingsRow>
        <p class="pb-1 pl-4 text-xs text-muted">{{ t('presentationSettings.stackingHint') }}</p>
        <EditorSettingsRow
          :label="t('presentationSettings.gap')"
          :changed="s.gap.changed"
          @reset="s.gap.reset"
        >
          <UInputNumber
            v-model="s.gap.value"
            :aria-label="t('presentationSettings.gap')"
            :step="0.1"
            :min="0"
            size="sm"
            class="w-28"
            :format-options="{ style: 'unit', unit: 'centimeter' }"
          />
        </EditorSettingsRow>
      </EditorSettingsGroup>

      <EditorSettingsGroup :title="t('presentationSettings.textBackground')">
        <div class="flex items-center gap-2">
          <span
            class="size-2 shrink-0 rounded-full"
            :class="s.textBackground.changed ? 'bg-primary' : 'bg-transparent'"
          />
          <div
            role="radiogroup"
            :aria-label="t('presentationSettings.textBackground')"
            class="grid flex-1 grid-cols-3 gap-2"
          >
            <UTooltip
              v-for="shape in shapes"
              :key="shape"
              :text="t('presentationSettings.needsTogether')"
              :disabled="shape === 'area' || s.stacking.value === 'together'"
            >
              <button
                type="button"
                role="radio"
                :aria-checked="shapeInUse === shape"
                :disabled="shape !== 'area' && s.stacking.value !== 'together'"
                class="flex w-full cursor-pointer flex-col items-center gap-1.5 rounded-md border p-2 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:border-dashed disabled:opacity-50"
                :class="
                  shapeInUse === shape
                    ? 'border-primary bg-primary/10 font-semibold text-primary'
                    : 'border-default enabled:hover:bg-elevated'
                "
                @click="s.textBackground.value = shape"
              >
                <span
                  aria-hidden="true"
                  class="flex h-7 w-12 flex-col rounded-sm bg-accented p-0.5"
                  :class="
                    shape === 'area'
                      ? 'gap-0.5'
                      : shape === 'band'
                        ? 'justify-end'
                        : 'items-center justify-end'
                  "
                >
                  <template v-if="shape === 'area'">
                    <span class="flex-1 rounded-xs bg-inverted/80" />
                    <span class="flex-1 rounded-xs bg-inverted/80" />
                  </template>
                  <span v-else-if="shape === 'band'" class="h-2.5 w-full bg-inverted/80" />
                  <span v-else class="h-2.5 w-7 rounded-xs bg-inverted/80" />
                </span>
                {{ t(`presentationSettings.shape.${shape}`) }}
              </button>
            </UTooltip>
          </div>
          <UTooltip v-if="s.textBackground.changed" :text="t('settings.reset')">
            <UButton
              icon="i-lucide-rotate-ccw"
              size="xs"
              color="neutral"
              variant="ghost"
              :aria-label="`${t('settings.reset')}: ${t('presentationSettings.textBackground')}`"
              @click="s.textBackground.reset"
            />
          </UTooltip>
          <span v-else class="w-6 shrink-0" />
        </div>
        <p v-if="s.stacking.value !== 'together'" class="pt-1 pl-4 text-xs text-muted">
          {{ t('presentationSettings.needsTogether') }}
        </p>
        <template v-if="shapeInUse !== 'area'">
          <EditorSettingsRow
            :label="t('presentationSettings.colour')"
            :changed="s.textBackgroundColour.changed"
            @reset="s.textBackgroundColour.reset"
          >
            <EditorSettingsColor
              v-model="s.textBackgroundColour.value"
              :label="`${t('presentationSettings.textBackground')}: ${t('presentationSettings.colour')}`"
            />
          </EditorSettingsRow>
          <EditorSettingsRow
            :label="t('presentationSettings.padding')"
            :changed="s.textBackgroundPadding.changed"
            @reset="s.textBackgroundPadding.reset"
          >
            <UInputNumber
              v-model="s.textBackgroundPadding.value"
              :aria-label="`${t('presentationSettings.textBackground')}: ${t('presentationSettings.padding')}`"
              :step="0.1"
              :min="0"
              size="sm"
              class="w-28"
              :format-options="{ style: 'unit', unit: 'centimeter' }"
            />
          </EditorSettingsRow>
          <p class="pb-1 pl-4 text-xs text-muted">
            {{ t('presentationSettings.textBackgroundHint') }}
          </p>
        </template>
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
          v-if="shapeInUse === 'area'"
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
        <p v-else class="py-2 pl-4 text-xs text-muted">
          {{ t('presentationSettings.boxBackground') }}: {{ t('presentationSettings.areaOnly') }}
        </p>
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
