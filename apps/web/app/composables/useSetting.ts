import {
  resolveSettings,
  settingsForItem,
  type SettingKey,
  type Settings,
} from '@rock-and-scroll/core'
import { useEditorStore } from '~/stores/editor'

/** How a setting is shown in its control, when that differs from how it's stored. */
export interface SettingView<V> {
  show: (stored: unknown) => V
  store: (shown: V) => unknown
}

/** Colours are stored as six hex digits and shown as "#RRGGBB". */
export const asHexColour: SettingView<string | null> = {
  show: (c) => (typeof c === 'string' ? `#${c}` : null),
  store: (c) => (c ? c.replace('#', '').toUpperCase() : null),
}

/** Lengths are stored in points and shown in centimetres. */
export const asCentimetres: SettingView<number> = {
  show: (pt) => Math.round((Number(pt) * 2.54 * 100) / 72) / 100,
  store: (cm) => Math.round(((cm * 72) / 2.54) * 10) / 10,
}

/**
 * One setting at a level the user is changing: "presentation" (all songs) or
 * "thisSong" (Style for this song). `changed` when that level sets it; `reset`
 * drops back to the level below (docs/features/settings.md#settings-levels).
 */
export function useSetting<K extends SettingKey, V = Settings[K]>(
  key: K,
  level: 'presentation' | 'thisSong',
  view?: SettingView<V>,
) {
  const editor = useEditorStore()
  const show = (v: Settings[K]) => (view ? view.show(v) : (v as unknown as V))

  const stored = computed<Settings[K]>(() => {
    if (level === 'thisSong' && editor.selected) {
      return settingsForItem(editor.selected, editor.context).values[key]
    }
    return resolveSettings({
      preset: editor.presetSettings,
      presentation: editor.presentationSettings.changes,
    }).values[key]
  })

  return reactive({
    value: computed<V>({
      get: () => show(stored.value),
      set: (shown: V) => {
        const value = (view ? view.store(shown) : shown) as Settings[K]
        if (level === 'thisSong') editor.setSongStyle(key, value)
        else editor.setPresentationSetting(key, value)
      },
    }),
    changed: computed(() =>
      level === 'thisSong'
        ? editor.selected?.settings?.[key] !== undefined
        : editor.presentationSettings.changes[key] !== undefined,
    ),
    reset: () =>
      level === 'thisSong' ? editor.resetSongStyle(key) : editor.resetPresentationSetting(key),
  })
}
