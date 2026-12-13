<script setup lang="ts">
import { useElementSize } from '@vueuse/core'
import type { PreviewSlide } from '~/lib/preview/slides'

// The preview strip below the lyrics: every slide of the song, all the same size,
// with its section label underneath (docs/features/preview.md). The minimise
// button collapses it to a thin bar (docs/tech/ui.md#screen-layout).
// `compact`: phones, with smaller slides and touch-sized buttons.
const props = defineProps<{ slides: PreviewSlide[]; compact?: boolean }>()
const open = defineModel<boolean>('open', { required: true })

const { t } = useI18n()

const view = ref<'audience' | 'stage'>('audience')

// Stand-in until the preview follows the lyrics cursor (Preview feature):
// clicking a slide marks it as the current one.
const current = ref(0)
watch(
  () => props.slides,
  (now, before) => {
    if (now.length !== before?.length) current.value = Math.min(current.value, now.length - 1)
  },
)
const warningCount = computed(() => props.slides.filter((s) => s.warnings.length).length)

// Slides fill the strip's height, so dragging the divider makes them bigger.
const strip = useTemplateRef<HTMLElement>('strip')
const { height: stripHeight } = useElementSize(strip)
// Room for the label below and the selection ring above (pt-1).
const LABEL_SPACE = 32
const aspect = computed(() => {
  const layout = props.slides[0]?.layout
  return layout ? layout.width / layout.height : 16 / 9
})
const slideWidth = computed(() =>
  Math.max(props.compact ? 64 : 120, Math.round((stripHeight.value - LABEL_SPACE) * aspect.value)),
)

function labelOf(slide: PreviewSlide) {
  if (slide.kind === 'title') return t('preview.titleSlide')
  const label = slide.label || t('preview.start')
  return slide.continued ? t('preview.continued', { label }) : label
}

function show(which: 'audience' | 'stage') {
  view.value = which
  open.value = true
}
</script>

<template>
  <section
    :aria-label="t('preview.label')"
    class="flex w-full flex-col border-t border-default bg-muted/40"
    :class="open ? 'h-full min-h-0' : 'shrink-0'"
  >
    <div class="flex shrink-0 items-center gap-2 py-2" :class="compact ? 'px-2' : 'px-4'">
      <UFieldGroup :size="compact ? 'lg' : 'sm'">
        <UButton
          :color="open && view === 'audience' ? 'primary' : 'neutral'"
          :variant="open && view === 'audience' ? 'soft' : 'outline'"
          :aria-pressed="open && view === 'audience'"
          @click="show('audience')"
        >
          {{ t('preview.audience') }}
        </UButton>
        <!-- Stage preview: Phase 4. -->
        <UButton color="neutral" variant="outline" disabled>{{ t('preview.stage') }}</UButton>
      </UFieldGroup>
      <UBadge v-if="warningCount" color="warning" variant="soft" icon="i-lucide-triangle-alert">
        {{ t('preview.warnings', warningCount) }}
      </UBadge>
      <div class="flex-1" />
      <UTooltip v-if="open" :text="t('preview.minimise')">
        <UButton
          icon="i-lucide-minimize-2"
          color="neutral"
          variant="ghost"
          :size="compact ? 'lg' : 'sm'"
          :aria-label="t('preview.minimise')"
          @click="open = false"
        />
      </UTooltip>
    </div>

    <div
      v-if="open"
      ref="strip"
      class="flex min-h-0 flex-1 items-start overflow-x-auto pt-1 pb-2"
      :class="compact ? 'gap-2 px-2' : 'gap-3 px-4'"
    >
      <figure
        v-for="(slide, i) in slides"
        :key="slide.id"
        class="flex shrink-0 cursor-pointer flex-col items-center gap-1"
        @click="current = i"
      >
        <div
          class="relative rounded-sm"
          :class="i === current ? 'ring-3 ring-primary' : 'ring-1 ring-accented'"
        >
          <SlideView :layout="slide.layout" :width="slideWidth" />
          <UBadge
            v-if="slide.warnings.length"
            color="warning"
            variant="solid"
            size="sm"
            class="absolute top-1.5 right-1.5"
            :title="slide.warnings.map((w) => t(`preview.warning.${w}`)).join(' · ')"
          >
            {{ t(`preview.warning.${slide.warnings[0]}`) }}
          </UBadge>
        </div>
        <figcaption
          class="text-xs"
          :class="i === current ? 'font-semibold text-primary' : 'text-muted'"
        >
          {{ labelOf(slide) }}
        </figcaption>
      </figure>
      <p v-if="slides.length === 0" class="text-sm text-muted">{{ t('preview.empty') }}</p>
    </div>
  </section>
</template>
