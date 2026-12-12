<script setup lang="ts">
// Temporary page for the Phase 1 PPT milestone (docs/roadmap.md): downloads the
// same Kannada slide with the font embedded in different ways, to open in
// PowerPoint on Windows. Its text is not translated, unlike real screens.
import {
  buildFontTestFiles,
  FONT_TEST_FAMILY,
  FONT_TEST_LINES,
  type FontTestFile,
} from '@rock-and-scroll/core'

useHead({ title: 'PPT font test, round 3' })

const FONT_URL = '/fonts/noto-sans-kannada/NotoSansKannada-Regular.ttf'
const PPTX_TYPE = 'application/vnd.openxmlformats-officedocument.presentationml.presentation'

const files = ref<FontTestFile[]>([])
const error = ref('')

onMounted(async () => {
  try {
    const response = await fetch(FONT_URL)
    if (!response.ok) throw new Error(`Couldn't load the font (${response.status})`)
    files.value = buildFontTestFiles(new Uint8Array(await response.arrayBuffer()))
  } catch (e) {
    error.value = e instanceof Error ? e.message : String(e)
  }
})

function download(file: FontTestFile) {
  const url = URL.createObjectURL(new Blob([file.bytes as BlobPart], { type: PPTX_TYPE }))
  const a = document.createElement('a')
  a.href = url
  a.download = file.fileName
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
</script>

<template>
  <main class="mx-auto max-w-4xl space-y-8 p-4 sm:p-8">
    <header class="flex items-start justify-between gap-4">
      <div>
        <h1 class="text-2xl font-semibold">PPT font test, round 3</h1>
        <p class="mt-1 text-muted">
          Round 2 showed that embedding the font as EOT works. This round compares two EOT files:
          one with the font under its real name, Noto Sans Kannada, and one with it renamed to
          <strong>{{ FONT_TEST_FAMILY }}</strong>. File 3 has no font embedded, to show what
          PowerPoint uses otherwise.
        </p>
      </div>
      <UColorModeButton />
    </header>

    <section class="space-y-3">
      <h2 class="text-lg font-medium">1. Download the files</h2>
      <p v-if="error" class="text-error">{{ error }}</p>
      <p v-else-if="files.length === 0" class="text-muted">Building files…</p>
      <div v-else class="divide-y divide-default rounded-md border border-default">
        <div
          v-for="file in files"
          :key="file.fileName"
          class="flex flex-wrap items-center justify-between gap-3 px-3 py-2"
        >
          <div>
            <div class="font-medium">{{ file.fileName }}</div>
            <div class="text-sm text-muted">
              {{ file.label }} · {{ Math.round(file.bytes.length / 1024) }} KB
            </div>
          </div>
          <UButton label="Download" icon="i-lucide-download" @click="download(file)" />
        </div>
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-lg font-medium">2. How the text should look</h2>
      <p class="text-sm text-muted">
        This is the font drawn by the browser. If embedding works, PowerPoint shows the same shapes.
        If it doesn't, PowerPoint falls back to another Kannada font, as in file 3.
      </p>
      <div class="noto-kannada space-y-2 rounded-md bg-black p-8 text-center text-4xl text-white">
        <p v-for="line in FONT_TEST_LINES" :key="line">{{ line }}</p>
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-lg font-medium">3. Check on Windows</h2>
      <ol class="list-decimal space-y-3 pl-6 text-sm">
        <li>
          <strong>Check installed fonts.</strong> Settings → Personalization → Fonts, search “Noto”.
          Note whether Noto Sans Kannada is there: Office may have downloaded it during round 1.
        </li>
        <li>
          <strong>Open each file straight from Downloads</strong>, before clicking “Enable Editing”.
          Note how the text looks, and any box that appears (“downloading fonts”, “installing
          embedded fonts”, errors).
        </li>
        <li><strong>Enable Editing</strong>, then note the text and any box again.</li>
        <li>
          <strong>Font name.</strong> Click in the Kannada text and note the font name shown on the
          Home tab.
        </li>
        <li><strong>Slide show</strong> (F5): check the text again.</li>
        <li>
          <strong>Side by side.</strong> Put files 1 and 2 next to each other, or switch between
          their slide shows. Are the marks in exactly the same places? Compare both with the picture
          above.
        </li>
        <li>
          <strong>Close everything and reopen</strong> files 1 and 2: does either change from the
          first time?
        </li>
      </ol>
      <p class="text-sm">For each file and step, tell me one of:</p>
      <ul class="list-disc space-y-1 pl-6 text-sm">
        <li><strong>right</strong>: matches the picture above;</li>
        <li>
          <strong>fallback</strong>: looks like file 3 (if file 3 itself matches the picture, say
          so);
        </li>
        <li><strong>broken</strong>: marks out of place, boxes, or a repair message.</li>
      </ul>
    </section>
  </main>
</template>

<style>
@font-face {
  font-family: 'Noto Sans Kannada';
  src: url('/fonts/noto-sans-kannada/NotoSansKannada-Regular.ttf') format('truetype');
  font-display: block;
}

.noto-kannada {
  font-family: 'Noto Sans Kannada', sans-serif;
}
</style>
