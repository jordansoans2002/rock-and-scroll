import {
  continueCandidate,
  copiesToDrop,
  FORMAT_VERSION,
  isBlankPresentation,
  readRecoveryCopy,
  type Presentation,
  type RecoveryCopy,
} from '@wallwriting/core'
import { defineStore } from 'pinia'
import { newId } from '~/lib/id'
import { samplePresentation } from '~/lib/sample-data'
import { storage } from '~/lib/storage'
import {
  announceRecentChanged,
  holdPresentation,
  onRecentChanged,
  openInOtherTabs,
  tabPresentation,
  unloadCopy,
} from '~/lib/tabs'
import { blankPresentation, useEditorStore } from '~/stores/editor'
import { usePresetsStore } from '~/stores/presets'

/** How long after typing pauses the open presentation is written to the device. */
const SAVE_DELAY_MS = 500
/** How long a reloaded tab waits for its old page to let go of the presentation. */
const RELOAD_WAIT_MS = 1500

/**
 * Presentations kept on this device, so a refresh or navigating away doesn't
 * lose the open one (docs/features/presentations.md#kept-on-this-device).
 */
export const useRecentStore = defineStore('recent', () => {
  const editor = useEditorStore()

  /** False until the open presentation has been restored or started. */
  const ready = ref(false)
  /** The other presentations kept on this device, most recently changed first. */
  const others = ref<RecoveryCopy[]>([])
  /** Ids of presentations open in other tabs. */
  const openElsewhere = ref(new Set<string>())
  /** A recent presentation the blank one offers to continue; null when there's none. */
  const continueOffer = ref<RecoveryCopy | null>(null)

  // What was last written for the open presentation, so that selecting a song
  // or opening one doesn't count as a change.
  let written = { id: '', json: '', selectedId: null as string | null, changed: 0 }
  let timer: ReturnType<typeof setTimeout> | undefined

  async function refresh() {
    const [copies, elsewhere] = await Promise.all([storage.recoveryCopies(), openInOtherTabs()])
    const openId = editor.presentation.id
    others.value = copies
      .filter((c) => c.presentation.id !== openId)
      .sort((a, b) => b.changed - a.changed)
    openElsewhere.value = elsewhere
  }

  /** Keeps at most 5, dropping the ones changed longest ago that no tab has open. */
  async function trim() {
    const copies = await storage.recoveryCopies()
    const open = new Set([...(await openInOtherTabs()), editor.presentation.id])
    for (const id of copiesToDrop(copies, open)) await storage.deleteRecoveryCopy(id)
  }

  /** Writes the open presentation now, if it changed; a blank one is removed instead. */
  async function save() {
    clearTimeout(timer)
    timer = undefined
    if (!ready.value) return
    const p = editor.presentation
    if (isBlankPresentation(p)) {
      if (written.id === p.id && written.json) {
        await storage.deleteRecoveryCopy(p.id)
        written = { id: p.id, json: '', selectedId: null, changed: 0 }
        announceRecentChanged()
      }
      return
    }
    const json = JSON.stringify(p)
    const sameId = written.id === p.id
    if (sameId && json === written.json && editor.selectedId === written.selectedId) return
    const changed = sameId && json === written.json ? written.changed : Date.now()
    const isNew = !sameId || !written.json
    await storage.saveRecoveryCopy({
      presentation: p,
      changed,
      selectedId: editor.selectedId,
      autoNamed: [...editor.autoNamed],
      formatVersion: FORMAT_VERSION,
    })
    written = { id: p.id, json, selectedId: editor.selectedId, changed }
    if (isNew) {
      await trim()
      await refresh()
      announceRecentChanged()
    }
  }

  /** The open presentation as a copy to keep. */
  function currentCopy(): RecoveryCopy {
    const json = JSON.stringify(editor.presentation)
    const same = written.id === editor.presentation.id && json === written.json
    return {
      presentation: JSON.parse(json) as Presentation,
      changed: same ? written.changed : Date.now(),
      selectedId: editor.selectedId,
      autoNamed: [...editor.autoNamed],
      formatVersion: FORMAT_VERSION,
    }
  }

  /** Leaving the page: a copy kept at once for this tab, then the usual write. */
  function leaving() {
    if (!ready.value) return
    unloadCopy.put(currentCopy())
    void save()
  }

  /** This tab's copy from when the page was left, if newer than what IndexedDB has. */
  async function takeUnloadCopy(tabId: string): Promise<RecoveryCopy | null> {
    const left = readRecoveryCopy(unloadCopy.take())
    const stored = await storage.recoveryCopy(tabId)
    if (!left || left.presentation.id !== tabId || (stored && stored.changed > left.changed)) {
      return stored
    }
    if (isBlankPresentation(left.presentation)) {
      await storage.deleteRecoveryCopy(tabId)
      return null
    }
    await storage.saveRecoveryCopy(left)
    return left
  }

  function saveSoon() {
    clearTimeout(timer)
    timer = setTimeout(() => void save(), SAVE_DELAY_MS)
  }

  /** Puts a presentation in the editor and makes it this tab's. */
  function show(p: Presentation, copy?: RecoveryCopy) {
    clearTimeout(timer)
    timer = undefined
    editor.replacePresentation(p, copy?.selectedId ?? null, copy?.autoNamed)
    written = copy
      ? { id: p.id, json: JSON.stringify(p), selectedId: copy.selectedId, changed: copy.changed }
      : { id: p.id, json: '', selectedId: null, changed: 0 }
    tabPresentation.set(p.id)
  }

  async function showBlank() {
    const p = blankPresentation(await editor.lastUsedSettings())
    await holdPresentation(p.id)
    show(p)
  }

  /**
   * Opens the app: this tab's presentation after a refresh, otherwise a blank
   * one offering to continue the most recent. `?sample` starts with sample songs.
   */
  async function start() {
    if (ready.value) return
    // A restored presentation's preset is checked against My presets.
    await usePresetsStore().load()
    const tabId = tabPresentation.get()
    const copy = tabId ? await takeUnloadCopy(tabId) : null
    if (copy && (await holdPresentation(copy.presentation.id, RELOAD_WAIT_MS))) {
      show(copy.presentation, copy)
    } else if (new URL(location.href).searchParams.has('sample')) {
      const p = samplePresentation()
      p.settings = await editor.lastUsedSettings()
      await holdPresentation(p.id)
      show(p)
    } else {
      await showBlank()
      const copies = await storage.recoveryCopies()
      continueOffer.value = continueCandidate(copies, await openInOtherTabs(), Date.now())
    }
    editor.restored = true
    await refresh()
    ready.value = true

    watch(
      () => [editor.presentation, editor.selectedId],
      () => saveSoon(),
      { deep: true },
    )
    // Written at once when the tab is hidden or closed.
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') leaving()
      else void refresh()
    })
    window.addEventListener('pagehide', leaving)
    window.addEventListener('focus', () => void refresh())
    onRecentChanged(() => void refresh())
  }

  /** Opens a blank presentation; the open one stays in the list. */
  async function newPresentation() {
    await save()
    continueOffer.value = null
    await showBlank()
    await refresh()
    announceRecentChanged()
  }

  /** Opens a recent presentation; false if another tab has it open, or it's gone. */
  async function open(id: string): Promise<boolean> {
    await save()
    const copy = await storage.recoveryCopy(id)
    if (!copy || !(await holdPresentation(id))) {
      await refresh()
      return false
    }
    continueOffer.value = null
    show(copy.presentation, copy)
    await refresh()
    announceRecentChanged()
    return true
  }

  async function continueRecent() {
    const offer = continueOffer.value
    continueOffer.value = null
    if (offer) return open(offer.presentation.id)
    return false
  }

  function dismissContinue() {
    continueOffer.value = null
  }

  /** Copies a presentation into the list, without opening it. */
  async function duplicate(id: string) {
    await save()
    const copy = await storage.recoveryCopy(id)
    if (!copy) return
    copy.presentation.id = newId()
    // New song ids too, so the editor never takes a copy's songs for the original's.
    for (const item of copy.presentation.items) {
      const id = newId()
      if (copy.selectedId === item.id) copy.selectedId = id
      item.id = id
    }
    copy.changed = Date.now()
    await storage.saveRecoveryCopy(copy)
    await trim()
    await refresh()
    announceRecentChanged()
  }

  /**
   * Deletes a presentation. The open one is replaced by a blank presentation.
   * Returns a function that puts it back (for Undo); the open one is reopened.
   */
  async function remove(id: string): Promise<() => Promise<void>> {
    const isOpen = id === editor.presentation.id
    if (isOpen) {
      clearTimeout(timer)
      timer = undefined
    }
    const copy: RecoveryCopy | null = isOpen
      ? {
          presentation: structuredClone(toRaw(editor.presentation)),
          changed: Date.now(),
          selectedId: editor.selectedId,
          autoNamed: [...editor.autoNamed],
          formatVersion: FORMAT_VERSION,
        }
      : await storage.recoveryCopy(id)
    await storage.deleteRecoveryCopy(id)
    if (isOpen) await showBlank()
    await refresh()
    announceRecentChanged()
    return async () => {
      if (!copy) return
      await storage.saveRecoveryCopy(copy)
      if (isOpen) await open(id)
      else await refresh()
      announceRecentChanged()
    }
  }

  return {
    ready,
    others,
    openElsewhere,
    continueOffer,
    start,
    save,
    newPresentation,
    open,
    continueRecent,
    dismissContinue,
    duplicate,
    remove,
  }
})
