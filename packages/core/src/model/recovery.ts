// Presentations kept on the device so a refresh or navigating away doesn't lose
// them (docs/features/presentations.md#kept-on-this-device,
// docs/tech/device-storage.md, decision 3). Recovery, not saving.

import { FORMAT_VERSION } from '../version'
import type { Presentation } from './presentation'

/** How many presentations are kept on the device, the open one included. */
export const RECENT_KEPT = 5

/** How recent a presentation must be for the blank presentation to offer Continue. */
export const CONTINUE_WITHIN_MS = 12 * 60 * 60 * 1000

/** A presentation as kept on the device. */
export interface RecoveryCopy {
  presentation: Presentation
  /** When it was last changed, in ms since 1970. */
  changed: number
  /** The song that was selected, restored with it. */
  selectedId: string | null
  /** Versions whose name still follows their lyrics. */
  autoNamed: string[]
  formatVersion: number
}

/** True when nothing has been typed: no name, and no song with a title or lyrics. */
export function isBlankPresentation(p: Presentation): boolean {
  if (p.name.trim()) return false
  return p.items.every(
    (item) =>
      !item.title.trim() &&
      item.song.titles.every((t) => !t.trim()) &&
      item.song.versions.every((v) => !v.lyrics.trim()),
  )
}

/** What a presentation is called before it's named: its first song titles, and how many more. */
export function presentationTitles(p: Presentation, shown = 2): { titles: string[]; more: number } {
  const all = p.items
    .map((item) => item.title.trim() || item.song.titles.find((t) => t.trim())?.trim() || '')
    .filter(Boolean)
  return { titles: all.slice(0, shown), more: Math.max(0, all.length - shown) }
}

/**
 * Which copies to drop so that at most `keep` are kept: the ones changed longest
 * ago, never one that's open in a tab.
 */
export function copiesToDrop(
  copies: readonly Pick<RecoveryCopy, 'presentation' | 'changed'>[],
  openIds: ReadonlySet<string>,
  keep = RECENT_KEPT,
): string[] {
  const newestFirst = [...copies].sort((a, b) => b.changed - a.changed)
  let extra = newestFirst.length - keep
  const drop: string[] = []
  for (let i = newestFirst.length - 1; i >= 0 && extra > 0; i--) {
    const id = newestFirst[i]!.presentation.id
    if (openIds.has(id)) continue
    drop.push(id)
    extra--
  }
  return drop
}

/** The most recent copy to offer Continue for, or null. */
export function continueCandidate<T extends Pick<RecoveryCopy, 'presentation' | 'changed'>>(
  copies: readonly T[],
  openIds: ReadonlySet<string>,
  now: number,
  within = CONTINUE_WITHIN_MS,
): T | null {
  const candidates = copies
    .filter((c) => !openIds.has(c.presentation.id) && now - c.changed <= within)
    .sort((a, b) => b.changed - a.changed)
  return candidates[0] ?? null
}

/**
 * Checks a copy read from the device. Copies written by a newer version of the
 * app, or that aren't copies at all, are left out rather than half-read.
 */
export function readRecoveryCopy(data: unknown): RecoveryCopy | null {
  if (typeof data !== 'object' || data === null) return null
  const copy = data as Partial<RecoveryCopy>
  const p = copy.presentation
  if (
    typeof copy.formatVersion !== 'number' ||
    copy.formatVersion > FORMAT_VERSION ||
    typeof copy.changed !== 'number' ||
    typeof p !== 'object' ||
    p === null ||
    typeof p.id !== 'string' ||
    !Array.isArray(p.items)
  ) {
    return null
  }
  return {
    presentation: { ...p, name: typeof p.name === 'string' ? p.name : '' },
    changed: copy.changed,
    selectedId: typeof copy.selectedId === 'string' ? copy.selectedId : null,
    autoNamed: Array.isArray(copy.autoNamed)
      ? copy.autoNamed.filter((id): id is string => typeof id === 'string')
      : [],
    formatVersion: copy.formatVersion,
  }
}
