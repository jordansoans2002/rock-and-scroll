// Version names (docs/features/songs.md#lyric-versions): suggested from the
// script the lyrics are written in, and unique within a song.

import type { VersionType } from '../model/song'
import { classifyLine, DEFAULT_BREAK_MARKER, findChords } from './lines'

export type Script =
  | 'latin'
  | 'kannada'
  | 'devanagari'
  | 'tamil'
  | 'telugu'
  | 'malayalam'
  | 'bengali'
  | 'gujarati'
  | 'gurmukhi'
  | 'odia'

const SCRIPT_RANGES: [Script, RegExp][] = [
  ['latin', /[A-Za-zÀ-ɏ]/u],
  ['kannada', /[ಀ-೿]/u],
  ['devanagari', /[ऀ-ॿ]/u],
  ['tamil', /[஀-௿]/u],
  ['telugu', /[ఀ-౿]/u],
  ['malayalam', /[ഀ-ൿ]/u],
  ['bengali', /[ঀ-৿]/u],
  ['gujarati', /[઀-૿]/u],
  ['gurmukhi', /[਀-੿]/u],
  ['odia', /[଀-୿]/u],
]

/**
 * The languages written in each script. The first is the default name; a
 * script used by several languages needs the song's language, or the user is asked.
 */
const LANGUAGES: Record<Script, string[]> = {
  latin: ['English'],
  kannada: ['Kannada'],
  devanagari: ['Hindi', 'Marathi', 'Nepali', 'Konkani', 'Sanskrit'],
  tamil: ['Tamil'],
  telugu: ['Telugu'],
  malayalam: ['Malayalam'],
  bengali: ['Bengali', 'Assamese'],
  gujarati: ['Gujarati'],
  gurmukhi: ['Punjabi'],
  odia: ['Odia'],
}

/** The languages a script is used for, e.g. Devanagari: Hindi, Marathi… */
export function languagesOf(script: Script): readonly string[] {
  return LANGUAGES[script]
}

/** The lyric words only: labels, break markers and chords left out. */
function wordsOf(lyrics: string, breakMarker: string | null): string {
  return lyrics
    .split(/\r?\n/)
    .filter((line) => classifyLine(line, breakMarker).kind === 'text')
    .map((line) => {
      let words = line
      for (const chord of findChords(line).reverse()) {
        words = words.slice(0, chord.from) + words.slice(chord.to)
      }
      return words
    })
    .join('\n')
}

/** The script most of the lyrics are written in, or null when there are no letters. */
export function detectScript(
  lyrics: string,
  breakMarker: string | null = DEFAULT_BREAK_MARKER,
): Script | null {
  const counts = new Map<Script, number>()
  for (const char of wordsOf(lyrics, breakMarker)) {
    const script = SCRIPT_RANGES.find(([, range]) => range.test(char))?.[0]
    if (script) counts.set(script, (counts.get(script) ?? 0) + 1)
  }
  let best: Script | null = null
  let bestCount = 0
  for (const [script, count] of counts) {
    if (count > bestCount) [best, bestCount] = [script, count]
  }
  return best
}

export type VersionNameSuggestion =
  /** A name to use. */
  | { kind: 'name'; name: string }
  /** The script is used by several languages and the song's language doesn't say which: ask. */
  | { kind: 'ask'; script: Script; languages: readonly string[] }
  /** No letters yet. */
  | { kind: 'none' }

export interface VersionNameOptions {
  type: VersionType
  /** The song's language, from Song details; decides between languages sharing a script. */
  songLanguage?: string
  /** Names already used by the song's other versions. */
  takenNames?: readonly string[]
  breakMarker?: string | null
}

/** A version's name for a language: translations add "(meaning)". */
export function versionNameFor(language: string, type: VersionType): string {
  return type === 'translation' ? `${language}${MEANING}` : language
}

const MEANING = ' (meaning)'
const KNOWN_LANGUAGES = new Set(
  Object.values(LANGUAGES).flatMap((l) => l.map((x) => x.toLowerCase())),
)

/**
 * The name a version gets when its type changes, if it's named after its
 * language: "English" becomes "English (meaning)" and back. Other names are
 * the user's own and stay: returns null.
 */
export function nameForType(name: string, type: VersionType): string | null {
  const trimmed = name.trim()
  const language = trimmed.endsWith(MEANING) ? trimmed.slice(0, -MEANING.length) : trimmed
  if (!KNOWN_LANGUAGES.has(language.toLowerCase())) return null
  const renamed = versionNameFor(language, type)
  return renamed === trimmed ? null : renamed
}

/** Suggests a version name from the lyrics (docs/features/songs.md#lyric-versions). */
export function suggestVersionName(
  lyrics: string,
  options: VersionNameOptions,
): VersionNameSuggestion {
  const script = detectScript(lyrics, options.breakMarker)
  if (!script) return { kind: 'none' }
  const languages = LANGUAGES[script]
  let language = languages[0]!
  if (languages.length > 1) {
    const songLanguage = options.songLanguage?.trim().toLowerCase()
    const match = languages.find((l) => l.toLowerCase() === songLanguage)
    if (!match) return { kind: 'ask', script, languages }
    language = match
  }
  return {
    kind: 'name',
    name: uniqueVersionName(versionNameFor(language, options.type), options.takenNames ?? []),
  }
}

/** Whether a name is already used; names are compared ignoring case and surrounding spaces. */
export function isVersionNameTaken(name: string, takenNames: readonly string[]): boolean {
  const key = name.trim().toLowerCase()
  return takenNames.some((n) => n.trim().toLowerCase() === key)
}

/** The name itself if free, otherwise with a number added: "English 2", "English 3"… */
export function uniqueVersionName(name: string, takenNames: readonly string[]): string {
  const base = name.trim()
  if (!isVersionNameTaken(base, takenNames)) return base
  for (let n = 2; ; n++) {
    const candidate = `${base} ${n}`
    if (!isVersionNameTaken(candidate, takenNames)) return candidate
  }
}
