<script setup lang="ts">
import type { PlaceholderSlide } from '~/lib/preview/placeholder-slides'

// One slide, drawn at a fixed size in PowerPoint's units (points, 16:9 is
// 960 x 540) and scaled to the width given (docs/tech/slide-rendering.md).
// The colours and sizes are placeholders until the Settings feature.
const props = defineProps<{ slide: PlaceholderSlide; width: number }>()

const SLIDE_W = 960
const SLIDE_H = 540
const scale = computed(() => props.width / SLIDE_W)
</script>

<template>
  <div
    class="relative overflow-hidden"
    :style="{ width: `${width}px`, height: `${(width * SLIDE_H) / SLIDE_W}px` }"
  >
    <div
      class="slide absolute top-0 left-0 flex origin-top-left flex-col items-center justify-center gap-[24px] bg-black px-[48px] text-center"
      :style="{ width: `${SLIDE_W}px`, height: `${SLIDE_H}px`, transform: `scale(${scale})` }"
    >
      <template v-if="slide.kind === 'title'">
        <p class="text-[54px] leading-[1.15] font-semibold text-white">{{ slide.first[0] }}</p>
      </template>
      <template v-else>
        <div v-if="slide.first.length" class="text-[40px] leading-[1.2] text-white">
          <p v-for="(line, i) in slide.first" :key="i">{{ line }}</p>
        </div>
        <div v-if="slide.second.length" class="text-[36px] leading-[1.2] text-yellow-300">
          <p v-for="(line, i) in slide.second" :key="i">{{ line }}</p>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.slide {
  font-family: 'Noto Sans Kannada', 'Noto Sans', system-ui, sans-serif;
}
.slide p {
  white-space: nowrap;
}
/* A gap line (fewer blank lines than start a new slide) keeps its height. */
.slide p:empty::before {
  content: '\00a0';
}
</style>
