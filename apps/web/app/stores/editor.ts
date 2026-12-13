import { detectSections as detect, type DetectResult, type SongItem } from '@rock-and-scroll/core'
import { newId } from '~/lib/id'
import { defineStore } from 'pinia'
import { sampleRecent, samplePresentation, type RecentPresentation } from '~/lib/sample-data'

/** Copies an item with new ids, so the copy keeps its own versions and edits. */
function copyItem(item: SongItem): SongItem {
  const copy = structuredClone(toRaw(item))
  const ids = new Map<string, string>()
  copy.id = newId()
  copy.song.id = newId()
  for (const v of copy.song.versions) {
    const id = newId()
    ids.set(v.id, id)
    v.id = id
  }
  copy.shownVersions = copy.shownVersions.map((id) => (id ? (ids.get(id) ?? null) : null)) as [
    string | null,
    string | null,
  ]
  return copy
}

function emptyItem(): SongItem {
  return {
    kind: 'song',
    id: newId(),
    song: { id: newId(), titles: [], details: { songbooks: [] }, settings: {}, versions: [] },
    title: '',
    shownVersions: [null, null],
    stanzas: '',
  }
}

/** The presentation being edited. Sample songs until songs can be typed in and kept. */
export const useEditorStore = defineStore('editor', () => {
  const presentation = ref(samplePresentation())
  const recent = ref<RecentPresentation[]>(sampleRecent())
  const selectedId = ref<string | null>(presentation.value.items[0]?.id ?? null)

  const items = computed(() => presentation.value.items)
  const selected = computed(() => items.value.find((i) => i.id === selectedId.value) ?? null)

  function select(id: string) {
    selectedId.value = id
  }

  /** Adds an empty song after the selected one and selects it. */
  function addSong(): SongItem {
    const item = emptyItem()
    const at = items.value.findIndex((i) => i.id === selectedId.value)
    items.value.splice(at < 0 ? items.value.length : at + 1, 0, item)
    selectedId.value = item.id
    return item
  }

  function duplicateSong(id: string) {
    const at = items.value.findIndex((i) => i.id === id)
    if (at < 0) return
    const copy = copyItem(items.value[at]!)
    items.value.splice(at + 1, 0, copy)
    selectedId.value = copy.id
  }

  /** Removes a song at once; returns a function that puts it back (for the Undo notice). */
  function removeSong(id: string): () => void {
    const at = items.value.findIndex((i) => i.id === id)
    if (at < 0) return () => {}
    const [removed] = items.value.splice(at, 1)
    const wasSelected = selectedId.value === id
    if (wasSelected) selectedId.value = (items.value[at] ?? items.value[at - 1])?.id ?? null
    return () => {
      items.value.splice(Math.min(at, items.value.length), 0, removed!)
      if (wasSelected) selectedId.value = id
    }
  }

  /** Picks the version shown first (0) or second (1); null shows nothing there. */
  function showVersion(itemId: string, position: 0 | 1, versionId: string | null) {
    const item = items.value.find((i) => i.id === itemId)
    if (item) item.shownVersions[position] = versionId
  }

  /**
   * Detect sections in one version's lyrics. Removing repeated choruses also
   * switches chorus repeat on for the song (docs/features/song-editor.md#detect-sections).
   * Returns what changed and a function that undoes both (for the Undo notice).
   */
  function detectSections(
    itemId: string,
    versionId: string,
  ): { result: DetectResult; undo: () => void } | null {
    const item = items.value.find((i) => i.id === itemId)
    const version = item?.song.versions.find((v) => v.id === versionId)
    if (!item || !version) return null
    const before = { lyrics: version.lyrics, repeatChorus: item.song.settings.repeatChorus }
    const result = detect(version.lyrics)
    version.lyrics = result.text
    if (result.removedChoruses > 0) item.song.settings.repeatChorus = true
    return {
      result,
      undo() {
        version.lyrics = before.lyrics
        item.song.settings.repeatChorus = before.repeatChorus
      },
    }
  }

  function duplicateRecent(id: string) {
    const at = recent.value.findIndex((p) => p.id === id)
    const original = recent.value[at]
    if (!original) return
    recent.value.splice(at + 1, 0, { ...original, id: newId(), changed: new Date() })
  }

  function deleteRecent(id: string): () => void {
    const at = recent.value.findIndex((p) => p.id === id)
    if (at < 0) return () => {}
    const [removed] = recent.value.splice(at, 1)
    return () => recent.value.splice(Math.min(at, recent.value.length), 0, removed!)
  }

  return {
    presentation,
    recent,
    items,
    selectedId,
    selected,
    select,
    addSong,
    duplicateSong,
    removeSong,
    showVersion,
    detectSections,
    duplicateRecent,
    deleteRecent,
  }
})
