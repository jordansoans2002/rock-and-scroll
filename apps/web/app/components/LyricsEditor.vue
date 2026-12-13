<script setup lang="ts">
import { defaultKeymap, history, historyKeymap } from '@codemirror/commands'
import { EditorSelection, EditorState } from '@codemirror/state'
import { EditorView, keymap, placeholder as placeholderExt } from '@codemirror/view'
import { lyricsDecorations, lyricsTheme, type LineWarning } from '~/lib/lyrics-editor/decorations'

export interface CursorPosition {
  /** 1-based line number. */
  line: number
  /** 0-based offset within the line, in UTF-16 code units. */
  column: number
  /** 0-based offset in the whole text. */
  offset: number
}

const props = withDefaults(
  defineProps<{
    /** The song's break marker; null when switched off. */
    breakMarker?: string | null
    warnings?: readonly LineWarning[]
    placeholder?: string
    ariaLabel?: string
  }>(),
  { breakMarker: undefined, warnings: () => [], placeholder: '', ariaLabel: undefined },
)

const model = defineModel<string>({ required: true })

const emit = defineEmits<{
  cursor: [position: CursorPosition]
}>()

const host = useTemplateRef<HTMLDivElement>('host')
let view: EditorView | undefined

function cursorOf(state: EditorState): CursorPosition {
  const offset = state.selection.main.head
  const line = state.doc.lineAt(offset)
  return { line: line.number, column: offset - line.from, offset }
}

onMounted(() => {
  view = new EditorView({
    parent: host.value!,
    state: EditorState.create({
      doc: model.value,
      extensions: [
        history(),
        keymap.of([...defaultKeymap, ...historyKeymap]),
        EditorView.lineWrapping,
        EditorView.contentAttributes.of({
          'aria-label': props.ariaLabel ?? '',
          'aria-multiline': 'true',
        }),
        placeholderExt(props.placeholder),
        lyricsDecorations({
          breakMarker: () => props.breakMarker,
          warnings: () => props.warnings,
        }),
        lyricsTheme,
        EditorView.updateListener.of((update) => {
          if (update.docChanged) model.value = update.state.doc.toString()
          if (update.docChanged || update.selectionSet) emit('cursor', cursorOf(update.state))
        }),
      ],
    }),
  })
})

// Text changed from outside (e.g. loading another song): replace the contents.
watch(model, (value) => {
  if (view && value !== view.state.doc.toString()) {
    view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: value } })
  }
})

// Warnings or the break marker changed without the text changing: redraw decorations.
watch(
  () => [props.warnings, props.breakMarker],
  () => view?.dispatch({}),
)

onBeforeUnmount(() => {
  view?.destroy()
  view = undefined
})

defineExpose({
  focus: () => view?.focus(),
  /** Moves the cursor to a line and scrolls it into view (used when a preview slide is clicked). */
  goToLine(lineNumber: number) {
    if (!view) return
    const line = view.state.doc.line(Math.min(Math.max(lineNumber, 1), view.state.doc.lines))
    view.dispatch({
      selection: EditorSelection.cursor(line.from),
      effects: EditorView.scrollIntoView(line.from, { y: 'center' }),
    })
    view.focus()
  },
})
</script>

<template>
  <div ref="host" class="lyrics-editor" />
</template>
