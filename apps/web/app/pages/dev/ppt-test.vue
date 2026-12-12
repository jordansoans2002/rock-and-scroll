<script setup lang="ts">
// Temporary page for the Phase 1 PPT milestone (docs/roadmap.md): downloads the
// same Kannada slide with the font embedded in different ways, to open in
// PowerPoint on Windows. Its text is not translated, unlike real screens.
import { buildFontTestFiles, FONT_TEST_LINES, type FontTestFile } from '@rock-and-scroll/core'

useHead({ title: 'PPT font test' })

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
        <h1 class="text-2xl font-semibold">PPT font test</h1>
        <p class="mt-1 text-muted">
          The same Kannada slide three times, with the font Noto Sans Kannada embedded in two
          different ways and once not at all. Open each in PowerPoint on Windows to find which way
          works.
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
        This is Noto Sans Kannada, drawn by the browser. If embedding works, PowerPoint shows the
        same shapes. If it doesn't, PowerPoint falls back to Nirmala UI, as in file 3.
      </p>
      <div class="noto-kannada space-y-2 rounded-md bg-black p-8 text-center text-4xl text-white">
        <p v-for="line in FONT_TEST_LINES" :key="line">{{ line }}</p>
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-lg font-medium">3. Check on Windows</h2>
      <ol class="list-decimal space-y-2 pl-6 text-sm">
        <li>
          Make sure the PC <strong>doesn't</strong> have Noto Sans Kannada installed: Settings →
          Personalization → Fonts, search “Noto”. If it's there, the test proves nothing.
        </li>
        <li>
          Open each file. Note whether PowerPoint says it
          <strong>needs repair</strong> or can't open it.
        </li>
        <li>
          Compare the Kannada text with the picture above and with file 3. File 3 shows what
          PowerPoint uses when the font is missing.
        </li>
        <li>Play the slide show (F5) and check the text again.</li>
        <li>Save the file, close it, reopen it, and check once more.</li>
        <li>Optional: try PowerPoint on a Mac or phone too.</li>
      </ol>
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
