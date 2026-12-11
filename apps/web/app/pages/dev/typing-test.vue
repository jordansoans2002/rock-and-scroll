<script setup lang="ts">
// Temporary page for the Phase 1 typing test (docs/tech/lyrics-editor.md).
// Remove once the test is done. Its text is not translated, unlike real screens.
import { classifyLine } from '@rock-and-scroll/core'
import type { CursorPosition } from '~/components/LyricsEditor.vue'
import type { LineWarning } from '~/lib/lyrics-editor/decorations'

useHead({ title: 'Typing test' })

const SAMPLE = `[1]
ಯೇಸು ನನ್ನ ರಕ್ಷಕ
ಕ್ಷ ತ್ರ ಜ್ಞ ಶ್ರೀ ರ್ಯ ಕೃ
---
यीशु मेरा उद्धारकर्ता
क्ष त्र ज्ञ श्र र्य कृ

[Chorus]
chorus line {G}with a {D/F#}chord
`

// --- Text boxes -----------------------------------------------------------

const editor = useTemplateRef<{ goToLine: (line: number) => void }>('editor')
const editorText = ref('')
const plainText = ref('')
const editorCursor = ref<CursorPosition>({ line: 1, column: 0, offset: 0 })
const plainCursor = ref<CursorPosition>({ line: 1, column: 0, offset: 0 })
const warnAfter = ref(25)
const goTo = ref(1)

const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' })
function letterCount(text: string): number {
  let n = 0
  for (const _ of segmenter.segment(text)) n++
  return n
}

// Stand-in for real warnings (text too big for a slide): any lyrics line longer
// than the limit gets a wavy underline, so it shows up while typing.
const warnings = computed<LineWarning[]>(() =>
  editorText.value.split('\n').flatMap((text, i) => {
    if (classifyLine(text).kind !== 'text') return []
    const n = letterCount(text)
    return n > warnAfter.value
      ? [{ line: i + 1, message: `Test warning: ${n} letters, more than ${warnAfter.value}` }]
      : []
  }),
)

function cursorIn(text: string, offset: number): CursorPosition {
  const before = text.slice(0, offset)
  const lineStart = before.lastIndexOf('\n') + 1
  return { line: before.split('\n').length, column: offset - lineStart, offset }
}

function onPlainCursor(event: Event) {
  const el = event.target as HTMLTextAreaElement
  plainCursor.value = cursorIn(el.value, el.selectionStart)
}

function lineAt(text: string, line: number): string {
  return text.split('\n')[line - 1] ?? ''
}

