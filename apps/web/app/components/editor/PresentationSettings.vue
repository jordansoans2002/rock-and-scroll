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
  { label: t('settings.left'), value: 'left' as const, icon: 'i-lucide-align-left' },
  { label: t('settings.centre'), value: 'center' as const, icon: 'i-lucide-align-center' },
  { label: t('settings.right'), value: 'right' as const, icon: 'i-lucide-align-right' },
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
    smallest: useSetting('firstSmallest', 'presentation'),
    colour: useSetting('firstColour', 'presentation', asHexColour),
    box: useSetting('firstBoxBackground', 'presentation', asHexColour),
  },
  second: {
    size: useSetting('secondSize', 'presentation'),
    largest: useSetting('secondLargest', 'presentation'),
    smallest: useSetting('secondSmallest', 'presentation'),
    colour: useSetting('secondColour', 'presentation', asHexColour),
    box: useSetting('secondBoxBackground', 'presentation', asHexColour),
  },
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
  {
    label: t('settings.top'),
    value: 'top' as const,
    icon: 'i-lucide-align-vertical-justify-start',
  },
  {
    label: t('settings.middle'),
    value: 'middle' as const,
    icon: 'i-lucide-align-vertical-justify-center',
  },
  {
    label: t('settings.bottom'),
    value: 'bottom' as const,
    icon: 'i-lucide-align-vertical-justify-end',
  },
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

// The two versions' text settings, side by side: one row per setting, a
// column per version. Reset drops whichever of the two was changed.
type PositionKey = 'size' | 'largest' | 'smallest' | 'colour' | 'box'
function pair(key: PositionKey) {
  const both = [s.first[key], s.second[key]]
  return reactive({
    changed: computed(() => both.some((x) => x.changed)),
    reset: () => both.filter((x) => x.changed).forEach((x) => x.reset()),
  })
}
const pairs = {
  size: pair('size'),
  smallest: pair('smallest'),
  largest: pair('largest'),
  colour: pair('colour'),
  box: pair('box'),
}
const positions = computed(() => [
  {
    key: 'first' as const,
    short: t('presentationSettings.first'),
    title: t('presentationSettings.firstVersion'),
  },
  {
    key: 'second' as const,
    short: t('presentationSettings.second'),
    title: t('presentationSettings.secondVersion'),
  },
])

