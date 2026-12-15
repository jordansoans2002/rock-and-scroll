// What the website keeps on the device (docs/tech/device-storage.md): IndexedDB
// through `idb`: My presets, the last used settings, and recovery copies of
// presentations (docs/features/presentations.md#kept-on-this-device).
import {
  readRecoveryCopy,
  type PartialSettings,
  type Preset,
  type RecoveryCopy,
} from '@wallwriting/core'
import { openDB, type DBSchema, type IDBPDatabase } from 'idb'

/** The last used settings: the chosen preset plus this presentation's changes (decision 7). */
export interface LastUsedSettings {
  presetId: string | null
  changes: PartialSettings
}

interface Schema extends DBSchema {
  presets: { key: string; value: Preset }
  state: { key: 'lastUsedSettings'; value: LastUsedSettings }
  /** Keyed by the presentation's id. */
  presentations: { key: string; value: RecoveryCopy }
}

let db: Promise<IDBPDatabase<Schema>> | null = null

function open() {
  db ??= openDB<Schema>('wallwriting', 2, {
    upgrade(database, oldVersion) {
      if (oldVersion < 1) {
        database.createObjectStore('presets', { keyPath: 'id' })
        database.createObjectStore('state')
      }
      if (oldVersion < 2) database.createObjectStore('presentations')
    },
  })
  // Ask the browser not to clear our data when space runs low (decision 4).
  void navigator.storage?.persist?.().catch(() => false)
  return db
}

/** Plain data only: Vue's reactive proxies can't be stored. */
const plain = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T

export const storage = {
  async presets(): Promise<Preset[]> {
    return (await open()).getAll('presets')
  },
  async savePreset(preset: Preset) {
    await (await open()).put('presets', plain(preset))
  },
  async deletePreset(id: string) {
    await (await open()).delete('presets', id)
  },
  async lastUsedSettings(): Promise<LastUsedSettings | undefined> {
    return (await open()).get('state', 'lastUsedSettings')
  },
  async saveLastUsedSettings(value: LastUsedSettings) {
    await (await open()).put('state', plain(value), 'lastUsedSettings')
  },
  /** Recovery copies; any this version of the app can't read are left out. */
  async recoveryCopies(): Promise<RecoveryCopy[]> {
    const all = await (await open()).getAll('presentations')
    return all.map(readRecoveryCopy).filter((c): c is RecoveryCopy => c !== null)
  },
  async recoveryCopy(id: string): Promise<RecoveryCopy | null> {
    return readRecoveryCopy(await (await open()).get('presentations', id))
  },
  async saveRecoveryCopy(copy: RecoveryCopy) {
    await (await open()).put('presentations', plain(copy), copy.presentation.id)
  },
  async deleteRecoveryCopy(id: string) {
    await (await open()).delete('presentations', id)
  },
}
