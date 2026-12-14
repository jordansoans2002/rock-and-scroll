import { FORMAT_VERSION, type PartialSettings, type Preset } from '@rock-and-scroll/core'
import { defineStore } from 'pinia'
import { newId } from '~/lib/id'
import { storage } from '~/lib/storage'

/** My presets, kept on this device (docs/features/settings.md#presets). */
export const usePresetsStore = defineStore('presets', () => {
  const presets = ref<Preset[]>([])
  const loaded = ref(false)

  const sorted = computed(() => [...presets.value].sort((a, b) => a.name.localeCompare(b.name)))

  async function load() {
    if (loaded.value) return
    presets.value = await storage.presets()
    loaded.value = true
  }

  function byId(id: string | null) {
    return presets.value.find((p) => p.id === id)
  }

  /** Why a name can't be used, or null: names are required and unique, ignoring case. */
  function nameProblem(name: string, exceptId?: string): 'empty' | 'taken' | null {
    const key = name.trim().toLowerCase()
    if (!key) return 'empty'
    return presets.value.some((p) => p.id !== exceptId && p.name.trim().toLowerCase() === key)
      ? 'taken'
      : null
  }

  async function create(
    name: string,
    settings: PartialSettings,
    unknown?: Record<string, unknown>,
  ): Promise<Preset> {
    const preset: Preset = {
      id: newId(),
      name: name.trim(),
      settings: { ...settings },
      ...(unknown && Object.keys(unknown).length > 0 && { unknown }),
      formatVersion: FORMAT_VERSION,
    }
    presets.value.push(preset)
    await storage.savePreset(preset)
    return preset
  }

  async function update(id: string, change: Partial<Pick<Preset, 'name' | 'settings'>>) {
    const preset = byId(id)
    if (!preset) return
    Object.assign(preset, change)
    await storage.savePreset(preset)
  }

  /** Deletes a preset; returns a function that puts it back (for Undo). */
  async function remove(id: string): Promise<() => Promise<void>> {
    const at = presets.value.findIndex((p) => p.id === id)
    const preset = presets.value[at]
    if (!preset) return async () => {}
    presets.value.splice(at, 1)
    await storage.deletePreset(id)
    return async () => {
      presets.value.splice(Math.min(at, presets.value.length), 0, preset)
      await storage.savePreset(preset)
    }
  }

  return { presets, sorted, loaded, load, byId, nameProblem, create, update, remove }
})
