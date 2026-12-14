// What the website keeps on the device (docs/tech/device-storage.md): IndexedDB
// through `idb`. My presets and the last used settings so far; recovery copies
// of presentations come later.
import type { PartialSettings, Preset } from '@rock-and-scroll/core'
import { openDB, type DBSchema, type IDBPDatabase } from 'idb'

/** The last used settings: the chosen preset plus this presentation's changes (decision 7). */
export interface LastUsedSettings {
  presetId: string | null
  changes: PartialSettings
}

interface Schema extends DBSchema {
  presets: { key: string; value: Preset }
  state: { key: 'lastUsedSettings'; value: LastUsedSettings }
}

let db: Promise<IDBPDatabase<Schema>> | null = null

function open() {
  db ??= openDB<Schema>('rock-and-scroll', 1, {
    upgrade(database) {
      database.createObjectStore('presets', { keyPath: 'id' })
      database.createObjectStore('state')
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
}