// What a closed group shows, and whether anything in it was changed.
const cm = (n: number) => t('presentationSettings.cmValue', { n })
const anyChanged = (...settings: { changed: boolean }[]) => settings.some((x) => x.changed)
const groups = computed(() => ({
  twoVersions: {
    summary: `${t(`presentationSettings.${s.stacking.value}`)} · ${t('presentationSettings.gapSummary', { gap: cm(s.gap.value) })}`,
    changed: anyChanged(s.stacking, s.gap),
  },
  lines: {
    summary: [
      s.linesPerSlide.value === null
        ? t('presentationSettings.notByLines')
        : t('presentationSettings.perSlide', { n: s.linesPerSlide.value }),
      s.maxLines.value !== null && t('presentationSettings.mostSummary', { n: s.maxLines.value }),
    ]
      .filter(Boolean)
      .join(' · '),
    changed: anyChanged(s.linesPerSlide, s.maxLines),
  },
  titleSlide: {
    summary: s.titleSlide.value ? t('common.on') : t('common.off'),
    changed: anyChanged(
      s.titleSlide,
      s.titleSize,
      s.titleColour,
      ...titleParts.map((p) => parts[p.key]),
    ),
  },
  footer: {
    summary: s.footer.value ? t('common.on') : t('common.off'),
    changed: anyChanged(
      s.footer,
      s.footerSize,
      s.footerColour,
      ...footerParts.map((p) => parts[p.key]),
    ),
  },
  textBackground: {
    summary:
      shapeInUse.value === 'area'
        ? t('presentationSettings.shape.area')
        : `${t(`presentationSettings.shape.${shapeInUse.value}`)} · ${s.textBackgroundColour.value ?? ''}`,
    changed: anyChanged(
      s.textBackground,
      s.textBackgroundColour,
      s.textBackgroundPadding,
      pairs.box,
    ),
  },
  more: {
    summary:
      [
        s.sectionLabel.value && t('presentationSettings.sectionLabel'),
        s.blankBetween.value && t('presentationSettings.blankBetween'),
        s.fade.value && t('presentationSettings.fade'),
      ]
        .filter(Boolean)
        .join(' · ') || t('common.none'),
    changed: anyChanged(s.sectionLabel, s.blankBetween, s.fade),
  },
}))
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
      </EditorSettingsGroup>

      <EditorSettingsGroup :title="t('presentationSettings.text')">
        <div class="flex items-center gap-2 pt-1 text-xs text-muted" aria-hidden="true">
          <span class="size-2 shrink-0" />
          <span class="flex-1" />
          <span v-for="p in positions" :key="p.key" class="w-16 text-center" :title="p.title">
            {{ p.short }}
          </span>
          <span class="w-6 shrink-0" />
        </div>
        <EditorSettingsRow
          :label="t('presentationSettings.fontSize')"
          :changed="pairs.size.changed"
          @reset="pairs.size.reset"
        >
          <UInputNumber
            v-for="p in positions"
            :key="p.key"
            v-model="s[p.key].size.value"
            :min="8"
            :increment="false"
            :decrement="false"
            size="sm"
            class="w-16"
            :class="s[p.key].size.changed && 'rounded-md ring-1 ring-primary'"
            :aria-label="`${p.title}: ${t('presentationSettings.fontSize')}`"
          />
        </EditorSettingsRow>
        <EditorSettingsRow
          :label="t('presentationSettings.largestSize')"
          :changed="pairs.largest.changed"
          :hint="t('presentationSettings.largestHint')"
          @reset="pairs.largest.reset"
        >
          <UInputNumber
            v-for="p in positions"
            :key="p.key"
            v-model="s[p.key].largest.value"
            :min="8"
            :increment="false"
            :decrement="false"
            size="sm"
            class="w-16"
            :class="s[p.key].largest.changed && 'rounded-md ring-1 ring-primary'"
            :aria-label="`${p.title}: ${t('presentationSettings.largestSize')}`"
          />
        </EditorSettingsRow>
        <EditorSettingsRow
          :label="t('presentationSettings.smallestSize')"
          :changed="pairs.smallest.changed"
          :hint="t('presentationSettings.smallestHint')"
          @reset="pairs.smallest.reset"
        >
          <UInputNumber
            v-for="p in positions"
            :key="p.key"
            v-model="s[p.key].smallest.value"
            :min="8"
            :increment="false"
            :decrement="false"
            size="sm"
            class="w-16"
            :class="s[p.key].smallest.changed && 'rounded-md ring-1 ring-primary'"
            :aria-label="`${p.title}: ${t('presentationSettings.smallestSize')}`"
          />
        </EditorSettingsRow>
        <EditorSettingsRow
          :label="t('presentationSettings.textColour')"
          :changed="pairs.colour.changed"
          @reset="pairs.colour.reset"
        >
          <EditorSettingsColor
            v-for="p in positions"
            :key="p.key"
            v-model="s[p.key].colour.value"
            compact
            :label="`${p.title}: ${t('presentationSettings.textColour')}`"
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

      <EditorSettingsGroup
        id="two-versions"
        :title="t('presentationSettings.twoVersions')"
        :summary="groups.twoVersions.summary"
        :changed="groups.twoVersions.changed"
      >
        <EditorSettingsRow
          :label="t('presentationSettings.stackedLayout')"
          :changed="s.stacking.changed"
          :hint="t('presentationSettings.stackingHint')"
          @reset="s.stacking.reset"
        >
          <EditorSettingsSegmented
            :model-value="s.stacking.value"
            :items="stackings"
            :label="t('presentationSettings.stackedLayout')"
            @update:model-value="setStacking"
          />
        </EditorSettingsRow>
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

      <EditorSettingsGroup
        id="text-background"
        :title="t('presentationSettings.textBackground')"
        :summary="groups.textBackground.summary"
        :changed="groups.textBackground.changed"
      >
        <div class="flex items-center gap-2 py-1">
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
              :text="
                shape !== 'area' && s.stacking.value !== 'together'
                  ? t('presentationSettings.needsTogether')
                  : t(`presentationSettings.shapeHint.${shape}`)
              "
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
        <p v-if="s.stacking.value !== 'together'" class="pb-1 pl-4 text-xs text-muted">
          {{ t('presentationSettings.needsTogether') }}
        </p>
        <template v-if="shapeInUse === 'area'">
          <div class="flex items-center gap-2 pt-1 text-xs text-muted" aria-hidden="true">
            <span class="size-2 shrink-0" />
            <span class="flex-1" />
            <span v-for="p in positions" :key="p.key" class="w-16 text-center" :title="p.title">
              {{ p.short }}
            </span>
            <span class="w-6 shrink-0" />
          </div>
          <EditorSettingsRow
            :label="t('presentationSettings.boxBackground')"
            :changed="pairs.box.changed"
            @reset="pairs.box.reset"
          >
            <EditorSettingsColor
              v-for="p in positions"
              :key="p.key"
              v-model="s[p.key].box.value"
              compact
              allow-none
              :label="`${p.title}: ${t('presentationSettings.boxBackground')}`"
            />
          </EditorSettingsRow>
        </template>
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
            :hint="t('presentationSettings.textBackgroundHint')"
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
        </template>
      </EditorSettingsGroup>

      <EditorSettingsGroup
        id="lines"
        :title="t('presentationSettings.lines')"
        :summary="groups.lines.summary"
        :changed="groups.lines.changed"
      >
        <EditorSettingsRow
          :label="t('presentationSettings.linesPerSlide')"
          :changed="s.linesPerSlide.changed"
          :hint="t('presentationSettings.linesPerSlideHint')"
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
        <EditorSettingsRow
          :label="t('presentationSettings.maxLines')"
          :changed="s.maxLines.changed"
          :hint="t('presentationSettings.maxLinesHint')"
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
      </EditorSettingsGroup>

      <EditorSettingsGroup
        id="title-slide"
        :title="t('presentationSettings.titleSlide')"
        :summary="groups.titleSlide.summary"
        :changed="groups.titleSlide.changed"
      >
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
        <EditorSettingsRow
          :disabled="!s.titleSlide.value"
          :label="t('presentationSettings.fontSize')"
          :changed="s.titleSize.changed"
          @reset="s.titleSize.reset"
        >
          <UInputNumber
            v-model="s.titleSize.value"
            :disabled="!s.titleSlide.value"
            :min="8"
            size="sm"
            class="w-28"
            :aria-label="`${t('presentationSettings.titleSlide')}: ${t('presentationSettings.fontSize')}`"
          />
        </EditorSettingsRow>
        <EditorSettingsRow
          :disabled="!s.titleSlide.value"
          :label="t('presentationSettings.textColour')"
          :changed="s.titleColour.changed"
          @reset="s.titleColour.reset"
        >
          <EditorSettingsColor
            v-model="s.titleColour.value"
            :disabled="!s.titleSlide.value"
            :label="`${t('presentationSettings.titleSlide')}: ${t('presentationSettings.textColour')}`"
          />
        </EditorSettingsRow>
        <EditorSettingsRow
          v-for="p in titleParts"
          :key="p.key"
          :disabled="!s.titleSlide.value"
          :label="t(`presentationSettings.part.${p.label}`)"
          :changed="parts[p.key].changed"
          @reset="parts[p.key].reset"
        >
          <USwitch
            v-model="parts[p.key].value"
            :disabled="!s.titleSlide.value"
            :aria-label="`${t('presentationSettings.titleSlide')}: ${t(`presentationSettings.part.${p.label}`)}`"
          />
        </EditorSettingsRow>
      </EditorSettingsGroup>

      <EditorSettingsGroup
        id="footer"
        :title="t('presentationSettings.footer')"
        :summary="groups.footer.summary"
        :changed="groups.footer.changed"
      >
        <EditorSettingsRow
          :label="t('presentationSettings.showFooter')"
          :changed="s.footer.changed"
          @reset="s.footer.reset"
        >
          <USwitch v-model="s.footer.value" :aria-label="t('presentationSettings.showFooter')" />
        </EditorSettingsRow>
        <EditorSettingsRow
          :disabled="!s.footer.value"
          :label="t('presentationSettings.fontSize')"
          :changed="s.footerSize.changed"
          @reset="s.footerSize.reset"
        >
          <UInputNumber
            v-model="s.footerSize.value"
            :disabled="!s.footer.value"
            :min="6"
            size="sm"
            class="w-28"
            :aria-label="`${t('presentationSettings.footer')}: ${t('presentationSettings.fontSize')}`"
          />
        </EditorSettingsRow>
        <EditorSettingsRow
          :disabled="!s.footer.value"
          :label="t('presentationSettings.textColour')"
          :changed="s.footerColour.changed"
          @reset="s.footerColour.reset"
        >
          <EditorSettingsColor
            v-model="s.footerColour.value"
            :disabled="!s.footer.value"
            :label="`${t('presentationSettings.footer')}: ${t('presentationSettings.textColour')}`"
          />
        </EditorSettingsRow>
        <EditorSettingsRow
          v-for="p in footerParts"
          :key="p.key"
          :disabled="!s.footer.value"
          :label="t(`presentationSettings.part.${p.label}`)"
          :changed="parts[p.key].changed"
          @reset="parts[p.key].reset"
        >
          <USwitch
            v-model="parts[p.key].value"
            :disabled="!s.footer.value"
            :aria-label="`${t('presentationSettings.footer')}: ${t(`presentationSettings.part.${p.label}`)}`"
          />
        </EditorSettingsRow>
      </EditorSettingsGroup>

      <EditorSettingsGroup
        id="more"
        :title="t('presentationSettings.extraSlides')"
        :summary="groups.more.summary"
        :changed="groups.more.changed"
      >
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
