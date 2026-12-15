// Each tab has its own presentation (docs/tech/device-storage.md, decision 3).
// A tab holds a Web Lock named after the presentation it has open, so another
// tab can tell it's taken; tabs tell each other the Recent list changed over a
// BroadcastChannel. Where either is missing, every presentation counts as free.

const PREFIX = 'wallwriting:presentation:'
const TAB_KEY = 'wallwriting:tab-presentation'

let heldId: string | null = null
let release: (() => void) | null = null

/**
 * Takes the lock for a presentation, letting go of the one held before.
 * Waits up to `waitMs` (a reloading tab may still be letting go); false if
 * another tab has it.
 */
export async function holdPresentation(id: string, waitMs = 0): Promise<boolean> {
  if (heldId === id) return true
  const locks = typeof navigator === 'undefined' ? undefined : navigator.locks
  if (!locks) {
    heldId = id
    return true
  }
  const options: LockOptions =
    waitMs > 0 ? { signal: AbortSignal.timeout(waitMs) } : { ifAvailable: true }
  return new Promise<boolean>((resolve) => {
    locks
      .request(PREFIX + id, options, (lock) => {
        if (!lock) return resolve(false)
        release?.()
        heldId = id
        resolve(true)
        // Held until the next presentation is opened, or the tab closes.
        return new Promise<void>((done) => (release = done))
      })
      .catch(() => resolve(false))
  })
}

/** Presentations open in other tabs. */
export async function openInOtherTabs(): Promise<Set<string>> {
  const locks = typeof navigator === 'undefined' ? undefined : navigator.locks
  if (!locks) return new Set()
  const { held = [] } = await locks.query()
  return new Set(
    held
      .map((l) => l.name ?? '')
      .filter((name) => name.startsWith(PREFIX))
      .map((name) => name.slice(PREFIX.length))
      .filter((id) => id !== heldId),
  )
}

/** The presentation this tab had open: survives a refresh, not a new tab. */
export const tabPresentation = {
  get: () => sessionStorage.getItem(TAB_KEY),
  set: (id: string) => sessionStorage.setItem(TAB_KEY, id),
}

const UNLOAD_KEY = 'wallwriting:tab-unload-copy'

/**
 * The open presentation as it was when the page was left. Written at once,
 * because IndexedDB may not finish writing while a page unloads; read back
 * on the next load of this tab.
 */
export const unloadCopy = {
  take(): unknown {
    const text = sessionStorage.getItem(UNLOAD_KEY)
    sessionStorage.removeItem(UNLOAD_KEY)
    try {
      return text ? JSON.parse(text) : null
    } catch {
      return null
    }
  },
  put(copy: unknown) {
    try {
      sessionStorage.setItem(UNLOAD_KEY, JSON.stringify(copy))
    } catch {
      // Full: IndexedDB still has the copy from the last pause in typing.
    }
  },
}

let channel: BroadcastChannel | null = null

/** Tells other tabs the Recent list changed. */
export function announceRecentChanged() {
  channel?.postMessage('changed')
}

/** Calls `listener` when another tab changes the Recent list. */
export function onRecentChanged(listener: () => void) {
  if (typeof BroadcastChannel === 'undefined') return
  channel ??= new BroadcastChannel('wallwriting:recent')
  channel.addEventListener('message', listener)
}
