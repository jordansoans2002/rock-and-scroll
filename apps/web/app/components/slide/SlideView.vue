<script setup lang="ts">
import type { SlideBox, SlideLayout } from '@wallwriting/core'

// One slide, drawn from the layout core worked out (docs/tech/slide-rendering.md):
// at its size in points, one CSS pixel per point, then scaled to the width given.
// Line spacing is fixed in points, as in the PPT.
const props = defineProps<{ layout: SlideLayout; width: number }>()

const scale = computed(() => props.width / props.layout.width)

const JUSTIFY = { top: 'flex-start', middle: 'center', bottom: 'flex-end' } as const

function boxStyle(box: SlideBox) {
  return {
    left: `${box.x}px`,
    top: `${box.y}px`,
    width: `${box.width}px`,
    height: `${box.height}px`,
    justifyContent: JUSTIFY[box.anchor],
    textAlign: box.align,
    backgroundColor: box.background ? `#${box.background}` : undefined,
    color: `#${box.colour}`,
    fontFamily: `'${box.font}', 'Noto Sans', 'Noto Sans Kannada', 'Noto Sans Devanagari', sans-serif`,
    fontSize: `${box.size}px`,
    lineHeight: `${box.lineSpacing}px`,
    fontWeight: box.bold ? 700 : 400,
    fontStyle: box.italic ? 'italic' : 'normal',
  }
}
</script>

<template>
  <div
    class="relative overflow-hidden"
    :style="{ width: `${width}px`, height: `${(width * layout.height) / layout.width}px` }"
  >
    <div
      class="slide absolute top-0 left-0 origin-top-left"
      :style="{
        width: `${layout.width}px`,
        height: `${layout.height}px`,
        backgroundColor: `#${layout.background}`,
        transform: `scale(${scale})`,
      }"
    >
      <div
        v-for="(shape, i) in layout.shapes"
        :key="`shape-${i}`"
        class="absolute"
        :style="{
          left: `${shape.x}px`,
          top: `${shape.y}px`,
          width: `${shape.width}px`,
          height: `${shape.height}px`,
          backgroundColor: `#${shape.colour}`,
        }"
      />
      <div
        v-for="(box, i) in layout.boxes"
        :key="i"
        class="absolute flex flex-col"
        :style="boxStyle(box)"
        :lang="box.lang"
      >
        <p v-for="(line, j) in box.paragraphs" :key="j">{{ line }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Lines wrap if too long, as PowerPoint's text boxes do; line breaks come only
   from the lyrics (docs/tech/slide-rendering.md). */
.slide p {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
/* A gap line (fewer blank lines than start a new slide) keeps its height. */
.slide p:empty::before {
  content: '\00a0';
}
</style>