function codePoints(text: string): string {
  return Array.from(text, (c) => c.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0'))
    .map((hex) => `U+${hex}`)
    .join(' ')
}

const identical = computed(() => editorText.value === plainText.value)

function insertSample() {
  editorText.value = SAMPLE
  plainText.value = SAMPLE
}

function clearBoth() {
  editorText.value = ''
  plainText.value = ''
}

// --- Event log ------------------------------------------------------------

interface LogEntry {
  ms: number
  box: 'editor' | 'plain'
  type: string
  inputType?: string
  data?: string | null
  composing?: boolean
  types?: string
}

const started = performance.now()
const log = ref<LogEntry[]>([])

// Entries are shown after the event has finished. Changing the page while the
// browser is still delivering a typed letter would re-render the plain text box
// with its old value before v-model reads the new one, losing the letter.
let pending: LogEntry[] = []
let flushTimer: ReturnType<typeof setTimeout> | undefined

function flushLog() {
  flushTimer = undefined
  const all = [...log.value, ...pending]
  pending = []
  log.value = all.length > 500 ? all.slice(-500) : all
}

function clearLog() {
  pending = []
  log.value = []
}

function record(box: LogEntry['box'], event: Event) {
  const entry: LogEntry = { ms: Math.round(performance.now() - started), box, type: event.type }
  if (event instanceof InputEvent) {
    entry.inputType = event.inputType
    entry.data = event.data
    entry.composing = event.isComposing
  } else if (event instanceof CompositionEvent) {
    entry.data = event.data
  } else if (event instanceof ClipboardEvent) {
    entry.types = [...(event.clipboardData?.types ?? [])].join(', ')
  }
  pending.push(entry)
  flushTimer ??= setTimeout(flushLog, 0)
}

const recentLog = computed(() => log.value.slice(-40).reverse())

// --- Checklist and report -------------------------------------------------

const RESULTS = ['Not tested', 'Works', 'Problem'] as const
type Result = (typeof RESULTS)[number]

const checklist = reactive<{ name: string; result: Result }[]>(
  [
    'Gboard (Android): Kannada',
    'Gboard (Android): Kannada, English-letters mode',
    'Gboard (Android): Hindi',
    'Gboard (Android): Hindi, English-letters mode',
    'Windows: Kannada keyboard',
    'Windows: Hindi keyboard',
    'Mac: Kannada keyboard',
    'Mac: Hindi keyboard',
    'Paste from WhatsApp',
    'Paste from a web page',
    'Paste from Word',
  ].map((name) => ({ name, result: 'Not tested' as Result })),
)
const notes = ref('')
const reportStatus = ref('')

function buildReport() {
  return {
    page: 'typing-test',
    at: new Date().toISOString(),
    userAgent: navigator.userAgent,
    checklist: checklist.map(({ name, result }) => ({ name, result })),
    notes: notes.value,
    identical: identical.value,
    editorText: editorText.value,
    plainText: plainText.value,
    editorCodePoints: codePoints(editorText.value),
    plainCodePoints: codePoints(plainText.value),
    log: [...log.value, ...pending],
  }
}

async function copyReport() {
  const text = JSON.stringify(buildReport(), null, 2)
  try {
    await navigator.clipboard.writeText(text)
    reportStatus.value = 'Report copied.'
  } catch {
    reportStatus.value = 'Copying isn’t allowed here; use Download instead.'
  }
}

function downloadReport() {
  const text = JSON.stringify(buildReport(), null, 2)
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  const a = document.createElement('a')
  a.href = url
  a.download = `typing-test-${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.json`
  a.click()
  URL.revokeObjectURL(url)
  reportStatus.value = 'Report downloaded.'
}
</script>

<template>
  <main class="mx-auto max-w-6xl space-y-8 p-4 sm:p-8">
    <header class="flex items-start justify-between gap-4">
      <div>
        <h1 class="text-2xl font-semibold">Typing test</h1>
        <p class="mt-1 max-w-3xl text-muted">
          Type or paste the same text in both boxes. The left box is the one the song editor will
          use; the right is a plain text box for comparison. Look for letters that are doubled,
          lost, out of order or joined wrongly, a cursor that jumps, and differences between the two
          boxes.
        </p>
      </div>
      <UColorModeButton />
    </header>

    <section class="flex flex-wrap items-end gap-3">
      <UButton label="Insert sample text" variant="soft" @click="insertSample" />
      <UButton label="Clear both" variant="soft" color="neutral" @click="clearBoth" />
      <UFormField label="Warn after (letters)">
        <UInputNumber v-model="warnAfter" :min="1" :max="200" class="w-32" />
      </UFormField>
      <UFormField label="Go to line">
        <div class="flex gap-2">
          <UInputNumber v-model="goTo" :min="1" class="w-28" />
          <UButton label="Go" variant="soft" color="neutral" @click="editor?.goToLine(goTo)" />
        </div>
      </UFormField>
      <UBadge
        :color="identical ? 'success' : 'warning'"
        variant="subtle"
        size="lg"
        :label="identical ? 'Both boxes hold identical text' : 'The boxes differ'"
      />
    </section>

    <section class="grid gap-6 md:grid-cols-2">
      <div
        class="space-y-2"
        @beforeinput.capture="record('editor', $event)"
        @input.capture="record('editor', $event)"
        @compositionstart.capture="record('editor', $event)"
        @compositionupdate.capture="record('editor', $event)"
        @compositionend.capture="record('editor', $event)"
        @paste.capture="record('editor', $event)"
      >
        <h2 class="font-medium">Lyrics box (CodeMirror)</h2>
        <LyricsEditor
          ref="editor"
          v-model="editorText"
          :warnings="warnings"
          aria-label="Lyrics box"
          placeholder="Type lyrics here…"
          class="min-h-64"
          @cursor="editorCursor = $event"
        />
        <dl class="text-sm text-muted">
          <dt class="inline">Cursor:</dt>
          <dd class="inline">
            line {{ editorCursor.line }}, column {{ editorCursor.column }}, letters
            {{ letterCount(editorText) }}
          </dd>
        </dl>
        <p class="font-mono text-xs break-all text-dimmed">
          {{ codePoints(lineAt(editorText, editorCursor.line)) || '(empty line)' }}
        </p>
      </div>

      <div
        class="space-y-2"
        @beforeinput.capture="record('plain', $event)"
        @input.capture="record('plain', $event)"
        @compositionstart.capture="record('plain', $event)"
        @compositionupdate.capture="record('plain', $event)"
        @compositionend.capture="record('plain', $event)"
        @paste.capture="record('plain', $event)"
      >
        <h2 class="font-medium">Plain text box</h2>
        <textarea
          v-model="plainText"
          aria-label="Plain text box"
          placeholder="Type the same here…"
          class="block min-h-64 w-full rounded-md border border-accented bg-default px-3 py-2 leading-relaxed focus:outline-2 focus:outline-primary"
          @input="onPlainCursor"
          @keyup="onPlainCursor"
          @click="onPlainCursor"
          @select="onPlainCursor"
        />
        <dl class="text-sm text-muted">
          <dt class="inline">Cursor:</dt>
          <dd class="inline">
            line {{ plainCursor.line }}, column {{ plainCursor.column }}, letters
            {{ letterCount(plainText) }}
          </dd>
        </dl>
        <p class="font-mono text-xs break-all text-dimmed">
          {{ codePoints(lineAt(plainText, plainCursor.line)) || '(empty line)' }}
        </p>
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-lg font-medium">What to try with each keyboard</h2>
      <ul class="list-disc space-y-1 pl-6 text-sm">
        <li>Type a few lines, including joined letters (ಕ್ಷ, ಶ್ರೀ, क्ष, श्र) and vowel signs.</li>
        <li>Backspace in the middle of a word, and at the start of a line.</li>
        <li>Type on a line with a wavy underline (lower “Warn after” to make one).</li>
        <li>Type just after a chord like <code>{G}</code>, and inside a <code>[label]</code>.</li>
        <li>Undo and redo; select all and delete; move the cursor with arrow keys or taps.</li>
        <li>On phones: use word suggestions, and swipe typing if the keyboard has it.</li>
        <li>Paste the same text into both boxes and check they stay identical.</li>
      </ul>

      <div class="divide-y divide-default rounded-md border border-default">
        <div
          v-for="row in checklist"
          :key="row.name"
          class="flex flex-wrap items-center justify-between gap-2 px-3 py-2"
        >
          <span class="text-sm">{{ row.name }}</span>
          <USelect v-model="row.result" :items="[...RESULTS]" class="w-36" />
        </div>
      </div>

      <UFormField label="Notes (what went wrong, device, browser)">
        <UTextarea v-model="notes" :rows="3" class="w-full" />
      </UFormField>

      <div class="flex flex-wrap items-center gap-3">
        <UButton label="Copy report" @click="copyReport" />
        <UButton label="Download report" variant="soft" @click="downloadReport" />
        <span class="text-sm text-muted" role="status">{{ reportStatus }}</span>
      </div>
    </section>

    <section class="space-y-2">
      <div class="flex items-center justify-between">
        <h2 class="text-lg font-medium">Input events (latest first)</h2>
        <UButton label="Clear" size="xs" variant="ghost" color="neutral" @click="clearLog" />
      </div>
      <div class="max-h-80 overflow-auto rounded-md border border-default">
        <table class="w-full font-mono text-xs">
          <thead class="sticky top-0 bg-elevated text-left">
            <tr>
              <th class="px-2 py-1">ms</th>
              <th class="px-2 py-1">box</th>
              <th class="px-2 py-1">event</th>
              <th class="px-2 py-1">inputType</th>
              <th class="px-2 py-1">data</th>
              <th class="px-2 py-1">composing</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(e, i) in recentLog" :key="i" class="border-t border-default">
              <td class="px-2 py-0.5">{{ e.ms }}</td>
              <td class="px-2 py-0.5">{{ e.box }}</td>
              <td class="px-2 py-0.5">{{ e.type }}</td>
              <td class="px-2 py-0.5">{{ e.inputType ?? '' }}</td>
              <td class="px-2 py-0.5">{{ e.types ?? e.data ?? '' }}</td>
              <td class="px-2 py-0.5">{{ e.composing ?? '' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </main>
</template>
