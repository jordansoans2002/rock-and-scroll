import {
  breakRulesOf,
  canSet,
  detectSections as detect,
  isVersionNameTaken,
  nameForType,
  suggestVersionName,
  uniqueVersionName,
  versionNameFor,
  type DetectResult,
  type PartialSettings,
  type Presentation,
  type PresentationSettings,
  type SettingKey,
  type Settings,
  type SettingsContext,
  type SongItem,
  type SongVersion,
  type VersionNameSuggestion,
  type VersionType,
} from '@wallwriting/core'
import { newId } from '~/lib/id'
import { browserMeasurer, fontsVersion } from '~/lib/measure'
import { previewSong } from '~/lib/preview/slides'
import { storage } from '~/lib/storage'
import { usePresetsStore } from '~/stores/presets'
import { defineStore } from 'pinia'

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

/** A blank presentation: one empty song, ready to type in. */
export function blankPresentation(settings?: PresentationSettings): Presentation {
  return {
    id: newId(),
    name: '',
    items: [emptyItem()],
    settings: settings ? structuredClone(toRaw(settings)) : { presetId: null, changes: {} },
  }
}

/**
 * The presentation being edited. Which one is open, and keeping it on the
 * device, is the recent store's job (stores/recent.ts).
 */
export const useEditorStore = defineStore('editor', () => {
  const presentation = ref(blankPresentation())
  const selectedId = ref<string | null>(presentation.value.items[0]?.id ?? null)

  const items = computed(() => presentation.value.items)
  const selected = computed(() => items.value.find((i) => i.id === selectedId.value) ?? null)

  // Settings (docs/features/settings.md): the preset chosen, then this
  // presentation's changes for all songs, then each song's own.
  presentation.value.settings ??= { presetId: null, changes: {} }
  const presentationSettings = computed(
    () => (presentation.value.settings ??= { presetId: null, changes: {} }),
  )
  const presets = usePresetsStore()
  /** The chosen preset; null for the app defaults. */
  const preset = computed(() => presets.byId(presentationSettings.value.presetId) ?? null)
  const presetSettings = computed<PartialSettings>(() => preset.value?.settings ?? {})
  const hasChanges = computed(() => Object.keys(presentationSettings.value.changes).length > 0)

  /**
   * Chooses a preset (null for the app defaults). This presentation's changes
   * are dropped; returns a function that puts back what was there (for Undo).
   */
  function choosePreset(id: string | null): () => void {
    const before = structuredClone(toRaw(presentationSettings.value))
    presentation.value.settings = { presetId: id, changes: {} }
    return () => {
      presentation.value.settings = before
    }
  }

  /** Saves the preset and this presentation's changes as a new preset, and chooses it. */
  async function saveAsNewPreset(name: string) {
    const created = await presets.create(name, {
      ...presetSettings.value,
      ...presentationSettings.value.changes,
    })
    presentation.value.settings = { presetId: created.id, changes: {} }
  }

  /** Moves this presentation's changes into the chosen preset. */
  async function updatePreset() {
    const chosen = preset.value
    if (!chosen) return
    await presets.update(chosen.id, {
      settings: { ...chosen.settings, ...presentationSettings.value.changes },
    })
    presentationSettings.value.changes = {}
  }

  /**
   * Deletes a preset. If it's the chosen one, its settings become this
   * presentation's changes, so the slides stay as they were.
   */
  async function deletePreset(id: string): Promise<() => Promise<void>> {
    const before = structuredClone(toRaw(presentationSettings.value))
    if (before.presetId === id) {
      presentation.value.settings = {
        presetId: null,
        changes: { ...presetSettings.value, ...before.changes },
      }
    }
    const undo = await presets.remove(id)
    return async () => {
      await undo()
      presentation.value.settings = before
    }
  }

  // Last used settings (docs/tech/settings-model.md, decision 7): given to new
  // presentations, and kept as they change once the app has started.
  const restored = ref(false)
  async function lastUsedSettings(): Promise<PresentationSettings> {
    await presets.load()
    const last = await storage.lastUsedSettings()
    return {
      presetId: last && presets.byId(last.presetId) ? last.presetId : null,
      changes: last?.changes ?? {},
    }
  }

  /** Opens another presentation in the editor, with its selected song. */
  function replacePresentation(
    p: Presentation,
    selected: string | null,
    autoNamedIds: string[] = [],
  ) {
    p.settings ??= { presetId: null, changes: {} }
    // A preset deleted since: back to the app defaults, keeping its own changes.
    if (!presets.byId(p.settings.presetId)) p.settings.presetId = null
    presentation.value = p
    selectedId.value = p.items.some((i) => i.id === selected) ? selected : (p.items[0]?.id ?? null)
    autoNamed.value = new Set(autoNamedIds)
  }

  /** Removes every song and keeps the name and settings; returns a function that puts them back. */
  function clearSongs(): () => void {
    const before = presentation.value.items
    const wasSelected = selectedId.value
    const item = emptyItem()
    presentation.value.items = [item]
    selectedId.value = item.id
    return () => {
      presentation.value.items = before
      selectedId.value = wasSelected
    }
  }

  /** Asks the top bar to put the cursor in the presentation's name. */
  const renameRequests = ref(0)
  function requestRename() {
    renameRequests.value++
  }
  watch(
    () => presentation.value.settings,
    (settings) => {
      if (restored.value && settings) {
        void storage.saveLastUsedSettings({
          presetId: settings.presetId,
          changes: settings.changes,
        })
      }
    },
    { deep: true },
  )
  const context = computed<SettingsContext>(() => ({
    preset: presetSettings.value,
    presentation: presentationSettings.value.changes,
  }))

  /** A song's break marker, with the app's default when the song doesn't set one. */
  function breakMarkerOf(item: SongItem) {
    return breakRulesOf(item.song.settings).breakMarker
  }

  /** Changes a setting for all songs in this presentation. */
  function setPresentationSetting<K extends SettingKey>(key: K, value: Settings[K]) {
    if (canSet(key, 'presentation')) presentationSettings.value.changes[key] = value
  }

  /** Drops this presentation's change, back to the preset. */
  function resetPresentationSetting(key: SettingKey) {
    const changes = { ...presentationSettings.value.changes }
    Reflect.deleteProperty(changes, key)
    presentationSettings.value.changes = changes
  }

  /** Changes a setting for the selected song only, in this presentation ("Style for this song"). */
  function setSongStyle<K extends SettingKey>(key: K, value: Settings[K]) {
    const item = selected.value
    if (!item || !canSet(key, 'thisSong')) return
    item.settings = { ...item.settings, [key]: value }
  }

  /** Drops the selected song's change, back to the presentation's value. */
  function resetSongStyle(key: SettingKey) {
    const item = selected.value
    if (!item?.settings) return
    const settings = { ...item.settings }
    Reflect.deleteProperty(settings, key)
    item.settings = settings
  }

  /** The selected song's slides, laid out and checked for fit. Redone when fonts load. */
  const preview = computed(() => {
    void fontsVersion.value
    return previewSong(selected.value, context.value, browserMeasurer)
  })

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

  function findItem(itemId: string) {
    return items.value.find((i) => i.id === itemId)
  }

  function findVersion(itemId: string, versionId: string) {
    const item = findItem(itemId)
    const version = item?.song.versions.find((v) => v.id === versionId)
    return item && version ? { item, version } : null
  }

  /**
   * Picks the version shown first (0) or second (1); null shows nothing there.
   * Picking the version the other box shows swaps the two boxes.
   */
  function showVersion(itemId: string, position: 0 | 1, versionId: string | null) {
    const item = findItem(itemId)
    if (!item) return
    const other = position === 0 ? 1 : 0
    if (versionId !== null && item.shownVersions[other] === versionId) {
      item.shownVersions[other] = item.shownVersions[position]
    }
    item.shownVersions[position] = versionId
  }

  // Versions whose name still follows their lyrics: new versions, until the
  // user names them (docs/features/song-editor.md#adding-and-managing-versions).
  const autoNamed = ref(new Set<string>())

  function otherNames(item: SongItem, versionId: string) {
    return item.song.versions.filter((v) => v.id !== versionId).map((v) => v.name)
  }

  /** Adds an empty version and shows it in the given box. */
  function addVersion(itemId: string, position: 0 | 1, type: VersionType): SongVersion | null {
    const item = findItem(itemId)
    if (!item) return null
    const names = item.song.versions.map((v) => v.name)
    const version: SongVersion = {
      id: newId(),
      name: uniqueVersionName('New version', names),
      type,
      lyrics: '',
    }
    item.song.versions.push(version)
    autoNamed.value.add(version.id)
    showVersion(itemId, position, version.id)
    return version
  }

  /** For a version still named by the app: the name its lyrics suggest, or null otherwise. */
  function nameSuggestion(itemId: string, versionId: string): VersionNameSuggestion | null {
    const found = findVersion(itemId, versionId)
    if (!found || !autoNamed.value.has(versionId)) return null
    const { item, version } = found
    return suggestVersionName(version.lyrics, {
      type: version.type,
      breakMarker: breakMarkerOf(item),
      songLanguage: item.song.details.language,
      takenNames: otherNames(item, versionId),
    })
  }

  /** Renames a version still named by the app to what its lyrics suggest. */
  function followLyrics(itemId: string, versionId: string) {
    const suggestion = nameSuggestion(itemId, versionId)
    const found = findVersion(itemId, versionId)
    if (found && suggestion?.kind === 'name') found.version.name = suggestion.name
  }

  /**
   * Names a version after a language the user picked (for scripts used by
   * several languages), and sets the song's language if it isn't set.
   */
  function pickLanguage(itemId: string, versionId: string, language: string) {
    const found = findVersion(itemId, versionId)
    if (!found) return
    const { item, version } = found
    version.name = uniqueVersionName(
      versionNameFor(language, version.type),
      otherNames(item, versionId),
    )
    if (!item.song.details.language?.trim()) item.song.details.language = language
    autoNamed.value.delete(versionId)
  }

  /** Why a name can't be used, or null if it can. */
  function versionNameProblem(
    itemId: string,
    versionId: string,
    name: string,
  ): 'empty' | 'taken' | null {
    const item = findItem(itemId)
    if (!item) return null
    if (!name.trim()) return 'empty'
    return isVersionNameTaken(name, otherNames(item, versionId)) ? 'taken' : null
  }

  /** Renames a version; returns false, changing nothing, if the name can't be used. */
  function renameVersion(itemId: string, versionId: string, name: string): boolean {
    const found = findVersion(itemId, versionId)
    if (!found || versionNameProblem(itemId, versionId, name)) return false
    found.version.name = name.trim()
    autoNamed.value.delete(versionId)
    return true
  }

  /** Changes script / translation; a name that's a language gains or drops "(meaning)". */
  function setVersionType(itemId: string, versionId: string, type: VersionType) {
    const found = findVersion(itemId, versionId)
    if (!found || found.version.type === type) return
    const { item, version } = found
    version.type = type
    if (autoNamed.value.has(versionId)) return followLyrics(itemId, versionId)
    const renamed = nameForType(version.name, type)
    if (renamed) version.name = uniqueVersionName(renamed, otherNames(item, versionId))
  }

  /** Removes a version; returns a function that puts it back (for the Undo notice). */
  function removeVersion(itemId: string, versionId: string): () => void {
    const item = findItem(itemId)
    const at = item?.song.versions.findIndex((v) => v.id === versionId) ?? -1
    if (!item || at < 0) return () => {}
    const [removed] = item.song.versions.splice(at, 1)
    const shown = [...item.shownVersions] as typeof item.shownVersions
    item.shownVersions = shown.map((id) => (id === versionId ? null : id)) as typeof shown
    const wasAuto = autoNamed.value.delete(versionId)
    return () => {
      item.song.versions.splice(Math.min(at, item.song.versions.length), 0, removed!)
      item.shownVersions = shown
      if (wasAuto) autoNamed.value.add(versionId)
    }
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
    const found = findVersion(itemId, versionId)
    if (!found) return null
    const { item, version } = found
    const before = { lyrics: version.lyrics, repeatChorus: item.song.settings.repeatChorus }
    const result = detect(version.lyrics, breakMarkerOf(item))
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

  return {
    presentation,
    items,
    selectedId,
    selected,
    presentationSettings,
    preset,
    presetSettings,
    hasChanges,
    choosePreset,
    saveAsNewPreset,
    updatePreset,
    deletePreset,
    restored,
    lastUsedSettings,
    replacePresentation,
    clearSongs,
    renameRequests,
    requestRename,
    autoNamed,
    context,
    breakMarkerOf,
    setPresentationSetting,
    resetPresentationSetting,
    setSongStyle,
    resetSongStyle,
    preview,
    select,
    addSong,
    duplicateSong,
    removeSong,
    showVersion,
    addVersion,
    nameSuggestion,
    followLyrics,
    pickLanguage,
    versionNameProblem,
    renameVersion,
    setVersionType,
    removeVersion,
    detectSections,
  }
})
