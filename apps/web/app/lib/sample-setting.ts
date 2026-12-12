// TEMPORARY: settings in the frame are not yet connected to slides. Each one
// keeps a value and the value from the level below, so the "changed" mark and
// the reset button can be reviewed. Replaced by the settings model
// (docs/tech/settings-model.md) with the Settings feature.

export interface SampleSetting<T> {
  value: T
  readonly changed: boolean
  reset: () => void
}

export function sampleSetting<T>(below: T, value: T = below): SampleSetting<T> {
  const current = ref(value) as Ref<T>
  return reactive({
    value: current,
    changed: computed(() => current.value !== below),
    reset: () => {
      current.value = below
    },
  }) as SampleSetting<T>
}
